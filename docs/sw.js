// Cache only published application files in this project. Saves never enter the cache.
const ASSETS = [
  "art/insignia-1.webp",
  "art/insignia-2.webp",
  "art/insignia-4.webp",
  "art/insignia-8.webp",
  "art/insignia-9.webp",
  "art/insignia-10.webp",
  "art/insignia-11.webp",
  "art/insignia-14.webp",
  "art/insignia-20.webp",
  "art/insignia-21.webp",
  "art/insignia-22.webp",
  "art/insignia-24.webp",
  "art/insignia-25.webp",
  "art/insignia-27.webp",
  "art/insignia-29.webp",
  "art/insignia-30.webp",
  "art/insignia-32.webp",
  "art/insignia-34.webp",

  "art/guilds-5.webp",
  "art/guilds-1.webp",
  "art/guilds-2.webp",
  "art/guilds-3.webp",
  "art/guilds-4.webp",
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
  "world.json",
  "blocks.json",
  "srd-1.json",
  "srd-2.json",
  "srd-3.json",
  "srd-4.json",
  "srd-5.json",
  "srd-6.json",
  "srd-7.json",
  "srd-8.json",

  "maps/edras.webp",
  "maps/nations.webp",
  "maps/passages.webp",
  "maps/region-01.webp",
  "maps/region-02.webp",
  "maps/region-03.webp",
  "maps/region-04.webp",
  "maps/region-05.webp",
  "maps/region-06.webp",
  "maps/region-07.webp",
  "maps/region-08.webp",
  "maps/region-09.webp",
  "maps/region-10.webp",
  "maps/region-11.webp",
  "maps/region-12.webp",
  "maps/relief.webp",
  "maps/rosamund.webp"
]
const BASE = new URL('./', self.location.href)
const PREFIX = 'edras-companion-' + BASE.pathname + '-'
const VERSION = PREFIX + '1.0.36-survey'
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
