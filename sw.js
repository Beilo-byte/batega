// This worker owns only the Batega app shell within its GitHub Pages subdirectory.
const root = new URL(self.registration.scope)
const prefix = 'batega-shell-' + root.pathname + '-'
const version = prefix + '8e5e3f0c02e1b5'
const shell = ['./','./manifest.webmanifest','./icona-192.png','./icona-512.png','./icona-180.png','./icona-mask.png','./estudi/','./pissarra/']
const urls = shell.map(name => new URL(name,root).href)
self.addEventListener('install',event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version)
    await cache.addAll(urls.map(url => new Request(url, {cache:'reload'})))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event => {
  const request = event.request
  if (request.method!=='GET') return
  const u = new URL(request.url)
  if (u.origin!==root.origin || !u.pathname.startsWith(root.pathname)) return
  u.search=''; u.hash=''
  if (u.pathname.endsWith('/index.html')) u.pathname=u.pathname.slice(0,-10)
  if (!urls.includes(u.href)) return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    const saved=await cache.match(u.href)
    if(saved) return saved
    return fetch(request)
  })())
})
