-- Run once, after supabase.sql.
alter table applications add upload_key uuid not null unique default gen_random_uuid();
alter table collections add description text;
alter table settings add address text, add phone text, add email text, add privacy text;
update settings set privacy='DRAFT. Bright1K, a development of Morgan26 (Pty) Ltd, collects the details and documents in your application to assess it and contact you. Only authorised staff may see them. Our service providers (hosting, database and email) process them for us, possibly outside South Africa. We keep them for [RETENTION PERIOD] and then delete them. You may ask to see, correct or delete your information by writing to [INFORMATION OFFICER EMAIL]. You may also complain to the Information Regulator (South Africa).' where id=1;
update settings set applications_open=false;
alter table settings add constraint notice_first check (not applications_open or (length(coalesce(privacy,''))>200 and position('[' in privacy)=0 and position('DRAFT' in privacy)=0));

create table units (id int generated always as identity primary key, name text not null);
alter table units enable row level security;
create policy read_all on units for select using (true);
create policy admin_all on units for all to authenticated using (is_admin()) with check (is_admin());

-- Wrap the earlier function so the browser also gets a private upload folder.
revoke execute on function submit_application(jsonb) from public, anon, authenticated;
create function submit(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare ref text;
begin
  ref := submit_application(p);
  return (select jsonb_build_object('reference',reference,'key',upload_key) from applications where reference=ref);
end $$;
revoke all on function submit(jsonb) from public;
grant execute on function submit(jsonb) to anon, authenticated;

-- Private documents: visitors can only add, only to their own new application.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('documents','documents',false,5242880,array['application/pdf','image/jpeg','image/png']);
create function can_upload(path text) returns boolean language sql stable security definer set search_path=public as $$
  select path ~ '^[0-9a-f-]{36}/(id|registration|funding)\.(pdf|jpg|png)$'
  and exists(select 1 from applications where upload_key::text=split_part(path,'/',1) and created_at>now()-interval '30 minutes')
$$;
create policy doc_add on storage.objects for insert to anon, authenticated with check (bucket_id='documents' and can_upload(name));
create policy doc_admin on storage.objects for all to authenticated using (bucket_id='documents' and is_admin()) with check (bucket_id='documents' and is_admin());
