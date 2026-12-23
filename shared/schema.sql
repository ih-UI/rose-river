create schema if not exists noel_private;
revoke all on schema noel_private from public, anon, authenticated;
create table noel_private.gifts(
 id text primary key check (id ~ '^[a-f0-9]{32}$'),
 payload bytea not null check (octet_length(payload) between 44 and 3145728),
 delete_hash text not null check (delete_hash ~ '^[a-f0-9]{64}$'),
 expires_at timestamptz not null
);
create index gifts_exp on noel_private.gifts(expires_at);
create table noel_private.limits (
 group_id text primary key, started timestamptz not null default now(), n int not null
);
alter table noel_private.gifts enable row level security;
alter table noel_private.limits enable row level security;
create function public.noel_add(i text, blob64 text, d text, grp text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare b bytea:=decode(blob64,'base64'); hits int;
begin
 perform pg_advisory_xact_lock(3122506);
 insert into noel_private.limits as l(group_id,n) values (grp,1)
 on conflict(group_id) do update set n=l.n+1 returning n into hits;
 if hits>30 or (select count(*)>=3000 or coalesce(sum(octet_length(payload)),0)+octet_length(b)>240*1024*1024 from noel_private.gifts) then return false; end if;
 insert into noel_private.gifts values(i,b,d,now()+interval '30 days');
 return true;
end $$;
create function public.noel_read(i text) returns jsonb
language sql stable security definer set search_path = '' as $$
 select jsonb_build_object('data',encode(payload,'base64'),'expires',floor(extract(epoch from expires_at)*1000))
 from noel_private.gifts where id=i and expires_at>now();
$$;
create function public.noel_remove(i text,d text) returns boolean
language sql security definer set search_path = '' as $$
 with gone as (delete from noel_private.gifts where id=i and delete_hash=d returning id)
 select exists(select 1 from gone);
$$;
revoke execute on function public.noel_add(text,text,text,text),public.noel_read(text),public.noel_remove(text,text) from public,anon,authenticated;
grant execute on function public.noel_add(text,text,text,text),public.noel_read(text),public.noel_remove(text,text) to service_role;
create extension if not exists pg_cron;
select cron.schedule('noel-cleanup','17 * * * *',$job$
 delete from noel_private.gifts where expires_at<=now();
 delete from noel_private.limits where started<now()-interval '2 hours';
$job$);
