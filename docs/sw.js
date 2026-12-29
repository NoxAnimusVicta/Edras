// Cache only published application files in this project. Saves never enter the cache.
const ASSETS = [
  "app.js",
  "art/crest.webp",
  "art/nox.jpg",
  "character.json",
  "class-reference.json",
  "icons.js",
  "icons/edras-180.png",
  "icons/edras-192.png",
  "icons/edras-512.png",
  "index.html",
  "LUCIDE-LICENSE.txt",
  "manifest.webmanifest",
  "styles.css",
  "world.json"
]
const BASE = new URL('./', self.location.href)
const PREFIX = 'edras-companion-' + BASE.pathname + '-'
const VERSION = PREFIX + '1.0.14'
const INDEX = new URL('index.html', BASE).href
const urls = new Set(ASSETS.map(file => new URL(file, BASE).href))
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION)
    try {
      await cache.addAll(Array.from(urls, url => new Request(url, {cache: 'reload'})))
    } catch (error) {
      await caches.delete(VERSION)
      throw error
    }
  })())
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== VERSION)
    await Promise.all(old.map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if (url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return
  const key = url.pathname === BASE.pathname ? INDEX : url.origin + url.pathname
  if (!urls.has(key)) return
  event.respondWith((async () => {
    const cache = await caches.open(VERSION)
    return (await cache.match(key)) || fetch(event.request)
  })())
})

self.addEventListener('message',event=>{if(event.data==='activate')event.waitUntil(self.skipWaiting())})
