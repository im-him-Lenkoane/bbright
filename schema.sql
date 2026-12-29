create table rooms (id int generated always as identity primary key, slug text unique not null, description text not null, price text, availability text);
create table collections (id int generated always as identity primary key, name text not null);
create table facilities (id int generated always as identity primary key, name text not null, description text not null);
create table announcements (id int generated always as identity primary key, message text not null check (length(message)<=300));
create table photos (id int generated always as identity primary key, slot text unique not null, url text not null);
create table settings (id int primary key check (id=1), applications_open boolean not null default false);
create table applications (id int generated always as identity primary key, reference text unique not null, details jsonb not null,
  status text not null default 'new' check (status in ('new','reviewing','accepted','declined')), created_at timestamptz not null default now());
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
alter table applications add upload_key uuid not null unique default gen_random_uuid();
alter table collections add description text;
alter table settings add address text, add phone text, add email text, add privacy text;
create table units (id int generated always as identity primary key, name text not null);
create table attempts (ip text not null, at timestamptz not null default now());
update settings set privacy='DRAFT. Bright1K, a development of Morgan26 (Pty) Ltd, collects the details and documents in your application to assess it and contact you. Only authorised staff may see them. Our service providers (hosting, database and email) process them for us, possibly outside South Africa. We keep them for [RETENTION PERIOD] and then delete them. You may ask to see, correct or delete your information by writing to [INFORMATION OFFICER EMAIL]. You may also complain to the Information Regulator (South Africa).' where id=1;
alter table settings add constraint notice_first check (not applications_open or (length(coalesce(privacy,''))>200 and position('[' in privacy)=0 and position('DRAFT' in privacy)=0));
