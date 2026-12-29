import { neon } from '@neondatabase/serverless';
import { put, get, del, list } from '@vercel/blob';
import { createHmac, createHash, timingSafeEqual } from 'node:crypto';

const TABLES = { rooms:['description','price','availability'], collections:['name','description'], facilities:['name','description'],
  announcements:['message'], units:['name'], photos:['slot','url'], settings:['applications_open','address','phone','email','privacy'], applications:['status'] };
const TYPES = { pdf:['application/pdf','25504446'], jpg:['image/jpeg','ffd8ff'], png:['image/png','89504e47'], webp:['image/webp','52494646'] };
const MAX = 4 * 1024 * 1024;
const json = (body, status = 200, headers = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
const fail = (message, status = 400) => json({ error: { message } }, status);
const hash = v => createHash('sha256').update(String(v)).digest();
const same = (a, b) => timingSafeEqual(hash(a), hash(b));
const sign = v => createHmac('sha256', process.env.SESSION_SECRET).update(v).digest('hex');
const cookie = (value, age) => `session=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${age}`;
function isAdmin(req) {
  const [, exp, mac] = (req.headers.get('cookie') || '').match(/session=(\d+)\.([0-9a-f]+)/) || [];
  return !!exp && Number(exp) > Date.now() && same(mac, sign(exp));
}

async function serve(req, path) {
  const open = /^photos\/[\w-]+\.(jpg|png|webp)$/.test(path);
  if (!open && !(isAdmin(req) && /^documents\/[\w-]+\/\w+\.(pdf|jpg|png)$/.test(path))) return fail('Not found', 404);
  const file = await get(path, { access: 'private' });
  if (!file) return fail('Not found', 404);
  return new Response(file.stream, { headers: { 'Content-Type': file.blob.contentType, 'X-Content-Type-Options': 'nosniff',
    'Cache-Control': open ? 'public, max-age=3600' : 'private, no-store', 'Content-Disposition': open ? 'inline' : 'attachment' } });
}

async function upload(req, sql, path) {
  const doc = path.match(/^documents\/([0-9a-f-]{36})\/(id|registration|funding)\.(pdf|jpg|png)$/);
  const photo = path.match(/^photos\/[\w-]+\.(jpg|png|webp)$/);
  if (doc) {
    const rows = await sql`select 1 from applications where upload_key::text=${doc[1]} and created_at > now() - interval '30 minutes'`;
    if (!rows.length) return fail('Upload not allowed', 403);
  } else if (!photo || !isAdmin(req)) return fail('Upload not allowed', 403);
  const data = Buffer.from(await req.arrayBuffer());
  const [type, magic] = TYPES[doc ? doc[3] : photo[1]];
  if (data.length > MAX || !data.toString('hex', 0, 4).startsWith(magic)) return fail('File rejected');
  await put(path, data, { access: 'private', contentType: type });
  return json({ data: { path } });
}

async function submit(sql, p) {
  const [s] = await sql`select applications_open from settings where id=1`;
  if (!s?.applications_open) return fail('Applications are closed');
  const text = JSON.stringify(p || {});
  if (!p || p.website || p.consent !== 'yes' || text.length > 3000) return fail('Invalid application');
  for (const k of ['Full name','Contact number','Email address','Institution','Accommodation'])
    if (!String(p[k] || '').trim()) return fail('Missing field');
  const [n] = await sql`select count(*) filter (where lower(details->>'Email address')=lower(${p['Email address']}) and created_at > now() - interval '1 day') as mine,
    count(*) filter (where created_at > now() - interval '1 hour') as total from applications`;
  if (Number(n.mine) >= 3 || Number(n.total) >= 100) return fail('Please try again later', 429);
  delete p.website;
  const reference = 'B1K-' + crypto.randomUUID().slice(0, 8).toUpperCase();
  const [row] = await sql`insert into applications(reference,details) values (${reference},${JSON.stringify(p)}) returning upload_key`;
  const { RESEND_API_KEY: key, FROM_EMAIL: from } = process.env;
  if (key && from) await fetch('https://api.resend.com/emails', { method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: p['Email address'], subject: `Bright1K application ${reference}`,
      text: `We received your application. Reference: ${reference}. This is not a confirmed booking.` }) }).catch(() => {});
  return json({ data: { reference, key: row.upload_key } });
}

