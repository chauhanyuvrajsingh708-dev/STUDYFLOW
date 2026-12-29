const CACHE_NAME = "studyflow-v25";

const APP_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./formatter.js",
  "./xp.js",
  "./script.js",
  "./weightage.js",
  "./tools.js",
  "./sharecard.js",
  "./retention.js",
  "./notes.js",
  "./mocks.js",
  "./customcards.js",
  "./revisionsheets.js",
  "./flashcards-expansion.js",
  "./flashcards-clarity.js",
  "./flashcards-deep.js",
  "./flashcards.js",
  "./flashcards-physics.js",
  "./flashcards-chemistry.js",
  "./flashcards-maths.js",
  "./flashcards-english.js",
  "./flashcards-biology.js",
  "./plannerbot.js",
  "./videocall.js",
  "./features.js",
  "./friends.js",
  "./social.js",
  "./room.js",
  "./notify.js",
  "./guide.js",
  "./reviews.js",
  "./ai.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) =>
            cache.put(event.request, clone)
          );
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener("push", (event) => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      title: "StudyFlow",
      body: event.data?.text() || "You have a new notification."
    };
  }

  event.waitUntil(
    self.registration.showNotification(data.title || "StudyFlow", {
      body: data.body || "You have a new update.",
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      data: { url: data.url || "./" }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil((async () => {
    const target = new URL(
      event.notification.data?.url || "./",
      self.location.origin
    );

    if (target.origin !== self.location.origin) return;

    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    });

    for (const client of windows) {
      if (new URL(client.url).origin === self.location.origin) {
        await client.navigate(target.href);
        return client.focus();
      }
    }

    return self.clients.openWindow(target.href);
  })());
});
