// Outside Claude: keeps everything on this device (localStorage, and IndexedDB for photos).
{
const BK='my-planner-copies',read=()=>{try{return JSON.parse(localStorage.getItem(BK))||{}}catch{return {}}},write=o=>localStorage.setItem(BK,JSON.stringify(o));
const db={
 doc:p=>{const [c,id]=p.split('/');return {set:async v=>{if(c==='backup'){const o=read();o[id]=v;write(o)}},delete:async()=>{const o=read();delete o[id];write(o)}}},
 collection:c=>({get:async()=>({metadata:{fromCache:false},docs:c==='backup'?Object.entries(read()).map(([id,v])=>({id,data:()=>v})):[]}),onSnapshot:()=>()=>{}})};
const urls={},open=new Promise((y,n)=>{const r=indexedDB.open('my-planner-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const tx=async(m,f)=>{const d=await open;return new Promise((y,n)=>{const t=d.transaction('p',m),r=f(t.objectStore('p'));t.oncomplete=()=>y(r.result);t.onerror=()=>n(t.error)})};
const assets={upload:async b=>{const id='p'+Date.now();await tx('readwrite',s=>s.put(b,id));urls[id]=URL.createObjectURL(b);return {id}},delete:id=>tx('readwrite',s=>s.delete(id))};
const loaded=(async()=>{const k=await tx('readonly',s=>s.getAllKeys()),v=await tx('readonly',s=>s.getAll());k.forEach((x,i)=>urls[x]=URL.createObjectURL(v[i]))})().catch(()=>{});
const downloads={save:async({filename,data})=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}};
window.WEB={use:async n=>{await loaded;return {db,assets,downloads}[n]||null},url:id=>urls[id]};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
