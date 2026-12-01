/**
 * In-memory request cache + in-flight promise deduplication.
 * Mencegah request API duplikat yang berlebihan saat berpindah halaman.
 */

const cacheStore = new Map();
const inFlightStore = new Map();

export async function cachedFetch(key, fetcher, ttlMs = 30000) {
  const now = Date.now();
  const cached = cacheStore.get(key);

  if (cached && now - cached.timestamp < ttlMs) {
    return cached.data;
  }

  if (inFlightStore.has(key)) {
    return inFlightStore.get(key);
  }

  const promise = Promise.resolve()
    .then(() => fetcher())
    .then((data) => {
      cacheStore.set(key, { data, timestamp: Date.now() });
      inFlightStore.delete(key);
      return data;
    })
    .catch((err) => {
      inFlightStore.delete(key);
      throw err;
    });

  inFlightStore.set(key, promise);
  return promise;
}

export function invalidateCache(prefix = '') {
  if (!prefix) {
    cacheStore.clear();
    return;
  }
  for (const key of cacheStore.keys()) {
    if (key.startsWith(prefix)) {
      cacheStore.delete(key);
    }
  }
}

