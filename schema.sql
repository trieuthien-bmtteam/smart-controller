-- Smart Controller: cơ sở dữ liệu Supabase. Chạy lại nhiều lần được.
-- Mọi bảng đều khóa bằng RLS và không có policy nào: chỉ các hàm bên dưới đọc ghi được.
-- Mạch dùng mã riêng (chỉ lưu SHA-256), trang web dùng tài khoản đã đăng nhập.

create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,
  key_hash text not null,
  name text not null default 'Smart Controller',
  version text,
  state jsonb,
  state_no bigint not null default 0,
  seen_at timestamptz,
  log_seq bigint not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists devices_owner on public.devices (owner);

-- Trang web đang mở. Tách khỏi devices để hai bên không khóa dòng của nhau.
create table if not exists public.watching (
  device uuid primary key references public.devices on delete cascade,
  until timestamptz not null
);

create table if not exists public.commands (
  id uuid primary key default gen_random_uuid(),
  no bigint generated always as identity,
  device uuid not null references public.devices on delete cascade,
  method text not null,
  path text not null,
  body text,
  created_at timestamptz not null default now(),
  taken_at timestamptz,
  status int,
  reply text
);
create index if not exists commands_open on public.commands (device, no) where taken_at is null;

-- Bản gần nhất của các danh sách, để xem được khi mạch mất mạng.
create table if not exists public.cache (
  device uuid not null references public.devices on delete cascade,
  path text not null,
  body text not null,
  at timestamptz not null default now(),
  primary key (device, path)
);

-- Sự kiện tức thời cho trang web đang mở, chỉ giữ vài phút.
create table if not exists public.feed (
  id bigint generated always as identity primary key,
  device uuid not null references public.devices on delete cascade,
  data jsonb not null,
  at timestamptz not null default now()
);
create index if not exists feed_device on public.feed (device, id);

create table if not exists public.logs (
  id bigint generated always as identity primary key,
  device uuid not null references public.devices on delete cascade,
  time bigint not null,
  kind smallint not null,
  type smallint not null,
  source smallint not null,
  text text not null,
  at timestamptz not null default now()
);
create index if not exists logs_device on public.logs (device, id desc);

alter table public.devices enable row level security;
alter table public.watching enable row level security;
alter table public.commands enable row level security;
alter table public.cache enable row level security;
alter table public.feed enable row level security;
alter table public.logs enable row level security;
revoke all on public.devices, public.watching, public.commands, public.cache, public.feed, public.logs from anon, authenticated;

-- ------------------------------------------------------------ phía mạch

create or replace function public.sc_device() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare h json := current_setting('request.headers', true)::json; found_id uuid;
begin
  select d.id into found_id from public.devices d
   where d.id::text = h->>'x-device'
     and d.key_hash = encode(sha256(convert_to(coalesce(h->>'x-key', ''), 'UTF8')), 'hex');
  if found_id is null then raise sqlstate 'PT401' using message = 'Mã ghép nối không đúng'; end if;
  return found_id;
end $$;

-- Mạch gọi liên tục. Có dữ liệu gửi lên thì trả lời ngay, không thì chờ lệnh tối đa w mili giây.
-- Vào: w, x (mạch đã biết có người xem), n (số nhật ký mới nhất), v, name, s (trạng thái), e (sự kiện), lt + l (nhật ký tới số lt).
create or replace function public.device_sync(jsonb) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  dev uuid := public.sc_device();
  give timestamptz := clock_timestamp() + least(coalesce(($1->>'w')::int, 0), 2400) * interval '1 millisecond';
  cmds json; watched boolean; seq bigint;
begin
  update public.devices d set
    seen_at = clock_timestamp(),
    state = coalesce($1->'s', d.state),
    state_no = d.state_no + case when $1 ? 's' then 1 else 0 end,
    version = coalesce($1->>'v', d.version),
    name = coalesce(nullif($1->>'name', ''), d.name),
    -- Số nhỏ hơn bản đã lưu nghĩa là nhật ký trên mạch vừa bị xóa.
    log_seq = case when ($1->>'n')::bigint < d.log_seq then 0
                   when $1 ? 'lt' then greatest(d.log_seq, ($1->>'lt')::bigint) else d.log_seq end
  where d.id = dev returning d.log_seq into seq;

  if $1 ? 'e' then
    insert into public.feed (device, data) select dev, x from jsonb_array_elements($1->'e') x;
    delete from public.feed where device = dev and at < now() - interval '3 minutes';
  end if;
  if $1 ? 'l' then
    insert into public.logs (device, time, kind, type, source, text)
      select dev, (x->>0)::bigint, (x->>1)::smallint, (x->>2)::smallint, (x->>3)::smallint, left(x->>4, 300)
        from jsonb_array_elements($1->'l') with ordinality as t(x, i) order by i;
    delete from public.logs where device = dev and at < now() - interval '180 days';
  end if;

  loop
    select w.until > clock_timestamp() into watched from public.watching w where w.device = dev;
    -- Lệnh chờ quá 10 giây thì bỏ, để mạch vừa có mạng lại không chạy lệnh cũ.
    with pick as (
      select c.id, c.no, c.method, c.path, c.body from public.commands c
       where c.device = dev and c.taken_at is null and c.created_at > clock_timestamp() - interval '10 seconds'
       order by c.no limit 4 for update skip locked
    ), mark as (
      update public.commands c set taken_at = clock_timestamp(), body = null from pick where c.id = pick.id
    )
    select json_agg(json_build_object('id', p.id, 'm', p.method, 'p', p.path, 'b', p.body) order by p.no) into cmds from pick p;
    exit when cmds is not null or clock_timestamp() >= give or (watched and ($1->>'x') = 'false');
    perform pg_sleep(0.12);
  end loop;

  return json_build_object('cmds', coalesce(cmds, '[]'::json), 'watch', coalesce(watched, false), 'log', seq);
