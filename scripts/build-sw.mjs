import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
function walk(dir) { return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]); }
const paths=walk('dist').filter(p=>/\.(js|css|html|webmanifest|png|svg|woff2?)$/.test(p)&&!p.endsWith('/sw.js'));
const hash=createHash('sha256'); for(const p of paths) hash.update(readFileSync(p));
const version='yabiso-shell-'+hash.digest('hex').slice(0,12);
const urls=paths.map(p=>p.slice(4));
writeFileSync('dist/sw.js',`
const CACHE=${JSON.stringify(version)};
const URLS=${JSON.stringify(urls)};
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(URLS)));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('yabiso-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const req=event.request, url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin) return;
 if(req.mode==='navigate') {
   event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(c=>c.match('/index.html')))); return;
 }
 if(URLS.includes(url.pathname)) {
   event.respondWith(caches.open(CACHE).then(c=>c.match(req).then(hit=>hit||fetch(req))));
 }
});
`);
