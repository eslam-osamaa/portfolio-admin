import React,{useEffect,useState} from 'react';
import ThemeToggle from './ThemeToggle.jsx';
const API=import.meta.env.VITE_API_URL||'https://eslam-osama-api.pages.dev';
const SITE=import.meta.env.VITE_SITE_URL||'https://eslam-osama.pages.dev';
const tok=()=>localStorage.getItem('adm_token')||'';
async function api(method,url,body){
 const r=await fetch(API+url,{method,headers:{'content-type':'application/json',authorization:'Bearer '+tok()},body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));
 if(r.status===401){const e=new Error('auth');e.auth=true;throw e}
 if(!r.ok)throw new Error(j.error||'Error');return j}
function resize(file,W=800,H=500){return new Promise((res,rej)=>{const im=new Image(),u=URL.createObjectURL(file);
 im.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s;
  x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(im,(W-w)/2,(H-h)/2,w,h);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.8))};
 im.onerror=()=>rej(new Error('Not an image'));im.src=u})}
function Login({onOk}){
 const [pw,setPw]=useState(''),[msg,setMsg]=useState('');
 const go=async()=>{setMsg('');try{const r=await fetch(API+'/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({password:pw})});
  if(!r.ok){setMsg(r.status===429?'Too many tries. Wait a few minutes.':'Wrong password.');return}localStorage.setItem('adm_token',(await r.json()).token);onOk()}catch{setMsg('Network error.')}};
 return <><h2>Log in</h2><label>Password</label>
  <input type="password" autoComplete="current-password" value={pw} autoFocus onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&go()}/>
  <button className="btn solid" style={{marginTop:14}} onClick={go}>Log in</button>{msg&&<div className="msg err">{msg}</div>}</>}
const empty={title:'',description:'',tags:'',liveUrl:'',linkedinUrl:'',githubUrl:'',thumbnail:null};
function Form({initial,onSaved,onCancel}){
 const [f,setF]=useState(initial?{...initial,tags:(initial.tags||[]).join(', ')}:empty),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const set=k=>e=>setF({...f,[k]:e.target.value});
 const pick=async e=>{const file=e.target.files[0];if(!file)return;try{setF({...f,thumbnail:await resize(file)})}catch(x){setMsg(x.message)}};
 const save=async()=>{setMsg('');if(!f.title.trim()){setMsg('Title is required.');return}if(!f.description.trim()){setMsg('Description is required.');return}setBusy(true);
  const body={title:f.title.trim(),description:f.description.trim(),tags:f.tags.split(',').map(s=>s.trim()).filter(Boolean),liveUrl:f.liveUrl.trim(),linkedinUrl:f.linkedinUrl.trim(),githubUrl:f.githubUrl.trim(),thumbnail:f.thumbnail};
  try{initial?await api('PUT','/api/projects?id='+encodeURIComponent(initial.id),body):await api('POST','/api/projects',body);onSaved()}catch(e){if(e.auth)onSaved(true);else setMsg(e.message)}setBusy(false)};
 return <><h2>{initial?'Edit project':'Add a project'}</h2>
  <label>Title *</label><input value={f.title} onChange={set('title')} placeholder="My project"/>
  <label>Description *</label><textarea value={f.description} onChange={set('description')} placeholder="One or two sentences"/>
  <label>Tags (comma separated)</label><input value={f.tags} onChange={set('tags')} placeholder="React, Vite"/>
  <label>Live link</label><input value={f.liveUrl} onChange={set('liveUrl')} placeholder="https://"/>
  <label>GitHub link (optional)</label><input value={f.githubUrl} onChange={set('githubUrl')} placeholder="https://github.com/..."/>
  <label>LinkedIn post link</label><input value={f.linkedinUrl} onChange={set('linkedinUrl')} placeholder="https://www.linkedin.com/..."/>
  <label>Thumbnail image</label><input type="file" accept="image/*" onChange={pick}/>
  {f.thumbnail&&<img className="preview" src={f.thumbnail} alt="Thumbnail preview"/>}
  <div style={{marginTop:16,display:'flex',gap:8}}><button className="btn solid" disabled={busy} onClick={save}>{initial?'Save changes':'Add project'}</button>{initial&&<button className="btn" onClick={onCancel}>Cancel</button>}</div>
  {msg&&<div className="msg err">{msg}</div>}</>}