end $$;

-- Mạch trả kết quả của một lệnh. Thân yêu cầu là nguyên văn phản hồi.
create or replace function public.device_reply(text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare dev uuid := public.sc_device(); h json := current_setting('request.headers', true)::json; c record;
begin
  update public.commands set status = (h->>'x-status')::int, reply = $1
   where id::text = h->>'x-command' and device = dev and status is null
   returning method, path into c;
  if c.method = 'GET' and h->>'x-status' = '200' and c.path in ('/api/config', '/api/ir', '/api/schedules', '/api/scripts') then
    insert into public.cache (device, path, body) values (dev, c.path, $1)
      on conflict (device, path) do update set body = excluded.body, at = now();
  end if;
end $$;

-- ------------------------------------------------------------ phía trang web

create or replace function public.sc_mine(device uuid) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.devices d where d.id = $1 and d.owner = (select auth.uid())) then
    raise sqlstate 'PT403' using message = 'Bạn không có quyền với thiết bị này';
  end if;
end $$;

create or replace function public.web_devices() returns json
language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('id', d.id, 'name', d.name, 'version', d.version, 'seen', extract(epoch from d.seen_at)::bigint,
    'online', coalesce(d.seen_at > now() - interval '15 seconds', false)) order by d.created_at), '[]'::json)
  from public.devices d where d.owner = (select auth.uid());
$$;

-- Mã của mạch chỉ hiện đúng một lần tại đây.
create or replace function public.web_pair() returns json
language plpgsql volatile security definer set search_path = '' as $$
declare k text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''); new_id uuid;
begin
  if auth.uid() is null then raise sqlstate 'PT401' using message = 'Hãy đăng nhập lại'; end if;
  -- Mã chưa dùng còn hiệu lực một ngày, để tải lại trang không làm hỏng mã vừa chép. Giữ tối đa 20 mã.
  delete from public.devices d where d.owner = auth.uid() and d.seen_at is null and (d.created_at < now() - interval '1 day'
    or d.id in (select x.id from public.devices x where x.owner = auth.uid() and x.seen_at is null order by x.created_at desc offset 19));
  if (select count(*) from public.devices where owner = auth.uid() and seen_at is not null) >= 10 then raise sqlstate 'PT409' using message = 'Tối đa 10 thiết bị'; end if;
  insert into public.devices (owner, key_hash) values (auth.uid(), encode(sha256(convert_to(k, 'UTF8')), 'hex')) returning id into new_id;
  return json_build_object('id', new_id, 'key', k);
end $$;

