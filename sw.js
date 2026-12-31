const VERSION='8e2a7c551726';
const SHELL=`guanxiang-astro-${VERSION}-shell`;
const VISITS=`guanxiang-astro-${VERSION}-visits`;
const MAX_VISITS=40;
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(SHELL);await cache.addAll(['/','/404.html','/offline.html','/logo.svg','/logo-night.svg','/favicon.svg']);await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('guanxiang-astro-')&&key!==SHELL&&key!==VISITS)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('range'))return;
  const html=request.mode==='navigate';
  const history=/^\/data\/history\/\d{2}-[a-f0-9]{12}\.json$/.test(url.pathname);
  const asset=/^\/_astro\//.test(url.pathname)||history;
  if(!html&&!asset)return;
  event.respondWith((async()=>{
    if(asset){const cache=await caches.open(SHELL),hit=await cache.match(request);if(hit)return hit;const response=await fetch(request);if(response.ok)await (async()=>{try{await cache.put(request,response.clone());if(history){const keys=(await cache.keys()).filter(key=>new URL(key.url).pathname.startsWith('/data/history/'));for(const key of keys.slice(0,Math.max(0,keys.length-12)))await cache.delete(key)}}catch{}})();return response}
    try{const response=await fetch(request);if(response.ok&&response.status===200){event.waitUntil((async()=>{try{const estimate=await navigator.storage?.estimate?.();if(estimate?.quota&&estimate.usage/estimate.quota>.8)return;const cache=await caches.open(VISITS);await cache.put(request,response.clone());const keys=await cache.keys();for(const key of keys.slice(0,Math.max(0,keys.length-MAX_VISITS)))await cache.delete(key)}catch{}})())}return response}catch{const cache=await caches.open(VISITS),books=await caches.open('gx-books'),shell=await caches.open(SHELL);return await books.match(request)||await cache.match(request)||await shell.match(request)||await shell.match('/offline.html')}
  })());
});
