// Apps on one github.io host share caches, and a neighbour may wipe ours. A second copy sits in IndexedDB.
const P='obtapp-',C=P+'my2hsxva',F=['./','boot.js','app.bin','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-mask.png'],abs=u=>new URL(u,self.registration.scope).href;
const db=()=>new Promise((y,n)=>{const r=indexedDB.open(P+'shell',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const tx=async(m,f)=>{const d=await db();try{return await new Promise((y,n)=>{const t=d.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>y(q&&q.result);t.onerror=t.onabort=()=>n(t.error)})}finally{d.close()}};
const resp=x=>new Response(x.b,{headers:{'content-type':x.t}});
async function fill(){const got=await Promise.all(F.map(async u=>{const r=await fetch(new Request(abs(u),{cache:'reload'}));if(!r.ok)throw Error(u);return[abs(u),{b:await r.arrayBuffer(),t:r.headers.get('content-type')||'application/octet-stream'}]}));
  await tx('readwrite',s=>{for(const[k,v]of got)s.put(v,k)}).catch(()=>{});const c=await caches.open(C);await Promise.all(got.map(([k,v])=>c.put(k,resp(v))));}
async function serve(req){const u=new URL(req.url);u.search=u.hash='';let k=u.href;if(req.mode==='navigate')k=abs('./');
  const c=await caches.open(C),hit=await c.match(k);if(hit)return hit;
  const x=await tx('readonly',s=>s.get(k)).catch(()=>null);if(x){await c.put(k,resp(x)).catch(()=>{});return resp(x);}
  return fetch(req);}
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(serve(e.request));});
