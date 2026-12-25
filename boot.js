(()=>{'use strict';const K='obtapp.access',$=i=>document.getElementById(i);
const norm=s=>(s||'').toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'');
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function unlock(code){
  const r=await fetch('app.bin');if(!r.ok)throw Error('net');const d=new Uint8Array(await r.arrayBuffer());
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:d.slice(0,16),iterations:210000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  let p;try{p=await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(16,28)},key,d.slice(28));}catch(e){throw Error('code');}
  return JSON.parse(await new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('gzip'))).text());}
function start(f){const T={woff2:'font/woff2',svg:'image/svg+xml',png:'image/png',json:'application/json'},u={};
  window.__asset=p=>u[p]||(u[p]=URL.createObjectURL(new Blob([b64(f[p])],{type:T[p.split('.').pop()]||''})));
  const txt=p=>new TextDecoder().decode(b64(f[p]));
  const st=document.createElement('style');st.textContent=txt('app.css').replace(/url\(["']?asset:([^"')]+)["']?\)/g,(m,p)=>`url(${__asset(p)})`);document.head.append(st);
  $('gate').remove();const s=document.createElement('script');s.textContent=txt('app.js');document.body.append(s);}
async function go(code,typed){try{const f=await unlock(code);try{localStorage.setItem(K,code)}catch(e){}start(f);}
  catch(e){$('gate').hidden=false;$('msg').textContent=e.message==='code'?(typed?'That code did not match. Check it against your START HERE file.':'This link is incomplete. Type your access code instead.'):'Could not load. Check your connection and try again.';}}
// A new deploy installs a new service worker, which takes over this open page. The page is not reloaded here:
// the app is told (window.__update + an 'appupdate' event) and reloads itself once it has saved and nothing is in progress.
// While the app stays open, coming back to it after an hour or more asks the server for a newer version.
window.__v='my2jo2p9';
if('serviceWorker'in navigator){const sw=navigator.serviceWorker;let had=!!sw.controller,reg=null,asked=Date.now();
  sw.register('sw.js').then(r=>{reg=r}).catch(()=>{});
  sw.addEventListener('controllerchange',()=>{if(!had){had=true;return}window.__update=true;window.dispatchEvent(new Event('appupdate'))});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&reg&&Date.now()-asked>36e5){asked=Date.now();reg.update().catch(()=>{})}});}
// The code lives in the fragment, which browsers never send to the server. It stays in the address so Add to Home Screen keeps it.
const h=norm(new URLSearchParams(location.hash.slice(1)).get('k'));let saved='';try{saved=localStorage.getItem(K)||''}catch(e){}
$('gate').onsubmit=e=>{e.preventDefault();$('msg').textContent='';go(norm($('code').value),true)};
if(h||saved)go(h||saved,false);else $('gate').hidden=false;})();