function Projects({onOut}){
 const [list,setList]=useState([]),[mode,setMode]=useState(null),[sure,setSure]=useState(null);
 const load=()=>api('GET','/api/projects').then(setList).catch(e=>e.auth&&onOut());
 useEffect(()=>{load()},[]);
 const wrap=fn=>async()=>{try{await fn();await load()}catch(e){e.auth&&onOut()}};
 const move=(i,d)=>wrap(async()=>{const ids=list.map(p=>p.id);[ids[i],ids[i+d]]=[ids[i+d],ids[i]];await api('POST','/api/projects?reorder=1',{ids})});
 const done=a=>{setMode(null);a?onOut():load()};
 if(mode)return <Form key={mode==='new'?'new':mode.id} initial={mode==='new'?null:mode} onCancel={()=>setMode(null)} onSaved={done}/>;
 return <><div className="bar"><h2>Your projects</h2><button className="btn solid" onClick={()=>setMode('new')}>+ Add project</button></div>
  {list.length===0&&<div className="msg">No projects yet.</div>}
  {list.map((p,i)=><div className="row" key={p.id}>{p.thumbnail?<img src={p.thumbnail} alt=""/>:<img alt=""/>}
   <div><b>{p.title}</b><br/><small>{(p.tags||[]).join(', ')}</small></div>
   <button className="toggle" disabled={i===0} onClick={move(i,-1)}>↑</button><button className="toggle" disabled={i===list.length-1} onClick={move(i,1)}>↓</button>
   <button className="toggle" onClick={()=>setMode(p)}>Edit</button>
   <button className="toggle" onClick={sure===p.id?wrap(async()=>{await api('DELETE','/api/projects?id='+encodeURIComponent(p.id));setSure(null)}):()=>setSure(p.id)}>{sure===p.id?'Sure?':'Delete'}</button></div>)}</>}
function Photo({onOut}){
 const [cur,setCur]=useState(null),[nw,setNw]=useState(null),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const load=()=>fetch(API+'/api/profile').then(r=>r.json()).then(p=>setCur(p.photo||'default')).catch(()=>setCur('default'));
 useEffect(()=>{load()},[]);
 const pick=async e=>{const f=e.target.files[0];if(!f)return;setMsg('');try{setNw(await resize(f,600,600))}catch(x){setMsg(x.message)}};
 const save=async()=>{setBusy(true);setMsg('');try{await api('PUT','/api/profile',{photo:nw});setNw(null);setMsg('Saved. The public site now shows the new photo.');load()}catch(e){e.auth?onOut():setMsg(e.message)}setBusy(false)};
 return <><h2>Profile photo</h2><p className="msg">This photo is shown on your public site.</p>
  <div className="photos"><div><small>Current</small><img className="avatar" src={cur&&cur!=='default'?cur:SITE+'/me.jpg'} alt="Current photo"/></div>
   {nw&&<div><small>New</small><img className="avatar" src={nw} alt="New photo"/></div>}</div>
  <label>Choose a new photo</label><input type="file" accept="image/*" onChange={pick}/>
  <div style={{marginTop:16}}><button className="btn solid" disabled={!nw||busy} onClick={save}>Save photo</button></div>
  {msg&&<div className={'msg'+(/Saved/.test(msg)?'':' err')}>{msg}</div>}</>}
