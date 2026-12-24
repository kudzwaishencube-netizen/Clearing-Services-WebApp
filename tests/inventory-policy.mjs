import {PGlite} from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db = new PGlite()
const uid='12345678-1234-4567-9876-123456789012'
await db.exec(`create role anon;create role authenticated;
create schema auth; create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;
create schema storage; create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
create table storage.objects(bucket_id text,name text);
alter table storage.objects enable row level security;
grant usage on schema auth,storage to authenticated,anon;
grant all on storage.objects to anon,authenticated;
insert into auth.users values ('${uid}');set test.uid='${uid}';`)
await db.exec(fs.readFileSync('supabase/migrations/202612240001_inventory.sql','utf8'))
const row="insert into inventory(make,model,year,type,photos) values ('Toyota','Hilux',2024,'Truck',array['"+uid+".jpg'])"
const photo="insert into storage.objects values ('vehicle-photos','"+uid+".jpg')"
for(const role of ['anon','authenticated']){
 await db.exec('set role '+role)
 for(const query of [row,photo,"insert into inventory_staff values ('"+uid+"')"]) await assert.rejects(db.exec(query),e=>e.code==='42501')
 await db.exec('reset role')
}
await db.exec("insert into inventory_staff values ('"+uid+"'); set role authenticated;"+photo+';'+row)
await db.exec('set role anon')
assert.equal((await db.query('select * from inventory')).rows.length,1)
await assert.rejects(db.exec('delete from inventory'))
await db.exec("set role authenticated;set test.uid='12345678-1234-4567-9876-123456789013'")
for(const table of ['inventory','storage.objects']) assert.equal((await db.query('delete from '+table+' returning *')).rows.length,0)
await db.exec("set test.uid='"+uid+"'")
for(const table of ['inventory','storage.objects']) assert.equal((await db.query('delete from '+table+' returning *')).rows.length,1)
console.log('Policy checks passed')
