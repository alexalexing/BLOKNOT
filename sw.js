const CACHE='bloknot-v14';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// page: try the network for fresh version, but never wait more than 1.5 s; else show the saved copy at once
function page(url){
  const net=fetch(url,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put('index.html',c))}return res});
  const saved=caches.match('index.html');
  const slow=new Promise(r=>setTimeout(r,1500)).then(()=>saved);
  return Promise.race([net.catch(()=>saved),slow.then(r=>r||net)]).then(r=>r||net);
}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(r.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname))){e.respondWith(page(r.url.split('#')[0]));return}
  if(u.origin===location.origin){ // icons, manifest: saved copy first, refresh in background
    e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res});return hit||net}));
  }
});
