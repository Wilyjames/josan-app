// ============================================================
//  AUDIT2 SERVEUR · SW-1 (10.11.2026) — LA BORNE DU CACHE RETIRAIT LES
//  FICHIERS DONT LE BUILD COURANT A BESOIN.
//
//  Le ménage (`zuVielAssets`) retire les plus ANCIENNES entrées. Or l'ordre
//  d'insertion ne dit pas « plus servi » : `vendor-start` et `stil` gardent
//  leur nom d'un build à l'autre (k4-chunk-plan ③) — ce sont donc les toutes
//  premières entrées du cache, jamais réécrites (cache d'abord). Le build
//  porte 140 fichiers pour une borne de 140 : au premier chunk neuf après un
//  déploiement, c'est `vendor-start` qui partait. En ligne : un aller-retour
//  de plus. Hors ligne (le MA au sous-sol) : 504 sur le premier module,
//  écran mort.
//
//  Le banc exécute le VRAI `public/sw.js` dans une coquille feinte.
//
//  TRAIN 28 (10.11.2026, coordination) : deux lots ont fermé la même faute dans
//  `zuVielAssets`. Le train garde UN côté — audit2 perf P3 (`BUILD_ASSETS` : la
//  liste des fichiers du build courant, écrite au build ; la borne reste une
//  borne) — et ce banc est réécrit sur lui, aussi strict : mêmes scénarios,
//  même coquille. Seule différence déclarée : quand TOUT est épargné, la borne
//  tient (les plus anciens du build partent) au lieu d'un cache sans borne.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SW = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");
const HERKUNFT = "https://josan-cockpit.de";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
const CACHE = "josan-cockpit-v2";
const MAX = Number(/const MAX_ASSETS = (\d+);/.exec(SW)[1]);
const MARKE = "[] /*__BUILD_ASSETS__*/";

function antwort(typ = "text/javascript") {
  const r = { status: 200, ok: true, headers: { get: (k) => (String(k).toLowerCase() === "content-type" ? typ : null) } };
  r.clone = () => ({ ...r, clone: r.clone });
  return r;
}

function coquille({ quelle = SW } = {}) {
  const lager = new Map();
  let offline = false;
  const oeffne = (nom) => {
    if (!lager.has(nom)) lager.set(nom, new Map());
    const m = lager.get(nom);
    const u = (req) => (typeof req === "string" ? abs(req) : req.url);
    return {
      keys: async () => [...m.keys()].map((url) => ({ url })),
      delete: async (r) => m.delete(u(r)),
      // le vrai Cache.put retire l'entrée existante puis ajoute : l'entrée passe en fin
      put: async (req, res) => { m.delete(u(req)); m.set(u(req), res); },
      match: async (req) => m.get(u(req)),
    };
  };
  const cachesFeint = {
    open: async (nom) => oeffne(nom),
    keys: async () => [...lager.keys()],
    delete: async (nom) => lager.delete(nom),
    match: async (req) => {
      const url = typeof req === "string" ? abs(req) : req.url;
      for (const m of lager.values()) if (m.has(url)) return m.get(url);
      return undefined;
    },
  };
  const fetchFeint = async (req) => {
    if (offline) throw new TypeError("Failed to fetch");
    const url = typeof req === "string" ? abs(req) : req.url;
    return antwort(/\.js$/.test(new URL(url).pathname) ? "text/javascript" : "text/html");
  };
  const hoerer = new Map();
  const selbst = {
    location: { origin: HERKUNFT },
    navigator: { onLine: false },   // le vorrat ne part pas : ce banc ne mesure que la borne
    addEventListener: (n, f) => hoerer.set(n, f),
    skipWaiting: () => {},
    clients: { claim: async () => {}, matchAll: async () => [], openWindow: async () => ({}) },
    registration: { active: null, showNotification: async () => {} },
  };
  new Function("self", "caches", "fetch", quelle)(selbst, cachesFeint, fetchFeint);
  const feuere = async (nom, ereignis = {}) => {
    const warte = []; let antwortP;
    hoerer.get(nom)({ ...ereignis, waitUntil: (p) => warte.push(p), respondWith: (p) => { antwortP = p; } });
    const r = antwortP ? await Promise.resolve(antwortP).catch((x) => x) : undefined;
    await Promise.all(warte.map((p) => Promise.resolve(p).catch(() => {})));
    await new Promise((f) => setTimeout(f, 0));   // les `put` et le ménage partis sans attente
    return r;
  };
  return {
    feuere,
    hole: (u) => feuere("fetch", { request: { url: abs(u), method: "GET" } }),
    setze: (u) => { if (!lager.has(CACHE)) lager.set(CACHE, new Map()); lager.get(CACHE).set(abs(u), antwort()); },
    urls: () => [...(lager.get(CACHE) || new Map()).keys()],
    offline: (an) => { offline = an; },
  };
}

