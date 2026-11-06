// ============================================================
//  notif-bout-en-bout · P7 — LA VERSIONSWACHE DEMANDE LA PAGE DU SERVEUR.
//  `src/lib/versionsWache.js` lit « /index.html?frisch=<t> » (no-store) pour
//  savoir si un nouveau build existe. Le garde du worker qui devait laisser
//  passer ce `?frisch` au réseau était tombé DANS le commentaire de la ligne
//  d'origine (sw.js) : la requête passait par le chemin des pages, et après
//  1,5 s de réseau lent la COPIE en cache répondait — l'app (et son code de
//  notification) restait à l'ancien build. Banc sur le VRAI public/sw.js.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const SW = fs.readFileSync("public/sw.js", "utf8");
const HERKUNFT = "https://josan-cockpit.de";

function hoererVon() {
  const hoerer = new Map();
  const selbst = { location: { origin: HERKUNFT }, addEventListener: (n, f) => hoerer.set(n, f), skipWaiting: () => {},
    clients: { claim: async () => {}, matchAll: async () => [] }, registration: { showNotification: async () => {} } };
  const cache = { put: async () => {}, keys: async () => [], delete: async () => true, match: async () => undefined };
  const caches = { open: async () => cache, keys: async () => [], delete: async () => true, match: async () => undefined };
  new Function("self", "caches", "fetch", SW)(selbst, caches, () => new Promise(() => {}));
  return hoerer;
}
function beantwortet(url) {
  let n = 0;
  hoererVon().get("fetch")({ request: { url: HERKUNFT + url, method: "GET", headers: { get: () => null } },
    waitUntil: () => {}, respondWith: () => { n++; } });
  return n > 0;
}

describe("P7 · ?frisch passe au réseau, sans le worker", () => {
  it("/index.html?frisch=… n'est PAS servi par le worker", () => {
    expect(beantwortet("/index.html?frisch=1730900000000")).toBe(false);
  });
  it("/?frisch=… non plus", () => {
    expect(beantwortet("/?frisch=1")).toBe(false);
  });
  it("une page ordinaire reste servie par le worker (réseau d'abord, copie en secours)", () => {
    expect(beantwortet("/")).toBe(true);
  });
  it("le garde est du CODE, pas un commentaire", () => {
    const ligne = SW.split("\n").find((l) => l.includes('searchParams.has("frisch")'));
    const i = ligne.indexOf('if (url.searchParams.has("frisch"))');
    const kommentar = ligne.indexOf("//");
    expect(i).toBeGreaterThanOrEqual(0);
    expect(kommentar === -1 || kommentar > i).toBe(true);
  });
});