create or replace function public.web_unpair(device uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform public.sc_mine($1);
  delete from public.devices where id = $1;
end $$;

create or replace function public.web_call(device uuid, method text, path text, body text default null) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare cid uuid;
begin
  perform public.sc_mine($1);
  if $2 not in ('GET', 'POST', 'PUT', 'DELETE') or $3 !~ '^/(api|cloud)/[A-Za-z0-9/_?&=.-]{1,150}$' or $3 ~ '\.\.|^/api/(setup|login|logout|password|session|ota|ws-ticket)'
     or octet_length(coalesce($4, '')) > 14336 then
    raise sqlstate 'PT400' using message = 'Yêu cầu không hợp lệ';
  end if;
  delete from public.commands c where c.device = $1 and c.created_at < now() - interval '10 minutes';
  if not exists (select 1 from public.devices d where d.id = $1 and d.seen_at > now() - interval '15 seconds') then
    return json_build_object('offline', true, 'cached', (select c.body from public.cache c where c.device = $1 and c.path = $3 and $2 = 'GET'));
  end if;
  insert into public.commands (device, method, path, body) values ($1, $2, $3, $4) returning id into cid;
  return json_build_object('id', cid);
end $$;

-- Chờ kết quả tối đa 4 giây. Đọc xong thì xóa.
create or replace function public.web_wait(command uuid) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare c record; give timestamptz := clock_timestamp() + interval '4 seconds';
begin
  loop
    select x.status, x.reply, x.taken_at, x.created_at, x.device, x.path, x.method into c from public.commands x join public.devices d on d.id = x.device
     where x.id = $1 and d.owner = (select auth.uid());
    if not found then return json_build_object('gone', true); end if;
    if c.status is not null then
      delete from public.commands where id = $1;
      return json_build_object('status', c.status, 'reply', c.reply);
    end if;
    -- Mạch vừa mất mạng: việc chỉ đọc thì dùng bản gần nhất, việc điều khiển thì báo không nhận được.
    if c.taken_at is null and c.created_at < clock_timestamp() - (case when c.method = 'GET' then interval '3 seconds' else interval '10 seconds' end) then
      delete from public.commands where id = $1;
      return json_build_object('gone', true, 'cached', (select k.body from public.cache k where k.device = c.device and k.path = c.path and c.method = 'GET'));
    end if;
    exit when clock_timestamp() >= give;
    perform pg_sleep(0.08);
  end loop;
  return json_build_object('taken', c.taken_at is not null);
end $$;

-- Trạng thái và sự kiện mới hơn lần trước. Trả ngay nếu có, không thì chờ tối đa 4 giây.
create or replace function public.web_watch(device uuid, state_no bigint default -1, event_id bigint default -1) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare d record; evs json; last_id bigint; give timestamptz := clock_timestamp() + interval '4 seconds';
begin
  perform public.sc_mine($1);
  -- Ghi nhận có người xem rồi trả lời ngay, vì chờ tiếp sẽ giữ khóa dòng này.
  if not exists (select 1 from public.watching w where w.device = $1 and w.until > now() + interval '8 seconds') then
    insert into public.watching values ($1, now() + interval '20 seconds') on conflict on constraint watching_pkey do update set until = excluded.until;
    give := clock_timestamp();
  end if;
  loop
    select x.state, x.state_no, coalesce(x.seen_at > clock_timestamp() - interval '15 seconds', false) as online into d from public.devices x where x.id = $1;
    if $3 < 0 then
      select coalesce(max(f.id), 0) into last_id from public.feed f where f.device = $1;
    else
      select json_agg(f.data order by f.id), max(f.id) into evs, last_id from public.feed f where f.device = $1 and f.id > $3;
    end if;
    exit when d.state_no <> $2 or evs is not null or clock_timestamp() >= give;
    perform pg_sleep(0.1);
  end loop;
  return json_build_object('online', d.online, 'no', d.state_no, 'state', case when d.state_no <> $2 then d.state end,
    'event', greatest(coalesce(last_id, 0), $3), 'events', coalesce(evs, '[]'::json));
end $$;

create or replace function public.web_log(device uuid, kind int default 0, before bigint default 0, lim int default 50) returns json
language plpgsql stable security definer set search_path = '' as $$
declare n int := least(greatest($4, 1), 50); items json; total int;
begin
  perform public.sc_mine($1);
  select json_agg(json_build_object('seq', t.id, 'time', t.time, 'type', t.type, 'by', t.source, 'text', t.text) order by t.id desc) filter (where t.rn <= n), count(*)
    into items, total
    from (select l.*, row_number() over (order by l.id desc) rn from public.logs l
           where l.device = $1 and ($2 = 0 or l.kind = $2) and ($3 = 0 or l.id < $3) order by l.id desc limit n + 1) t;
  return json_build_object('items', coalesce(items, '[]'::json), 'more', total > n);
end $$;

create or replace function public.web_log_clear(device uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  perform public.sc_mine($1);
  delete from public.logs l where l.device = $1;
end $$;

do $$ declare f regprocedure; begin
  for f in select p.oid from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname ~ '^(sc|web|device)_' loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;
grant execute on function public.device_sync(jsonb), public.device_reply(text) to anon;
grant execute on function public.web_devices(), public.web_pair(), public.web_unpair(uuid), public.web_call(uuid, text, text, text), public.web_wait(uuid),
  public.web_watch(uuid, bigint, bigint), public.web_log(uuid, int, bigint, int), public.web_log_clear(uuid) to authenticated;

-- ------------------------------------------------------------ tài khoản

-- Trang nằm công khai trên Internet nên chỉ nhận một chủ: đã có tài khoản xác nhận thì không ai đăng ký thêm được.
create or replace function public.sc_one_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from auth.users where email_confirmed_at is not null) then
    raise exception 'Trang này đã có chủ, không nhận đăng ký mới';
  end if;
  return new;
end $$;
revoke execute on function public.sc_one_owner() from public, anon, authenticated;
drop trigger if exists sc_one_owner on auth.users;
create trigger sc_one_owner before insert on auth.users for each row execute function public.sc_one_owner();

-- ------------------------------------------------------------ file firmware

insert into storage.buckets (id, name, public, file_size_limit) values ('firmware', 'firmware', false, 2097152)
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;
drop policy if exists sc_firmware on storage.objects;
create policy sc_firmware on storage.objects for all to authenticated
  using (bucket_id = 'firmware' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'firmware' and (storage.foldername(name))[1] = (select auth.uid())::text);