function ladeZuVielAssets() {
  const m = SW.match(/function zuVielAssets\([\s\S]*?\n\}/);
  return new Function(`${m[0]}; return zuVielAssets;`)();
}
const pfad = (n) => `/assets/chunk-${n}.js`;
const asset = (n) => abs(pfad(n));

describe("audit2 serveur SW-1 — zuVielAssets épargne ce qui sert encore", () => {
  const zuVielAssets = ladeZuVielAssets();

  it("sans liste d'épargne : les plus anciens, comme avant", () => {
    expect(zuVielAssets([asset(1), asset(2), asset(3), asset(4)], 2)).toEqual([asset(1), asset(2)]);
    expect(zuVielAssets([asset(1), asset(2)], 2, [pfad(1)])).toEqual([]);
  });

  it("une entrée épargnée ne part pas, même la plus ancienne ; le suivant part à sa place", () => {
    const weg = zuVielAssets([asset(1), asset(2), asset(3), asset(4)], 2, [pfad(1)]);
    expect(weg).toEqual([asset(2), asset(3)]);
  });

  it("tout est épargné : la borne reste une borne — les plus anciens du build partent, jamais plus qu'il ne faut", () => {
    const alle = [asset(1), asset(2), asset(3)];
    expect(zuVielAssets(alle, 1, [pfad(1), pfad(2), pfad(3)])).toEqual([asset(1), asset(2)]);
    expect(zuVielAssets([asset(1), asset(2), asset(3)], 1, [pfad(1), pfad(2)]), "d'abord l'étranger au build, puis seulement le plus ancien du build").toEqual([asset(3), asset(1)]);
  });
});

describe("audit2 serveur SW-1 — après un déploiement, le chunk stable reste hors ligne", () => {
  it("vendor-start (plus ancienne entrée, fichier du build courant) survit au ménage et s'ouvre hors ligne", async () => {
    expect(SW, "marqueur des fichiers du build").toContain(MARKE);
    const sw = coquille({ quelle: SW.replace(MARKE, JSON.stringify(["/assets/vendor-start-STABIL.js"])) });
    // le cache d'avant le déploiement : MAX fichiers, vendor-start en tête (le premier jamais chargé)
    sw.setze("/assets/vendor-start-STABIL.js");
    for (let i = 1; i < MAX; i++) sw.setze(`/assets/alt-${i}.js`);
    // le démarrage après le déploiement : le chunk stable vient du cache …
    expect((await sw.hole("/assets/vendor-start-STABIL.js")).status).toBe(200);
    // … et le build neuf apporte ses chunks (le ménage mord au 25e)
    for (let i = 0; i < 30; i++) await sw.hole(`/assets/neu-${i}.js`);
    const urls = sw.urls();
    expect(urls, "le chunk dont chaque démarrage a besoin est encore là").toContain(abs("/assets/vendor-start-STABIL.js"));
    expect(urls, "le ménage a bien eu lieu : un vieux fichier jamais servi est parti").not.toContain(abs("/assets/alt-1.js"));
    expect(urls.filter((u) => u.includes("/assets/")).length, "la borne reste amortie (MAX + 24)").toBeLessThanOrEqual(MAX + 24);
    // au sous-sol : plus de réseau, le premier module doit venir du cache
    sw.offline(true);
    const r = await sw.hole("/assets/vendor-start-STABIL.js");
    expect(r && r.status, "pas de 504 sur le premier module").toBe(200);
  });

  it("un fichier du build courant (p. ex. le vorrat du MA) est épargné même sans avoir été servi", async () => {
    expect(SW, "marqueur des fichiers du build").toContain(MARKE);
    const sw = coquille({ quelle: SW.replace(MARKE, JSON.stringify(["/assets/ma-schirm-A.js"])) });
    sw.setze("/assets/ma-schirm-A.js");
    for (let i = 1; i < MAX; i++) sw.setze(`/assets/alt-${i}.js`);
    for (let i = 0; i < 30; i++) await sw.hole(`/assets/neu-${i}.js`);
    expect(sw.urls()).toContain(abs("/assets/ma-schirm-A.js"));
    expect(sw.urls()).not.toContain(abs("/assets/alt-1.js"));
  });
});
