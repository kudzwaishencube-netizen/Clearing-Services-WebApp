-- Run once in a fresh Supabase project. Only an operator can enroll staff.
begin;
create table public.inventory_staff (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.inventory_staff enable row level security;
revoke all on public.inventory_staff from public, anon, authenticated;
grant select on public.inventory_staff to authenticated;
create policy own_membership on public.inventory_staff for select to authenticated
  using (user_id = (select auth.uid()));

create table public.inventory (
  id integer generated always as identity primary key,
  make text not null check (length(trim(make)) between 1 and 60),
  model text not null check (length(trim(model)) between 1 and 80),
  year integer not null check (year between 1886 and 2100),
  type text not null check (type in ('Sedan','SUV','Truck','Hatchback','Van','Other')),
  price integer not null default 0 check (price >= 0),
  specs text not null default '' check (length(specs) <= 600),
  photos text[] not null check (cardinality(photos) between 1 and 6
    and array_ndims(photos) = 1 and array_position(photos, null) is null
    and array_to_string(photos, ',') ~ '^[a-f0-9-]{36}[.]jpg(,[a-f0-9-]{36}[.]jpg)*$')
);
alter table public.inventory enable row level security;
revoke all on public.inventory from public, anon, authenticated;
grant select on public.inventory to anon, authenticated;
grant insert, delete on public.inventory to authenticated;
create policy catalogue on public.inventory for select to anon, authenticated using (true);
create policy publish on public.inventory for insert to authenticated
  with check (exists (select 1 from public.inventory_staff));
create policy remove_listing on public.inventory for delete to authenticated
  using (exists (select 1 from public.inventory_staff));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
  values ('vehicle-photos','vehicle-photos',true,2097152,array['image/jpeg']);
create policy upload_photo on storage.objects for insert to authenticated
  with check (bucket_id='vehicle-photos' and name ~ '^[a-f0-9-]{36}[.]jpg$'
    and exists (select 1 from public.inventory_staff));
create policy manage_photos on storage.objects for select to authenticated
  using (bucket_id='vehicle-photos' and exists (select 1 from public.inventory_staff));
create policy remove_photo on storage.objects for delete to authenticated
  using (bucket_id='vehicle-photos' and exists (select 1 from public.inventory_staff));
commit;
