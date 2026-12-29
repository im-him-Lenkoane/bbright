'use strict';
const $=s=>document.querySelector(s);
const el=(tag,props={},...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n;};
const say=t=>{$('#msg').textContent=t;$('#boot').textContent=t;};
const cfg=window.CONFIG||{};
const db=cfg.url&&cfg.key?window.supabase.createClient(cfg.url,cfg.key):null;
if(!db)say('Add your Supabase URL and key to config.js first.');

const slots=['Campus exterior (illustration)','Welcome package (illustration)','Bright Commune','Twin Studio','Bright Solo Dorm','Student Lifestyle Centre','Academic and Study Centre','Computer Laboratory','Gym and Fitness Centre','Cafeteria','Convenience Store',
...['Bedroom one','Bedroom two','Shared kitchen','Shared shower'].map(x=>'Bright Commune / '+x),
...['Studio','Two beds','Kitchen','Shower'].map(x=>'Twin Studio / '+x),
...['Bedroom','Private shower','Shared kitchen','Shared toilet','Common living room'].map(x=>'Bright Solo Dorm / '+x),
'Collection A interior','Collection B interior','Collection C interior'];
const content={
 Rooms:{t:'rooms',f:['description','price','availability'],fixed:true,name:'slug'},
 Collections:{t:'collections',f:['name','description']},
 Units:{t:'units',f:['name']},
 Facilities:{t:'facilities',f:['name','description']},
 Announcements:{t:'announcements',f:['message']}
};
const views=['Applications',...Object.keys(content),'Photos','Settings'];
let current='Applications';

async function run(query,done){const {error}=await query;if(error){say('Not saved: '+error.message);return;}await show(current);say(done);}
const remove=(label,fn)=>el('button',{type:'button',className:'del',textContent:label,onclick:e=>{const b=e.currentTarget;if(b.dataset.sure)fn();else{b.dataset.sure=1;b.textContent='Tap again to confirm';}}});

