// Service Worker — Livada Mea
// Strategie: Network-first pentru HTML (elimina definitiv problema versiunii vechi)
// HTML este INTOTDEAUNA preluat din retea cand exista conexiune.
// Cache STATIC_CACHE: doar icon + manifest (nu se schimba niciodata)
// Cache FONT_CACHE: Google Fonts (nu se schimba niciodata)
// Offline: HTML servit din cache dupa ultima vizita reusita

// T11: BUILD_DATE actualizat la fiecare deploy — forteaza refresh cache dupa update
const BUILD_DATE = "20260423";
const STATIC_CACHE = "livada-static-" + BUILD_DATE;
const FONT_CACHE = "livada-fonts-v1";
// AU-3-1: sectiunile I–Y ale speciilor (public/specii/*.html), cache separat pe versiunea
// continutului → nu se re-descarca la fiecare deploy, doar cand se schimba textele.
// SPECII:start (generat de scripts/md_to_html.py --fragmente; nu edita manual)
const SPECII_VERSION = "9676557adfd2";
const SPECII_FILES = ["/specii/cires.html", "/specii/visin.html", "/specii/cais.html", "/specii/piersic.html", "/specii/prun.html", "/specii/migdal.html", "/specii/par-clapp.html", "/specii/par-williams.html", "/specii/par-hosui.html", "/specii/par-napoca.html", "/specii/mar-florina.html", "/specii/mar-golden.html", "/specii/zmeur.html", "/specii/zmeur-galben.html", "/specii/mur.html", "/specii/mur-copac.html", "/specii/afin.html", "/specii/alun.html", "/specii/rodiu.html", "/specii/kaki.html"];
// SPECII:end
const SPECII_CACHE = "livada-specii-" + SPECII_VERSION;
const SPECII_MARKER = "<!--livada-iy:";

// Pune fragmentele I–Y in memoria offline. Sarit daca versiunea curenta e deja completa
// (deploy-urile fara schimbari de text nu re-descarca nimic). Esec = ne-fatal: fragmentul
// se mai poate lua la cerere, online.
function precacheSpecii() {
  if (!SPECII_VERSION || !SPECII_FILES.length) return Promise.resolve();
  return caches
    .open(SPECII_CACHE)
    .then((cache) =>
      cache.keys().then((keys) => {
        if (keys.length >= SPECII_FILES.length) return;
        return cache.addAll(SPECII_FILES);
      }),
    )
    .catch(() => {});
}

// AU-7-1: aplicatia (HTML + app.js + DOMPurify) intra in memoria offline chiar la instalare —
// inainte, dupa prima vizita sau dupa o actualizare (activate sterge cache-ul vechi), aplicatia
// nu pornea offline pana la urmatoarea incarcare online. Fiecare fisier separat si ne-fatal:
// un esec nu blocheaza instalarea (fisierul intra oricum in cache la urmatoarea cerere).
// DOMPurify se cere CORS (ca tag-ul cu crossorigin="anonymous") → verificarea SRI trece si offline.
const APP_SHELL = [
  ["/", {}],
  ["/app.js", {}],
  [
    "https://cdn.jsdelivr.net/npm/dompurify@3.3.3/dist/purify.min.js",
    { mode: "cors", credentials: "omit" },
  ],
];
function precacheAppShell() {
  return caches
    .open(STATIC_CACHE)
    .then((cache) =>
      Promise.all(
        APP_SHELL.map(([url, opts]) =>
          fetch(url, Object.assign({ cache: "no-cache" }, opts))
            .then((r) => (r.ok ? cache.put(url, r) : null))
            .catch(() => null),
        ),
      ),
    )
    .catch(() => {});
}

// === INSTALL: assets statice + aplicatia (AU-7-1) + fragmentele I–Y ===
self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .open(STATIC_CACHE)
        .then((cache) =>
          cache.addAll([
            "/icon.svg",
            "/icon-192.png",
            "/icon-512.png",
            "/manifest.json",
          ]),
        ),
      precacheAppShell(),
      precacheSpecii(),
    ]).then(() => self.skipWaiting()),
  );
});

// === ACTIVATE: sterge cache-urile vechi + forteaza reload pe toate tab-urile ===
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (k) => k !== STATIC_CACHE && k !== FONT_CACHE && k !== SPECII_CACHE,
            )
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim())
      .then(() =>
        self.clients.matchAll({ type: "window", includeUncontrolled: true }),
      )
      .then((clients) =>
        Promise.all(
          // Notifica tab-urile ca exista o versiune noua (toast in app, fara reload fortat)
          clients.map((client) => client.postMessage({ type: "SW_UPDATED" })),
        ),
      ),
  );
});

