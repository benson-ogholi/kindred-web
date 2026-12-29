// Shows Kokohor's notifications in browsers and home-screen installs.
// Sent by the server (services/kokohor/webPush.js); nothing is cached here.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const windows = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data.json();
  } catch {}
  const data = message.data || {};
  const cancelled = data.type === "call_cancelled";
  const call = data.type === "incoming_call" || data.type === "group_call_incoming";
  const tag = data.roomId && (call || cancelled) ? "call-" + data.roomId : data.messageUuid || undefined;

  event.waitUntil(
    (async () => {
      // Someone looking at the app already sees messages and calls arrive.
      // Safari withdraws permission when a push shows nothing, so only Chrome,
      // Edge and Firefox may skip it.
      if (/Chrome|Firefox/.test(self.navigator.userAgent)) {
        if ((await windows()).some((w) => w.focused)) return;
        if (cancelled && !(await self.registration.getNotifications({ tag })).length) return;
      }
      await self.registration.showNotification(message.title || "Kokohor", {
        body: message.body || "",
        icon: "/app/icon-192.png",
        tag,
        renotify: call && !!tag,
        requireInteraction: call,
        vibrate: call ? [500, 200, 500, 200, 500] : undefined,
        data,
      });
    })()
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      // Left where the app picks it up (src/services/webPush.ts), so message
      // details never travel in a web address.
      const cache = await caches.open("kokohor-opened");
      await cache.put(
        "/app/opened-notification",
        new Response(JSON.stringify({ at: Date.now(), data: event.notification.data }))
      );
      const open = (await windows())[0];
      if (open) {
        await open.focus().catch(() => {});
        open.postMessage("notification-opened");
      } else {
        await self.clients.openWindow("/app/index.html");
      }
    })()
  );
});