function editor(c,row){
 const box=el('form',{className:'row'});
 if(c.name&&row.id)box.append(el('b',{textContent:row[c.name]}));
 for(const k of c.f)box.append(el('label',{},k,el(k==='description'||k==='message'?'textarea':'input',{name:k,value:row[k]||'',maxLength:k==='message'?300:600,required:!['price','availability'].includes(k)})));
 box.append(el('button',{textContent:row.id?'Save':'Add'}));
 if(row.id&&!c.fixed)box.append(' ',remove('Delete',()=>run(db.from(c.t).delete().eq('id',row.id),'Deleted.')));
 box.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(box));run(row.id?db.from(c.t).update(v).eq('id',row.id):db.from(c.t).insert(v),'Saved.');};
 return box;
}
function application(a){
 const pick=el('select',{ariaLabel:'Status'},...['new','reviewing','accepted','declined'].map(s=>el('option',{textContent:s,selected:s===a.status})));
 pick.onchange=()=>run(db.from('applications').update({status:pick.value}).eq('id',a.id),'Status updated.');
 const info=el('details',{},el('summary',{textContent:'Details'}),...Object.entries(a.details).map(([k,v])=>el('div',{textContent:k+': '+v})));
 return el('div',{className:'row'},el('b',{textContent:a.reference+' | '+a.details['Full name']}),el('div',{textContent:new Date(a.created_at).toLocaleString()}),info,pick,docs(a),remove('Delete',async()=>{
  const store=db.storage.from('documents'),{data}=await store.list(a.upload_key);
  if(data?.length){const r=await store.remove(data.map(f=>a.upload_key+'/'+f.name));if(r.error){say(r.error.message);return;}}
  run(db.from('applications').delete().eq('id',a.id),'Deleted.');}));
}
function docs(a){
 const box=el('div');
 box.append(el('button',{type:'button',textContent:'Show documents',onclick:async()=>{
  const store=db.storage.from('documents'),{data,error}=await store.list(a.upload_key);
  if(error){say(error.message);return;}
  box.textContent=data.length?'':'No documents.';
  for(const f of data){const r=await store.createSignedUrl(a.upload_key+'/'+f.name,60,{download:true});if(r.data)box.append(el('a',{href:r.data.signedUrl,textContent:'Download '+f.name+' (link lasts 1 minute) '}));}
 }}));
 return box;
}
function exportCsv(rows){
 const keys=[...new Set(rows.flatMap(r=>Object.keys(r.details)))];
 const cell=v=>{let t=String(v??'');if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"';};
 const text=[['Reference','Status','Date',...keys],...rows.map(r=>[r.reference,r.status,r.created_at,...keys.map(k=>r.details[k])])].map(r=>r.map(cell).join(',')).join('\n');
 const link=el('a',{href:URL.createObjectURL(new Blob([text],{type:'text/csv'})),download:'applications.csv'});link.click();URL.revokeObjectURL(link.href);
}
function settings(s){
 const box=el('form',{className:'row'});
 for(const k of ['address','phone','email','privacy'])box.append(el('label',{},k,el(k==='privacy'?'textarea':'input',{name:k,value:s[k]||'',rows:10})));
 box.append(el('button',{textContent:'Save'}));
 box.onsubmit=e=>{e.preventDefault();run(db.from('settings').update(Object.fromEntries(new FormData(box))).eq('id',1),'Saved.');};
 return box;
}
function uploader(){
 const slot=el('select',{},...slots.map(s=>el('option',{textContent:s}))),file=el('input',{type:'file',accept:'image/jpeg,image/png,image/webp',required:true});
 const box=el('form',{className:'row'},el('label',{},'Where it appears',slot),el('label',{},'Photo (up to 5 MB)',file),el('button',{textContent:'Upload'}));
 box.onsubmit=async e=>{
  e.preventDefault();const f=file.files[0];
  const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[f.type];
  if(!ext||f.size>5242880){say('Choose a JPG, PNG or WebP under 5 MB.');return;}
  say('Uploading...');
  const path=crypto.randomUUID()+'.'+ext,store=db.storage.from('photos');
  const up=await store.upload(path,f);if(up.error){say(up.error.message);return;}
  run(db.from('photos').upsert({slot:slot.value,url:store.getPublicUrl(path).data.publicUrl},{onConflict:'slot'}),'Photo saved.');
 };
 return box;
}
const photo=p=>el('div',{className:'row'},el('b',{textContent:p.slot}),el('img',{src:p.url,alt:p.slot}),remove('Delete',async()=>{
 await db.storage.from('photos').remove([p.url.split('/').pop()]);run(db.from('photos').delete().eq('id',p.id),'Deleted.');}));

async function show(view){
 current=view;say('');$('#title').textContent=view;
 document.querySelectorAll('#tabs button').forEach(b=>b.textContent===view?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 const table=view==='Applications'?'applications':view==='Photos'?'photos':view==='Settings'?'settings':content[view].t;
 const {data,error}=await db.from(table).select('*').order('id',{ascending:view!=='Applications'});
 const list=$('#list');list.textContent='';
 if(error){say(error.message);return;}
 if(view==='Applications')list.append(...(data.length?[el('button',{textContent:'Export CSV',onclick:()=>exportCsv(data)}),...data.map(application)]:['No applications yet.']));
 else if(view==='Photos')list.append(uploader(),...data.map(photo));
 else if(view==='Settings'){
  const open=!!data[0]?.applications_open;
  list.append(settings(data[0]||{}),el('p',{textContent:'Applications are '+(open?'OPEN.':'CLOSED.')}),el('button',{textContent:open?'Close applications':'Open applications',onclick:()=>run(db.from('settings').update({applications_open:!open}).eq('id',1),'Updated.')}));
 }else{const c=content[view];list.append(...data.map(r=>editor(c,r)));if(!c.fixed)list.append(el('h2',{textContent:'Add new'}),editor(c,{}));}
}
async function start(){
 const {data:{session}}=await db.auth.getSession();if(!session)return;
 const {data:ok}=await db.rpc('is_admin');
 if(!ok){await db.auth.signOut();say('This account is not an administrator.');return;}
 $('#login').hidden=true;$('#boot').hidden=true;$('#dash').hidden=false;
 $('#tabs').textContent='';
 $('#tabs').append(...views.map(v=>el('button',{textContent:v,onclick:()=>show(v)})),el('button',{textContent:'Sign out',onclick:async()=>{await db.auth.signOut();location.reload();}}));
 show(current);
}
$('#login').onsubmit=async e=>{e.preventDefault();if(!db)return;const {error}=await db.auth.signInWithPassword({email:$('#email').value,password:$('#pass').value});if(error){say('Sign in failed.');return;}$('#pass').value='';start();};
if(db)start();
