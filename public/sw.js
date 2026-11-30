/**
 * Retired service worker. Keep this file.
 *
 * Earlier versions of the site registered a cache-first worker at this URL, so
 * returning visitors kept getting the cached old site. Browsers re-fetch this
 * script to check for updates; when they find this version, it takes over,
 * clears every cache, unregisters itself and reloads open tabs from the
 * network. Deleting the file would leave those visitors on the old worker.
 */

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const windows = await self.clients.matchAll({ type: "window" });
      await Promise.allSettled(
        windows.map((client) => client.navigate(client.url))
      );
    })()
  );
});
