// The game moved to ../faro-isola-pernacchia/: this worker replaces the old offline copy, removes itself and reloads the open pages.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.registration.unregister().then(() => self.clients.matchAll({ type: 'window' })).then((cs) => cs.forEach((c) => c.navigate('../faro-isola-pernacchia/')))));
