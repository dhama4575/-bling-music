const C='odimbu-v16',S=["./", "./index.html", "./manifest.webmanifest", "./odimbu-logo.png", "./odimbu-icon.png", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./favicon.ico", "./bling-logo.png", "./icones.js", "./profil.js", "./artistes.js", "./commerce.js", "./accueil.js", "./lecteur.js", "./beatmakers.js", "./abonnements.js", "./pros.js", "./billets.js", "./distrib.js", "./communaute.js", "./plateforme.js", "./navigation.js", "./download.js", "./moderation.js", "./label.js", "./diagnostic.js"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(S)))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const ok=u.origin===location.origin||u.hostname.includes('jsdelivr')||u.pathname.includes('/storage/v1/object/public/');
  if(!ok)return;
  e.respondWith(fetch(r).then(x=>{if(x.ok){const k=x.clone();caches.open(C).then(c=>c.put(r,k))}return x}).catch(()=>caches.match(r)));
});
