// In-memory cache with TTL (2 hours) and max size (500 entries)
const cache = new Map();
const MAX_ENTRIES = 500;
const TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

function normalizeKey(address) {
  return address.toLowerCase().trim().replace(/\s+/g, ' ');
}

function evictExpired() {
  const now = Date.now();
  for (const [key, value] of cache) {
    if (now - value.timestamp > TTL_MS) cache.delete(key);
  }
}

function evictOldestIfFull() {
  if (cache.size >= MAX_ENTRIES) {
    // Delete the oldest entry
    const oldest = [...cache.entries()].sort((a, b) => a[1].timestamp - b[1].timestamp)[0];
    if (oldest) cache.delete(oldest[0]);
  }
}

function get(address) {
  evictExpired();
  const entry = cache.get(normalizeKey(address));
  if (!entry) return null;
  if (Date.now() - entry.timestamp > TTL_MS) {
    cache.delete(normalizeKey(address));
    return null;
  }
  return entry;
}

function getEntryByAddress(address) {
  return get(address);
}

function setWithId(address, report, id) {
  evictExpired();
  evictOldestIfFull();
  cache.set(normalizeKey(address), { report, id, timestamp: Date.now() });
}

function getById(id) {
  evictExpired();
  for (const [, value] of cache) {
    if (value.id === id) return value.report;
  }
  return null;
}

module.exports = { getEntryByAddress, setWithId, getById };