// === FETCH ===
self.addEventListener("fetch", (event) => {
  const url = event.request.url;

  // Ignora scheme ne-http(s): chrome-extension://, data:, blob: etc.
  if (!url.startsWith("http://") && !url.startsWith("https://")) return;

  // Google Fonts — cache-first (nu se schimba, economie de date)
  if (
    url.includes("fonts.googleapis.com") ||
    url.includes("fonts.gstatic.com")
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response.ok) {
            caches
              .open(FONT_CACHE)
              .then((c) => c.put(event.request, response.clone()));
          }
          return response;
        });
      }),
    );
    return;
  }

  // Icon + Manifest — cache-first (asset static, nu se schimba)
  if (
    url.endsWith("/icon.svg") ||
    url.endsWith("/icon-192.png") ||
    url.endsWith("/icon-512.png") ||
    url.endsWith("/manifest.json")
  ) {
    event.respondWith(
      caches
        .match(event.request)
        .then((cached) => cached || fetch(event.request)),
    );
    return;
  }

  // Sectiunile I–Y (AU-3-1) — cache-first din memoria offline; lipsa → retea + salvare.
  // Raspunsul se salveaza doar daca e fragmentul real (rewrite-ul Vercel ar da index.html cu 200).
  if (new URL(url).pathname.startsWith("/specii/")) {
    event.respondWith(
      caches.open(SPECII_CACHE).then((cache) =>
        cache.match(event.request, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          return fetch(event.request)
            .then((response) => {
              if (!response.ok) return response;
              return response
                .clone()
                .text()
                .then((t) => {
                  if (t.startsWith(SPECII_MARKER))
                    cache.put(event.request, response.clone());
                  return response;
                });
            })
            .catch(
              () =>
                new Response("offline", {
                  status: 503,
                  headers: { "Content-Type": "text/plain" },
                }),
            );
        }),
      ),
    );
    return;
  }

  // API calls — network only (nu are sens sa cachezi date live)
  if (url.includes("/api/") || url.includes("api.open-meteo.com")) {
    event.respondWith(fetch(event.request));
    return;
  }

  // HTML + tot restul: NETWORK-FIRST (bypass HTTP cache)
  // cache:'no-cache' forteaza browserul sa revalideze cu serverul
  // Daca online → retea (intotdeauna versiunea cea mai noua)
  // Dupa fetch reusit → salveaza in cache pentru offline
  // Daca offline → serveste din cache (ultima versiune descarcata)
  event.respondWith(
    fetch(event.request, { cache: "no-cache" })
      .then((response) => {
        if (response.ok && event.request.method === "GET") {
          const clone = response.clone();
          caches.open(STATIC_CACHE).then((c) => c.put(event.request, clone));
        }
        return response;
      })
      // M5: Promise chaining corect — || nu functioneaza cu Promise-uri
      .catch(() =>
        caches
          .match(event.request)
          .then((r) => {
            if (r) return r;
            // pagina principala doar pentru navigare; un script/stil lipsa (ex. Speed Insights)
            // primea HTML-ul → „Unexpected token '<'” in consola, offline
            if (event.request.mode !== "navigate") {
              return new Response("", { status: 504, statusText: "offline" });
            }
            return caches.match("/").then((h) => h || caches.match("/index.html"));
          })
          .then(
            (r) =>
              r ||
              new Response(
                "<h1>Offline</h1><p>Reincarca cand ai conexiune.</p>",
                {
                  headers: { "Content-Type": "text/html" },
                },
              ),
          ),
      ),
  );
});

// ====== N7: PUSH NOTIFICATIONS (VAPID end-to-end — Audit #1) ======
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    // payload non-JSON — fallback text
    try {
      data = { body: event.data ? event.data.text() : "Alerta noua" };
    } catch {}
  }
  const severity = data.severity || "info";
  const vibrate =
    severity === "critical" ? [300, 100, 300, 100, 300] : [200, 100, 200];
  event.waitUntil(
    self.registration.showNotification(data.title || "Livada Mea", {
      body: data.body || "Notificare noua",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: data.tag || "livada-alert",
      renotify: true,
      requireInteraction: severity === "critical",
      vibrate,
      data: { url: data.url || "/", severity },
    }),
  );
});

// AU-8-4: browserul a reinnoit abonamentul (cheie expirata etc.) → anunta serverul: noul abonament
// se adauga, cel vechi se scoate (altfel alertele s-ar trimite la un endpoint mort).
self.addEventListener("pushsubscriptionchange", (event) => {
  const post = (body) =>
    fetch("/api/push-subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
  event.waitUntil(
    (event.newSubscription
      ? Promise.resolve(event.newSubscription)
      : event.oldSubscription && event.oldSubscription.options
        ? self.registration.pushManager.subscribe(event.oldSubscription.options)
        : Promise.resolve(null)
    )
      .then((sub) =>
        Promise.all([
          sub ? post({ subscription: sub.toJSON() }) : null,
          event.oldSubscription
            ? post({ action: "unsubscribe", subscription: event.oldSubscription.toJSON() })
            : null,
        ]),
      )
      .catch(() => {}),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data?.url || "/"));
});

// ====== Audit #5 — Periodic Background Sync (6h) ======
// Ruleaza chiar cu app inchisa (daca user a acordat permisiunea).
// Actualizeaza cache-ul de alerte astfel incat la urmatoarea deschidere
// user vede imediat date recente, iar push-urile ramase sunt afisate.
self.addEventListener("periodicsync", (event) => {
  if (event.tag !== "livada-alerts") return;
  event.waitUntil(
    fetch("/api/frost-alert")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        // Best-effort: daca exista frost/disease activ, emite local notification
        // fara a dubla cele deja trimise server-side (server face dedup 24h).
        const active = [
          data.frost,
          data.disease,
          data.hail,
          data.wind,
          data.heat,
          data.rain,
          data.drought,
        ].filter((a) => a && a.active);
        return Promise.all(
          active.slice(0, 2).map((a) =>
            self.registration.showNotification(
              "Livada Mea — " + (a.type || "alerta"),
              {
                body: a.shortMessage || a.message,
                icon: "/icon-192.png",
                badge: "/icon-192.png",
                tag: "livada-psync-" + (a.type || "x") + "-" + (a.date || ""),
                renotify: false,
              },
            ),
          ),
        );
      })
      .catch(() => {}),
  );
});

// ====== Audit #5 — Background Sync (fallback pt one-shot) ======
// Pentru retry la eventuri gen "dismiss" cand offline
self.addEventListener("sync", (event) => {
  if (event.tag === "livada-alerts-retry") {
    event.waitUntil(fetch("/api/frost-alert").catch(() => {}));
  }
});
