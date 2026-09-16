// Simple In-Memory Cache (lives inside Railway RAM)
// Attached to `globalThis` so it survives Next.js hot-module reloads in dev.
// (Same pattern used for persisting the Mongoose connection in development.)
// In production modules are loaded once — no difference there.

const TTL = 1000 * 60 * 60 * 6; // 6 hours

if (!globalThis.__appCache) {
  globalThis.__appCache = new Map();
}

const cacheMap = globalThis.__appCache;

export function setCache(key, value) {
  cacheMap.set(key, {
    value,
    expiry: Date.now() + TTL,
  });
}

export function getCache(key) {
  const entry = cacheMap.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiry) {
    cacheMap.delete(key);
    return null;
  }

  return entry.value;
}

export function deleteCache(key) {
  cacheMap.delete(key);
}

export function clearAllCache() {
  cacheMap.clear();
}