function CV({onOut}){
 const [meta,setMeta]=useState(null),[nw,setNw]=useState(null),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const load=()=>fetch(API+'/api/cv?meta').then(r=>r.json()).then(setMeta).catch(()=>setMeta({custom:false}));
 useEffect(()=>{load()},[]);
 const pick=e=>{const f=e.target.files[0];if(!f)return;setMsg('');if(f.type!=='application/pdf'&&!/\.pdf$/i.test(f.name)){setMsg('Please choose a PDF file.');return}
  if(f.size>5*1024*1024){setMsg('File is too big (max 5 MB).');return}
  const r=new FileReader();r.onload=()=>setNw({name:f.name,file:String(r.result).replace(/^data:[^;]*;/,'data:application/pdf;')});r.readAsDataURL(f)};
 const save=async()=>{setBusy(true);setMsg('');try{await api('PUT','/api/cv',nw);setNw(null);setMsg('Saved. The Download CV button now gives the new file.');load()}catch(e){e.auth?onOut():setMsg(e.message)}setBusy(false)};
 const reset=async()=>{setBusy(true);setMsg('');try{await api('DELETE','/api/cv');setMsg('Saved. Back to the original CV.');load()}catch(e){e.auth?onOut():setMsg(e.message)}setBusy(false)};
 return <><h2>CV</h2><p className="msg">The Download CV button on your site gives this file.</p>
  <div className="row"><a className="btn" href={API+'/api/cv'} target="_blank" rel="noreferrer">Download current CV</a></div>
  <p className="msg">{meta?(meta.custom?'Uploaded: '+meta.name+' ('+Math.round(meta.size/1024)+' KB)':'Using the original CV file.'):'Loading...'}</p>
  <label>Choose a new CV (PDF)</label><input type="file" accept="application/pdf,.pdf" onChange={pick}/>
  {nw&&<p className="msg">Ready: {nw.name}</p>}
  <div style={{marginTop:16}}><button className="btn solid" disabled={!nw||busy} onClick={save}>Save CV</button>{meta&&meta.custom&&<button className="btn" style={{marginLeft:8}} disabled={busy} onClick={reset}>Use original</button>}</div>
  {msg&&<div className={'msg'+(/Saved/.test(msg)?'':' err')}>{msg}</div>}</>}
function Skills({onOut}){
 const [list,setList]=useState([]),[name,setName]=useState(''),[ed,setEd]=useState(null),[sure,setSure]=useState(null),[msg,setMsg]=useState('');
 const load=()=>api('GET','/api/skills').then(setList).catch(e=>e.auth&&onOut());
 useEffect(()=>{load()},[]);
 const run=fn=>async()=>{setMsg('');try{await fn();await load()}catch(e){e.auth?onOut():setMsg(e.message)}};
 const add=run(async()=>{if(!name.trim())throw new Error('Type a skill name.');await api('POST','/api/skills',{name});setName('')});
 const saveEd=run(async()=>{await api('PUT','/api/skills?id='+encodeURIComponent(ed.id),{name:ed.name});setEd(null)});
 return <><h2>Skills</h2><label>Add a skill</label>
  <div style={{display:'flex',gap:8}}><input value={name} placeholder="e.g. Next.js" onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()}/><button className="btn solid" onClick={add}>Add</button></div>
  {msg&&<div className="msg err">{msg}</div>}
  {list.map(s=><div className="row" key={s.id}>{ed&&ed.id===s.id?<><input value={ed.name} autoFocus onChange={e=>setEd({...ed,name:e.target.value})} onKeyDown={e=>e.key==='Enter'&&saveEd()}/><button className="toggle" onClick={saveEd}>Save</button><button className="toggle" onClick={()=>setEd(null)}>Cancel</button></>
   :<><div><b>{s.name}</b></div><button className="toggle" onClick={()=>setEd({id:s.id,name:s.name})}>Edit</button>
   <button className="toggle" onClick={sure===s.id?run(async()=>{await api('DELETE','/api/skills?id='+encodeURIComponent(s.id));setSure(null)}):()=>setSure(s.id)}>{sure===s.id?'Sure?':'Delete'}</button></>}</div>)}</>}
