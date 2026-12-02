// Ce intoarce @upstash/redis pentru o valoare STOCATA in Redis (deserializare automata, implicita).
// Copie a `parseRecursive`/`parseResponse` din node_modules/@upstash/redis (pkg/util.ts, v1.38).
// Mock-urile de citire (get, smembers, lrange, mget…) folosesc asta ca sa intoarca forma REALA:
//   '{"a":1}' → { a: 1 }   ·   "5" → 5   ·   "text simplu" → "text simplu"   ·   array → fiecare element
// Mock-urile cu string-uri JSON ascundeau defecte (AU-8-1: push-ul nu ajungea la nimeni). AU-11-1.
// tests/upstash-helper.test.js verifica aceasta copie fata de biblioteca reala.
function parseRecursive(obj) {
  const parsed = Array.isArray(obj)
    ? obj.map((o) => {
        try {
          return parseRecursive(o);
        } catch {
          return o;
        }
      })
    : JSON.parse(obj);
  if (typeof parsed === "number" && parsed.toString() !== obj) {
    return obj;
  }
  return parsed;
}

export function upstash(stored) {
  try {
    return parseRecursive(stored);
  } catch {
    return stored;
  }
}
