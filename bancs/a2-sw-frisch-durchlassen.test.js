// AUDIT-NOTIFICATIONS · A2 — public/sw.js:325 : le laissez-passer `?frisch=`
// de la Versionswache est ÉCRIT DANS LE COMMENTAIRE de la ligne précédente
// (« // laisse passer Supabase & co. if (url.searchParams.has("frisch")) return; »).
// Le worker répond donc à `/index.html?frisch=…` par sa course réseau/cache de
// 1,5 s (NETZ_FRIST_MS) et range chaque réponse sous une clé neuve.
// ROUGE attendu sur a1f95e4a4.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

function ladeWorker() {
  const L = {};
  const self = {
    addEventListener: (t, f) => { L[t] = f; }, location: { origin: "https://josan-cockpit.de" },
    clients: { matchAll: async () => [], claim: async () => {} }, registration: {}, skipWaiting: () => {},
  };
  const caches = { open: async () => ({ put: async () => {}, keys: async () => [], match: async () => undefined }), match: async () => undefined, keys: async () => [] };
  const ctx = { self, caches, fetch: () => new Promise(() => {}), URL, Response, Request, setTimeout, clearTimeout, console, Promise };
  vm.runInNewContext(fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8"), ctx);
  return L;
}

describe("A2 · la Versionswache passe à côté du worker", () => {
  it("GET /index.html?frisch=… n'est PAS intercepté (respondWith jamais appelé)", () => {
    const L = ladeWorker();
    let intercepte = false;
    const req = { method: "GET", url: "https://josan-cockpit.de/index.html?frisch=1793998317031", headers: { get: () => null } };
    L.fetch({ request: req, respondWith: () => { intercepte = true; }, waitUntil: () => {} });
    expect(intercepte).toBe(false);
  });
});