function Contact({onOut}){
 const [f,setF]=useState({whatsapp:'',email:'',linkedin:''}),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[loaded,setLoaded]=useState(false);
 useEffect(()=>{fetch(API+'/api/contact').then(r=>r.json()).then(c=>{setF({whatsapp:c.whatsapp||'',email:c.email||'',linkedin:c.linkedin||'',github:c.github||''});setLoaded(true)}).catch(()=>setLoaded(true))},[]);
 const set=k=>e=>setF({...f,[k]:e.target.value});
 const save=async()=>{setMsg('');setBusy(true);try{await api('PUT','/api/contact',{whatsapp:f.whatsapp.trim(),email:f.email.trim(),linkedin:f.linkedin.trim(),github:f.github.trim()});setMsg('Saved. Icons you filled now show on the public site.')}catch(e){e.auth?onOut():setMsg(e.message)}setBusy(false)};
 return <><h2>Contact links</h2><p className="msg">These show as clickable icons in the Contact section of your public site. Leave a field empty to hide its icon.</p>
  <label>WhatsApp link</label><input value={f.whatsapp} onChange={set('whatsapp')} placeholder="https://wa.me/2010XXXXXXXX"/>
  <label>Gmail address</label><input value={f.email} onChange={set('email')} placeholder="you@gmail.com"/>
  <label>LinkedIn link</label><input value={f.linkedin} onChange={set('linkedin')} placeholder="https://www.linkedin.com/in/..."/>
  <label>GitHub link</label><input value={f.github} onChange={set('github')} placeholder="https://github.com/..."/>
  <div style={{marginTop:16}}><button className="btn solid" disabled={busy||!loaded} onClick={save}>Save</button></div>
  {msg&&<div className={'msg'+(/Saved/.test(msg)?'':' err')}>{msg}</div>}</>}
const SECTIONS={
 courses:{title:'Courses',one:'course',path:'/api/courses',head:'title',sub:['provider','date'],empty:'No courses yet. Add your first one.',fields:[['title','Course name *','Course name',1],['provider','Provider','e.g. Udemy, ITI',0],['date','Date','e.g. 2024',0],['description','Description','One or two sentences',2],['url','Certificate link (optional)','https://',0]]},
 experience:{title:'Experience',one:'experience',path:'/api/experience',head:'role',sub:['company','period'],empty:'No experience yet. Add your first one.',fields:[['role','Job title *','Front-end Developer',1],['company','Company *','Company name',1],['period','Period','e.g. Jun 2024 - Jan 2025',0],['description','Description','What you did there',2]]}};
function Entry({cfg,initial,onSaved,onCancel}){
 const [f,setF]=useState(initial||{}),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const set=k=>e=>setF({...f,[k]:e.target.value});
 const save=async()=>{setMsg('');for(const [k,l,,r] of cfg.fields)if(r===1&&!(f[k]||'').trim()){setMsg(l.replace(' *','')+' is required.');return}
  setBusy(true);const body={};cfg.fields.forEach(([k])=>body[k]=(f[k]||'').trim());
  try{initial?await api('PUT',cfg.path+'?id='+encodeURIComponent(initial.id),body):await api('POST',cfg.path,body);onSaved()}catch(e){if(e.auth)onSaved(true);else setMsg(e.message)}setBusy(false)};
 return <><h2>{initial?'Edit ':'Add '}{cfg.one}</h2>
  {cfg.fields.map(([k,l,ph,t])=><React.Fragment key={k}><label>{l}</label>{t===2?<textarea value={f[k]||''} onChange={set(k)} placeholder={ph}/>:<input value={f[k]||''} onChange={set(k)} placeholder={ph}/>}</React.Fragment>)}
  <div style={{marginTop:16,display:'flex',gap:8}}><button className="btn solid" disabled={busy} onClick={save}>{initial?'Save changes':'Add '+cfg.one}</button><button className="btn" onClick={onCancel}>Cancel</button></div>
  {msg&&<div className="msg err">{msg}</div>}</>}
