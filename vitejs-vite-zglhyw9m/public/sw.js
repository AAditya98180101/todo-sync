const CACHE_NAME = "todo-sync-offline-v4";
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
  "/icon.svg",
  "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Never intercept Firebase Auth, Google Sign-In, or Firestore traffic
  if (
    url.pathname.startsWith("/__/auth/") ||
    url.pathname.startsWith("/__/firebase/") ||
    (url.hostname.includes("googleapis.com") && !url.hostname.includes("fonts.googleapis.com")) ||
    url.hostname.includes("firebaseapp.com") ||
    url.hostname.includes("firebaseio.com") ||
    (url.hostname.includes("gstatic.com") && !url.hostname.includes("fonts.gstatic.com")) ||
    url.hostname.includes("accounts.google.com") ||
    url.hostname.includes("apis.google.com")
  ) {
    return;
  }

  // Network-first for app pages & JS/CSS bundles (always gets latest Vercel deploy when online)
  if (req.mode === "navigate" || url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => {
            if (cached) return cached;
            if (req.mode === "navigate") return caches.match("/index.html");
            return new Response("", { status: 504 });
          })
        )
    );
    return;
  }

  // Cache-first for Tailwind CDN & Google Fonts
  if (
    url.hostname.includes("cdn.jsdelivr.net") ||
    url.hostname.includes("fonts.googleapis.com") ||
    url.hostname.includes("fonts.gstatic.com")
  ) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && (res.ok || res.type === "opaque")) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
  }
});
