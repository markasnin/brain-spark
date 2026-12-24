const RELEASE = '156';
const CACHE_PREFIX = 'brainspark-v';
const CACHE = CACHE_PREFIX + RELEASE;
const OFFLINE_PAGE = './index.html';
const ASSETS = [
  'manifest.json',
  'favicon.svg',
  'favicon.ico',
  'apple-touch-icon.png',
  'style.css',
  'special-users.js',
  'i18n.js',
  'translations.js',
  'Flags/il.svg',
  'Flags/us.svg',
  'Flags/sa.svg',
  'Flags/ru.svg',
  'Flags/fr.svg',
  'Flags/ua.svg',
  'config.js',
  'question-visuals.js',
  'curriculum.js',
  'question-variants.js',
  'worksheet-extensions.js',
  'worksheet-skills.js',
  'practice-skills.js',
  'math-desk.css',
  'labs-early.js',
  'labs-upper.js',
  'labs-middle.js',
  'practice-labs.js',
  'math-desk.js', 'answer-play.js', 'answer-play.css',
  'questions.js',
  'daily-streak.js', 'game.js',
  'lessons.js',
  'ui.js',
  'tour.js',
  'firebase.js',
  'activity-tracker.js', 'activity-report.js', 'activity.css',
  'feedback.js',
  'family.js',
  'qrcode.js',
  'jsQR.js',
  'profile-fields.js',
  'minigame-fishing.js',
  'minigame-dungeon.js',
  'minigame-rocket.js',
  'minigame-chef.js',
  'minigame-builder.js',
  'minigames.js',
  'mushroom-art.js', 'mushroom.js', 'mushroom.css',
  'arcade-art.js', 'arcade-rounds.js', 'arcade.js', 'arcade.css',
  'shop.js', 'shop-art.js', 'shop.css',
  'minigame-puzzles.js',
  'geometry.js',
  'grade1.js',
  'grade2.js',
  'grade3.js',
  'grade4.js',
  'grade5.js',
  'grade6.js',
  'grade7.js',
].map(name => './' + name + '?v=' + RELEASE);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const requests = [OFFLINE_PAGE, ...ASSETS].map(path =>
      new Request(new URL(path, self.registration.scope), {cache:'reload'}));
    await cache.addAll(requests);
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
  if (!ASSETS.some(path => new URL(path, self.registration.scope).href === request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(request) || fetch(request);
  })());
});
