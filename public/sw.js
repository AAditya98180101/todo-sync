const CACHE_NAME = "todo-sync-offline-v7";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CORE_ASSETS.map((url) =>
          fetch(url, { cache: "no-store" })
            .then((res) => (res && res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

// Allow the app to request immediate cache reset during chunk-mismatch recovery
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  } else if (event.data?.type === "CLEAR_CACHES") {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
    );
  }
});

function isValidAssetResponse(req, res) {
  if (!res || !res.ok || res.status !== 200) return false;
  const contentType = (res.headers.get("content-type") || "").toLowerCase();
  const pathname = new URL(req.url).pathname.toLowerCase();
  // Guard against SPA rewrites returning text/html for missing JS/CSS chunks
  if ((pathname.endsWith(".js") || pathname.endsWith(".mjs")) && contentType.includes("text/html")) {
    return false;
  }
  if (pathname.endsWith(".css") && contentType.includes("text/html")) {
    return false;
  }
  return true;
}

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

  // Always fetch fresh HTML on navigation so a new deploy never serves stale chunk refs
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req, { cache: "no-store" })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          }
          return res;
        })
        .catch(() =>
          caches.match("./index.html").then((cached) => cached || caches.match("/index.html") || Response.error())
        )
    );
    return;
  }

  // Network-first for same-origin JS/CSS/static assets with content-type validation
  if (url.origin === self.location.origin) {
    // Don't cache the service worker script itself
    if (url.pathname.endsWith("/sw.js") || url.pathname === "/sw.js") {
      return;
    }
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (isValidAssetResponse(req, res)) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => cached || new Response("", { status: 504 }))
        )
    );
    return;
  }

  // Cache-first for Google Fonts with offline fallback
  if (
    url.hostname.includes("fonts.googleapis.com") ||
    url.hostname.includes("fonts.gstatic.com")
  ) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req)
          .then((res) => {
            if (res && (res.ok || res.type === "opaque")) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
            }
            return res;
          })
          .catch(() => new Response("", { status: 504 }));
      })
    );
  }
});