function Section({kind,onOut}){
 const cfg=SECTIONS[kind],[list,setList]=useState([]),[mode,setMode]=useState(null),[sure,setSure]=useState(null),[msg,setMsg]=useState('');
 const load=()=>api('GET',cfg.path).then(setList).catch(e=>e.auth&&onOut());
 useEffect(()=>{load()},[]);
 const wrap=fn=>async()=>{setMsg('');try{await fn();await load()}catch(e){e.auth?onOut():setMsg(e.message)}};
 const move=(i,d)=>wrap(async()=>{const ids=list.map(p=>p.id);[ids[i],ids[i+d]]=[ids[i+d],ids[i]];await api('POST',cfg.path+'?reorder=1',{ids})});
 const done=a=>{setMode(null);a?onOut():load()};
 if(mode)return <Entry key={mode==='new'?'new':mode.id} cfg={cfg} initial={mode==='new'?null:mode} onCancel={()=>setMode(null)} onSaved={done}/>;
 return <><div className="bar"><h2>Your {cfg.title.toLowerCase()}</h2><button className="btn solid" onClick={()=>setMode('new')}>+ Add {cfg.one}</button></div>
  <p className="msg">This section only shows on your public site when it has at least one entry.</p>
  {msg&&<div className="msg err">{msg}</div>}
  {list.length===0&&<div className="msg">{cfg.empty}</div>}
  {list.map((p,i)=><div className="row" key={p.id}><div><b>{p[cfg.head]}</b><br/><small>{cfg.sub.map(k=>p[k]).filter(Boolean).join(' · ')}</small></div>
   <button className="toggle" aria-label="Move up" disabled={i===0} onClick={move(i,-1)}>↑</button><button className="toggle" aria-label="Move down" disabled={i===list.length-1} onClick={move(i,1)}>↓</button>
   <button className="toggle" onClick={()=>setMode(p)}>Edit</button>
   <button className="toggle" onClick={sure===p.id?wrap(async()=>{await api('DELETE',cfg.path+'?id='+encodeURIComponent(p.id));setSure(null)}):()=>setSure(p.id)}>{sure===p.id?'Sure?':'Delete'}</button></div>)}</>}
function Dash({onOut}){
 const [tab,setTab]=useState('projects');
 const T=[['projects','Projects'],['photo','Photo'],['skills','Skills'],['courses','Courses'],['experience','Experience'],['contact','Contact'],['cv','CV']];
 return <><div className="tabs" role="tablist">{T.map(([k,l])=><button key={k} role="tab" aria-selected={tab===k} className={tab===k?'on':''} onClick={()=>setTab(k)}>{l}</button>)}</div>
  {tab==='projects'?<Projects onOut={onOut}/>:tab==='photo'?<Photo onOut={onOut}/>:tab==='skills'?<Skills onOut={onOut}/>:tab==='courses'||tab==='experience'?<Section key={tab} kind={tab} onOut={onOut}/>:tab==='cv'?<CV onOut={onOut}/>:<Contact onOut={onOut}/>}</>}
export default function Admin(){
 const [state,setState]=useState('loading');
 useEffect(()=>{fetch(API+'/api/projects?auth=1',{headers:{authorization:'Bearer '+tok()}}).then(r=>setState(r.ok?'in':'out')).catch(()=>setState('out'))},[]);
 const out=async()=>{localStorage.removeItem('adm_token');setState('out')};
 return <><header><div className="in"><b>Dashboard</b><nav><a href="https://eslam-osama.pages.dev" target="_blank" rel="noopener">View site</a><ThemeToggle/>{state==='in'&&<button className="toggle" onClick={out}>Log out</button>}</nav></div></header>
  <div className="wrap">{state==='in'?<Dash onOut={()=>setState('out')}/>:state==='out'?<Login onOk={()=>setState('in')}/>:null}</div></>}
