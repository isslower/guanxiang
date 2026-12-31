const VERSION='f81acd45b6fdf240';
const SHELL=`guanxiang-astro-${VERSION}-shell`;
const VISITS='guanxiang-astro-v2-visits';
const ASSETS='guanxiang-astro-v2-assets';
const DATA='guanxiang-astro-v2-data';
const ACTIVE=new Set([SHELL,VISITS,ASSETS,DATA]);
const PRELOAD=["/_astro/general.DN6ObFb8.css","/brush-cover.woff2","/brush.woff2","/favicon.svg","/logo-night.svg","/logo.svg","/offline.html","/offline/"];
const LIMITS={visits:{count:40,bytes:12*1024*1024},assets:{count:120,bytes:32*1024*1024},data:{count:28,bytes:4*1024*1024}};
const MAX_ENTRY=2*1024*1024;
const NAV_TIMEOUT=2500;
function assetPath(path){return path.startsWith('/_astro/')||/^\/data\/history\/\d{2}-[a-f0-9]{12}\.json$/.test(path)||/^\/search\/shard-[a-f0-9]{16}\.json$/.test(path)}
function pageKey(request){const url=new URL(request.url);return url.origin+url.pathname}
async function room(){try{const estimate=await self.navigator.storage?.estimate?.();return !estimate?.quota||estimate.usage/estimate.quota<.8}catch{return true}}
const writes=new Map();
function store(name,key,response,limits){
 const operation=(writes.get(name)||Promise.resolve()).catch(()=>{}).then(async()=>{
  if(!response.ok||response.status!==200||response.type==='opaque'||!await room())return;
  const body=await response.clone().arrayBuffer();if(body.byteLength>MAX_ENTRY)return;
  const headers=new Headers(response.headers);headers.delete('content-encoding');headers.delete('content-length');headers.set('x-gx-cache-bytes',String(body.byteLength));
  const cache=await caches.open(name);const url=new URL(typeof key==='string'?key:key.url);
  if(name===DATA&&url.pathname.startsWith('/data/history/')){
   const month=url.pathname.match(/\/(\d{2})-/)?.[1];
   for(const old of await cache.keys())if(new URL(old.url).pathname.startsWith('/data/history/'+month+'-'))await cache.delete(old);
  }
  await cache.delete(key);await cache.put(key,new Response(body,{status:response.status,statusText:response.statusText,headers}));
  const keys=await cache.keys();let bytes=0;const sizes=[];
  for(const item of keys){const hit=await cache.match(item);let size=Number(hit.headers.get('x-gx-cache-bytes'));if(!size)size=(await hit.clone().arrayBuffer()).byteLength;sizes.push(size);bytes+=size}
  let remove=Math.max(0,keys.length-limits.count);
  for(let i=0;i<keys.length&&(remove>0||bytes>limits.bytes);i++){await cache.delete(keys[i]);bytes-=sizes[i];remove--}
  if(name===DATA){for(const [prefix,max]of [['/data/history/',12],['/search/',16]]){const entries=(await cache.keys()).filter(item=>new URL(item.url).pathname.startsWith(prefix));for(const item of entries.slice(0,Math.max(0,entries.length-max)))await cache.delete(item)}}
 }).catch(()=>{});
 writes.set(name,operation);return operation;
}
async function fallback(request){
 for(const name of ['gx-books',VISITS,SHELL]){const cache=await caches.open(name);const hit=await cache.match(pageKey(request));if(hit)return hit}
 return (await caches.open(SHELL)).match('/offline.html');
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(SHELL);await cache.addAll(PRELOAD.map(url=>new Request(new URL(url,self.location.origin),{cache:url.startsWith('/_astro/')?'force-cache':'reload'})));await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys()){
  if(!name.startsWith('guanxiang-astro-')||ACTIVE.has(name))continue;
  const old=await caches.open(name);
  for(const key of await old.keys()){
   const response=await old.match(key);const pathname=new URL(key.url).pathname;
   if(name.endsWith('-visits'))await store(VISITS,pageKey(key),response,LIMITS.visits);
   else if(assetPath(pathname))await store(pathname.startsWith('/_astro/')?ASSETS:DATA,key,response,pathname.startsWith('/_astro/')?LIMITS.assets:LIMITS.data);
  }
  await caches.delete(name);
 }
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('range'))return;
 if(request.mode!=='navigate'&&!assetPath(url.pathname)&&!PRELOAD.includes(url.pathname))return;
 event.respondWith((async()=>{
  if(request.mode!=='navigate'){
   const name=PRELOAD.includes(url.pathname)?SHELL:url.pathname.startsWith('/_astro/')?ASSETS:DATA;
   const hit=await(await caches.open(name)).match(request);if(hit)return hit;
   const response=await fetch(request);
   if(name!==SHELL)event.waitUntil(store(name,request,response.clone(),name===ASSETS?LIMITS.assets:LIMITS.data));
   return response;
  }
  const network=fetch(request,{cache:'no-cache'});
  event.waitUntil(network.then(response=>{if(response.ok&&response.status===200&&!response.redirected&&(response.headers.get('content-type')||'').includes('text/html'))return store(VISITS,pageKey(request),response.clone(),LIMITS.visits)}).catch(()=>{}));
  let timer;const timeout=new Promise(resolve=>{timer=setTimeout(()=>resolve(null),NAV_TIMEOUT)});
  try{
   const response=await Promise.race([network,timeout]);
   if(response&&response.status<500)return response;
   const saved=await fallback(request);if(saved)return saved;
   if(response)return response;
   return await network;
  }catch{return await fallback(request)||new Response('当前离线，请联网后重试。',{status:503,headers:{'content-type':'text/plain;charset=utf-8'}})}
  finally{clearTimeout(timer)}
 })());
});
