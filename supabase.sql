-- Run once in Supabase > SQL Editor.
create table admins (user_id uuid primary key references auth.users on delete cascade);
create table rooms (id int generated always as identity primary key, slug text unique not null, description text not null, price text, availability text);
create table collections (id int generated always as identity primary key, name text not null);
create table facilities (id int generated always as identity primary key, name text not null, description text not null);
create table announcements (id int generated always as identity primary key, message text not null check (length(message)<=300));
create table photos (id int generated always as identity primary key, slot text unique not null, url text not null);
create table settings (id int primary key check (id=1), applications_open boolean not null default false);
create table applications (id int generated always as identity primary key, reference text unique not null, details jsonb not null,
  status text not null default 'new' check (status in ('new','reviewing','accepted','declined')), created_at timestamptz not null default now());

create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from admins where user_id=auth.uid()) $$;

do $$ declare t text; begin
  foreach t in array array['rooms','collections','facilities','announcements','photos','settings'] loop
    execute format('alter table %I enable row level security',t);
    execute format('create policy read_all on %I for select using (true)',t);
    execute format('create policy admin_all on %I for all to authenticated using (is_admin()) with check (is_admin())',t);
  end loop;
end $$;
alter table admins enable row level security;  -- no policies: managed only from this editor
alter table applications enable row level security;
create policy admin_all on applications for all to authenticated using (is_admin()) with check (is_admin());

-- The only way the public can create an application.
create function submit_application(p jsonb) returns text language plpgsql security definer set search_path=public as $$
declare ref text; k text;
begin
  if not coalesce((select applications_open from settings where id=1),false) then raise exception 'closed'; end if;
  if coalesce(p->>'website','')<>'' or p->>'consent' is distinct from 'yes' or length(p::text)>3000 then raise exception 'invalid'; end if;
  foreach k in array array['Full name','Contact number','Email address','Institution','Accommodation'] loop
    if coalesce(trim(p->>k),'')='' then raise exception 'missing field'; end if;
  end loop;
  if (select count(*) from applications where lower(details->>'Email address')=lower(p->>'Email address') and created_at>now()-interval '1 day')>=3
     or (select count(*) from applications where created_at>now()-interval '1 hour')>=100 then raise exception 'limit'; end if;
  ref := 'B1K-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  insert into applications(reference,details) values (ref,p-'website');
  return ref;
end $$;
revoke all on function submit_application(jsonb) from public;
grant execute on function submit_application(jsonb) to anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('photos','photos',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy photo_admin on storage.objects for all to authenticated
  using (bucket_id='photos' and is_admin()) with check (bucket_id='photos' and is_admin());

insert into settings(id) values (1);
insert into rooms(slug,description) values
('commune','A shared apartment with two separate bedrooms and a shared kitchen and shower. There is no separate common living room.'),
('twin','A self-contained studio with two beds, a private kitchen and private shower facilities for its two residents.'),
('solo','Individual accommodation with a private bedroom and shower. Kitchens, toilets and living spaces are shared.');
insert into collections(name) values ('Collection A'),('Collection B'),('Collection C');
insert into facilities(name,description) values
('Student Lifestyle Centre','Relax on comfortable couches, watch television and play board and table games.'),
('Academic and Study Centre','Dedicated space for individual and group study.'),
('Computer Laboratory','Computers for research, digital learning and assignments.'),
('Gym and Fitness Centre','Stay active alongside your studies.'),
('Cafeteria','Food and refreshments on campus.'),
('Convenience Store','On-campus retail for residents and the surrounding public.');
