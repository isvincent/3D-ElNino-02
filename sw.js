const prefix = "enso-" + self.registration.scope + "-",
  cacheName = prefix + "v2";
const files = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "scene.js",
  "ocean.js",
  "icon.svg",
  "192.png",
  "512.png",
  "manifest.webmanifest",
  "assets/three.js",
  "assets/earth.jpg",
  "assets/cloud.png",
  "assets/mask.jpg",
];
self.addEventListener("install", (event) =>
  event.waitUntil(caches.open(cacheName).then((c) => c.addAll(files))),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      await clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(cacheName)
        .then(
          async (c) =>
            (await c.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    );
});