async function action(req, sql, b) {
  const { op, table, values = {}, id } = b;
  if (op === 'submit') return submit(sql, b.p);
  if (op === 'login') {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
    const [n] = await sql`select count(*) as c from attempts where ip=${ip} and at > now() - interval '15 minutes'`;
    if (Number(n.c) >= 5) return fail('Too many attempts', 429);
    const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pass, SESSION_SECRET: secret } = process.env;
    if (!email || !pass || !secret) return fail('Admin is not configured', 500);
    const ok = same(String(b.email).toLowerCase(), email.toLowerCase()) & same(b.password, pass);
    if (!ok) { await sql`insert into attempts(ip) values (${ip})`; return fail('Sign in failed', 401); }
    const exp = String(Date.now() + 8 * 3600e3);
    return json({ data: {} }, 200, { 'Set-Cookie': cookie(`${exp}.${sign(exp)}`, 28800) });
  }
  if (op === 'logout') return json({ data: {} }, 200, { 'Set-Cookie': cookie('', 0) });
  if (op === 'session') return json({ data: isAdmin(req) });
  if (op === 'select') {
    if (!Object.hasOwn(TABLES, table) || (table === 'applications' && !isAdmin(req))) return fail('Not allowed', 403);
    return json({ data: await sql.query(`select * from ${table} order by id ${b.desc ? 'desc' : 'asc'}`) });
  }
  if (!isAdmin(req)) return fail('Not allowed', 403);
  if (op === 'list') {
    const { blobs } = await list({ prefix: `documents/${String(b.folder).replace(/[^\w-]/g, '')}/` });
    return json({ data: blobs.map(f => ({ name: f.pathname.split('/').pop() })) });
  }
  if (op === 'remove') {
    const paths = (b.paths || []).filter(p => /^(photos|documents)\/[\w\-/]+\.\w+$/.test(p));
    if (paths.length) await del(paths);
    return json({ data: {} });
  }
  if (!Object.hasOwn(TABLES, table)) return fail('Not allowed', 403);
  const cols = TABLES[table].filter(c => Object.hasOwn(values, c));
  const args = cols.map(c => values[c]);
  const marks = cols.map((_, i) => `$${i + 1}`);
  if (op === 'delete') await sql.query(`delete from ${table} where id=$1`, [id]);
  else if (!cols.length) return fail('Nothing to save');
  else if (op === 'update') await sql.query(`update ${table} set ${cols.map((c, i) => `${c}=${marks[i]}`)} where id=$${cols.length + 1}`, [...args, id]);
  else if (op === 'insert' || (op === 'upsert' && table === 'photos'))
    await sql.query(`insert into ${table} (${cols}) values (${marks})` + (op === 'upsert' ? ' on conflict (slot) do update set url=excluded.url' : ''), args);
  else return fail('Unknown action');
  return json({ data: {} });
}

export default {
  async fetch(req) {
    try {
      const url = new URL(req.url);
      if (req.method === 'GET') return await serve(req, url.searchParams.get('file') || '');
      if (req.method !== 'POST' || req.headers.get('origin') !== `https://${req.headers.get('host')}`) return fail('Not allowed', 403);
      const sql = neon(process.env.DATABASE_URL);
      const path = url.searchParams.get('upload');
      return path ? await upload(req, sql, path) : await action(req, sql, await req.json());
    } catch (e) {
      console.error(e);
      if (e.constraint === 'notice_first') return fail('Finish the privacy notice first');
      return fail('Something went wrong', 500);
    }
  },
};
