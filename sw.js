const RELEASE = '168';
const CACHE_PREFIX = 'brainspark-v';
const CACHE = CACHE_PREFIX + RELEASE;
const OFFLINE_PAGE = './index.html';
// Reuse the browser's HTTP cache after the initial page has loaded. Optional
// packs, grades and QR libraries enter the offline cache on first use.
const core = [
  'manifest.json','favicon.svg','favicon.ico','style.css','arcade.css','activity.css',
  'app-assets.js','special-users.js','i18n.js','config.js','question-visuals.js',
  'curriculum.js','worksheet-skills.js','daily-streak.js','game.js','tour.js','ui.js',
  'activity-tracker.js','activity-report.js','profile-fields.js','shop.js','mushroom.js',
  'arcade.js','feedback.js','firebase.js','family.js','device-logins.js',
  'Flags/il.svg','Flags/us.svg','Flags/sa.svg','Flags/ru.svg','Flags/fr.svg','Flags/ua.svg'
];
const optional = [
  'apple-touch-icon.png','translations.js','question-variants.js','worksheet-extensions.js',
  'practice-skills.js','labs-early.js','labs-upper.js','labs-middle.js','practice-labs.js',
  'math-desk.js','answer-play.js','math-desk.css','answer-play.css','questions.js','lessons.js',
  'geometry.js','qrcode.js','jsQR.js','minigame-fishing.js','minigame-dungeon.js',
  'minigame-rocket.js','minigame-chef.js','minigame-builder.js','minigame-puzzles.js',
  'minigames.js','mushroom-art.js','mushroom.css','arcade-art.js','arcade-rounds.js',
  'shop-art.js','shop.css','grade1.js','grade2.js','grade3.js','grade4.js','grade5.js',
  'grade6.js','grade7.js'
];
const asset = name => new URL(name+'?v='+RELEASE,self.registration.scope).href;
const allowed = new Set([...core,...optional].map(asset));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const shell = new Request(new URL(OFFLINE_PAGE,self.registration.scope),{cache:'no-cache'});
    await cache.addAll([shell,...core.map(asset)]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request, {cache:'no-cache'}).catch(async () => {
      const cache = await caches.open(CACHE);
      return await cache.match(OFFLINE_PAGE) || Response.error();
    }));
    return;
  }
  if (!allowed.has(request.url)) return;
  const response = caches.open(CACHE).then(async cache => {
    const saved = await cache.match(request);
    if (saved) return {response:saved};
    const fresh = await fetch(request);
    // Cache only these release-specific local assets, never user data.
    const write = fresh.ok && !fresh.redirected ? cache.put(request,fresh.clone()) : null;
    return {response:fresh,write};
  });
  event.respondWith(response.then(result=>result.response));
  event.waitUntil(response.then(result=>result.write).catch(()=>{}));
});
