// ============================================================
//  R24 · LES TROIS « RÉFUTÉS » DU 02.09 REJOUÉS DANS UNE VRAIE COQUILLE.
//
//  POURQUOI CE BANC EXISTE (03.09.2026, ordre de le propriétaire). Trois graves de
//  R24 ont été écartés en LISANT `public/sw.js` :
//   · « la garde `fehlgeleitet` n'a pas de jumelle en LECTURE : hors ligne,
//     un script absent reçoit index.html » — réfuté (« le mécanisme existe
//     mais ne réintroduit pas le fait du 08.08 ») ;
//   · « la promesse du premier démarrage hors ligne n'est pas tenue : KERN
//     ne contient aucun script » — réfuté sur le mot « REvisitée » ;
//   · « TWA Android : le paquet vérifié par assetlinks n'est celui d'AUCUNE
//     configuration du dépôt » — réfuté (« comparaison de catégorie
//     fausse »).
//  Un verdict rendu à la lecture ne vaut plus. On tente ici de PRODUIRE
//  chaque état par la porte réelle : le fichier `public/sw.js` LIVRÉ est
//  exécuté tel quel dans une coquille de Service Worker feinte, et les
//  événements `install` / `fetch` sont déclenchés comme le navigateur les
//  déclenche. Aucune copie de code : si `sw.js` change, ce banc suit.
//
//  Ce qui est prouvé ici ne remplace pas
//  src/__tests__/agenten-r24-die-schale-die-offline-luegt.test.js — il le
//  rejoue sur les trois cas qu'on lui avait retirés, avec un scénario
//  complet (installation → première visite EN LIGNE → tunnel).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const WURZEL = process.cwd();
const SW_QUELLE = fs.readFileSync(path.resolve(WURZEL, "public/sw.js"), "utf8");
const INDEX_HTML = fs.readFileSync(path.resolve(WURZEL, "index.html"), "utf8");
const MANIFEST = JSON.parse(fs.readFileSync(path.resolve(WURZEL, "public/manifest.webmanifest"), "utf8"));
const CAPACITOR = JSON.parse(fs.readFileSync(path.resolve(WURZEL, "capacitor.config.json"), "utf8"));
const ASSETLINKS = JSON.parse(fs.readFileSync(path.resolve(WURZEL, "public/.well-known/assetlinks.json"), "utf8"));

const HERKUNFT = "https://josan-cockpit.de";
const CACHE = "josan-cockpit-v2";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
const anfrage = (u, method = "GET") => ({ url: abs(u), method });

function antwort({ status = 200, typ = "text/html", koerper = "" } = {}) {
  const r = {
    status,
    ok: status >= 200 && status < 300,
    koerper,
    headers: { get: (k) => (String(k).toLowerCase() === "content-type" ? typ : null) },
  };
  r.clone = () => ({ ...r, clone: r.clone });
  return r;
}

/** Monte la coquille et EXÉCUTE `public/sw.js` dedans. */
function coquille(netz) {
  const lager = new Map();
  const oeffne = (nom) => {
    if (!lager.has(nom)) lager.set(nom, new Map());
    const m = lager.get(nom);
    return {
      addAll: async (urls) => {
        const geholt = [];
        for (const u of urls) {
          const r = await fetchFeint({ url: abs(u), method: "GET" });
          if (!r.ok) throw new TypeError("Request failed: " + u);
          geholt.push([abs(u), r]);
        }
        for (const [k, v] of geholt) m.set(k, v);
      },
      keys: async () => [...m.keys()].map((u) => ({ url: u })),
      delete: async (r) => m.delete(typeof r === "string" ? abs(r) : r.url),
      put: async (req, res) => { m.set(typeof req === "string" ? abs(req) : req.url, res); },
      match: async (req) => m.get(typeof req === "string" ? abs(req) : req.url),
    };
  };
  const cachesFeint = {
    open: async (nom) => oeffne(nom),
    keys: async () => [...lager.keys()],
    delete: async (nom) => lager.delete(nom),
    match: async (req) => {
      const u = typeof req === "string" ? abs(req) : req.url;
      for (const m of lager.values()) if (m.has(u)) return m.get(u);
      return undefined;
    },
  };
  const fetchFeint = async (req) => netz.aktuell(typeof req === "string" ? abs(req) : req.url);
  const hoerer = new Map();
  const selbst = {
    location: { origin: HERKUNFT },
    addEventListener: (n, f) => { hoerer.set(n, f); },
    skipWaiting: () => {},
    clients: { claim: async () => {}, matchAll: async () => [], openWindow: async () => ({}) },
    registration: { showNotification: async () => {} },
  };
  new Function("self", "caches", "fetch", "console", SW_QUELLE)(
    selbst, cachesFeint, fetchFeint, { warn: () => {}, log: () => {} });

  const warte = [];
  const feuere = async (nom, ereignis = {}) => {
    const f = hoerer.get(nom);
    if (!f) throw new Error("aucun handler `" + nom + "` dans public/sw.js");
    let antwortP;
    const e = { ...ereignis, waitUntil: (p) => warte.push(p), respondWith: (p) => { antwortP = p; } };
    f(e);
    await Promise.all(warte.splice(0).map((p) => Promise.resolve(p).catch(() => {})));
    return antwortP;
  };
  return { feuere, inhalt: (nom) => [...(lager.get(nom) || new Map()).keys()] };
}

/** Ce que le SERVEUR sert quand tout va bien, et ce qu'il ne sert plus hors ligne. */
function reseau(fichiers) {
  const netz = {
    hors: false,
    aktuell: async (url) => {
      if (netz.hors) throw new TypeError("Failed to fetch");
      const p = new URL(url).pathname;
      if (p in fichiers) return antwort(fichiers[p]);
      return antwort({ status: 404, typ: "text/plain", koerper: "not found" });
    },
  };
  return netz;
}

// Les scripts que la PAGE demande — lus dans l'index livré, jamais devinés.
const SKRIPTE = [...INDEX_HTML.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
const STYLES = [...INDEX_HTML.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map((m) => m[1]);

const SERVEUR = {
  "/": { typ: "text/html", koerper: INDEX_HTML },
  "/index.html": { typ: "text/html", koerper: INDEX_HTML },
  "/manifest.webmanifest": { typ: "application/manifest+json", koerper: "{}" },
  "/logo.png": { typ: "image/png" }, "/icon-192.png": { typ: "image/png" },
  "/icon-512.png": { typ: "image/png" }, "/favicon.svg": { typ: "image/svg+xml" },
  "/favicon.png": { typ: "image/png" }, "/icon-180.png": { typ: "image/png" },
  "/.well-known/assetlinks.json": { typ: "application/json", koerper: JSON.stringify(ASSETLINKS) },
};
for (const s of SKRIPTE) SERVEUR[s] = { typ: "text/javascript", koerper: "export default 1;" };
for (const s of STYLES) SERVEUR[s] = { typ: "text/css", koerper: "body{}" };

// ============================================================
//  CAS 1 — « la garde `fehlgeleitet` n'a pas de jumelle en LECTURE ».
//  On produit exactement l'état dénoncé : coquille installée, tunnel, un
//  script haché qui n'est PAS en cache (déploiement de la nuit).
// ============================================================
describe("R24 · hors ligne, ce que reçoit une URL de FICHIER absente du cache", () => {
  it("① SAIN — un script absent reçoit un 504 honnête, JAMAIS index.html", async () => {
    const netz = reseau(SERVEUR);
    const sw = coquille(netz);
    await sw.feuere("install");
    netz.hors = true;   // le tunnel
    const r = await sw.feuere("fetch", { request: anfrage("/assets/index-D5j_lkT-.js") });
    expect(r.status, "un module JS ne doit pas recevoir une page").toBe(504);
    expect(r.headers.get("content-type")).toBe("text/plain");
    expect(String(r.koerper || "")).not.toContain("<html");
  });

  it("② SAIN — une IMAGE absente ne devient pas une page HTML (la balise montre son cadre)", async () => {
    const netz = reseau(SERVEUR);
    const sw = coquille(netz);
    await sw.feuere("install");
    netz.hors = true;
    for (const u of ["/uploads/baustelle-42.jpg", "/assets/style-8f1a.css", "/.well-known/assetlinks.json"]) {
      const r = await sw.feuere("fetch", { request: anfrage(u) });
      expect(r.status, u).toBe(504);
    }
  });

  it("③ SAIN — une PAGE, elle, reçoit bien la coquille : le repli SPA fait encore son travail", async () => {
    const netz = reseau(SERVEUR);
    const sw = coquille(netz);
    await sw.feuere("install");
    netz.hors = true;
    for (const u of ["/planung/kw33", "/diagnose", "/irgendwo.html"]) {
      const r = await sw.feuere("fetch", { request: anfrage(u) });
      expect(String(r && r.koerper), u).toContain("<html");
    }
  });
});

// ============================================================
//  CAS 2 — « la promesse du premier démarrage hors ligne n'est pas tenue :
//  KERN ne contient aucun script ». Rejoué sur la VIE réelle : on
//  n'installe pas un Service Worker sans charger la page qui l'installe.
// ============================================================
describe("R24 · le premier démarrage hors ligne, joué comme il arrive", () => {
  /** La première visite EN LIGNE : la page, puis ce que la page demande. */
  async function premiereVisiteEnLigne(sw) {
    await sw.feuere("install");
    for (const u of ["/", ...SKRIPTE, ...STYLES, "/favicon.png", "/icon-180.png"]) {
      await sw.feuere("fetch", { request: anfrage(u) });
    }
  }

  it("④ SAIN — après UNE visite en ligne, l'app démarre entière dans le tunnel", async () => {
    const netz = reseau(SERVEUR);
    const sw = coquille(netz);
    await premiereVisiteEnLigne(sw);
    netz.hors = true;
    const page = await sw.feuere("fetch", { request: anfrage("/") });
    expect(String(page.koerper), "la coquille est là").toContain("<html");
    expect(SKRIPTE.length, "index.html cite au moins un module").toBeGreaterThan(0);
    for (const s of [...SKRIPTE, ...STYLES]) {
      const r = await sw.feuere("fetch", { request: anfrage(s) });
      expect(r.status, "hors ligne, " + s + " doit venir du cache").toBe(200);
      expect(r.headers.get("content-type"), s).not.toMatch(/text\/html/);
    }
  });

  it("⑤ SAIN — l'installation seule ne précache AUCUN fichier haché : c'est la règle, pas un oubli", async () => {
    // Un fichier haché change de NOM à chaque build ; un `sw.js` ne peut pas
    // le nommer d'avance. Ce que KERN porte, c'est la coquille — et elle
    // entre EN ENTIER, un fichier par un fichier (garde du 02.09).
    const netz = reseau(SERVEUR);
    const sw = coquille(netz);
    await sw.feuere("install");
    const dedans = sw.inhalt(CACHE).map((u) => new URL(u).pathname);
    expect(dedans).toContain("/index.html");
    expect(dedans).toContain("/manifest.webmanifest");
    expect(dedans).toContain("/favicon.png");
    expect(dedans).toContain("/icon-180.png");
    expect(dedans.filter((p) => /\/assets\//.test(p)), "aucun fichier de build").toEqual([]);
  });

  it("⑥ SAIN — un fichier de la coquille refusé par le CDN n'annule plus les autres", async () => {
    const partiel = { ...SERVEUR, "/favicon.svg": { status: 403, typ: "text/html" } };
    const sw = coquille(reseau(partiel));
    await sw.feuere("install");
    const dedans = sw.inhalt(CACHE).map((u) => new URL(u).pathname);
    expect(dedans, "le 403 ne doit pas vider la coquille").toContain("/index.html");
    expect(dedans).not.toContain("/favicon.svg");
  });
});

// ============================================================
//  CAS 3 — « TWA Android : le paquet vérifié par assetlinks n'est celui
//  d'AUCUNE configuration du dépôt ».
//
//  CE QUI SE JOUE ICI ET CE QUI NE PEUT PAS SE JOUER. La vérification
//  réelle est faite par Android, qui télécharge
//  https://<domaine>/.well-known/assetlinks.json et compare l'empreinte du
//  paquet installé. Cette moitié-là demande un téléphone et le réseau. Ce
//  qui SE joue ici : le fichier servi (il traverse le Service Worker comme
//  n'importe quelle requête même-origine), sa forme, et l'accord entre ce
//  que le domaine DÉLÈGUE et ce que la maison DÉCLARE.
// ============================================================
describe("R24 · TWA — ce que le domaine délègue et ce que la maison déclare", () => {
  it("⑦ SAIN — le paquet vérifié est déclaré par la maison (manifest.related_applications)", () => {
    const paquet = ASSETLINKS[0].target.package_name;
    const declares = [CAPACITOR.appId, ...(MANIFEST.related_applications || []).map((a) => a.id)];
    expect(declares, "le paquet délégué doit exister quelque part dans le dépôt").toContain(paquet);
    expect(ASSETLINKS[0].target.namespace).toBe("android_app");
    expect(ASSETLINKS[0].target.sha256_cert_fingerprints[0]).toMatch(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  });

  it("⑧ SAIN — le fichier .well-known passe le Service Worker intact, et n'est jamais remplacé par une page", async () => {
    const netz = reseau(SERVEUR);
    const sw = coquille(netz);
    await sw.feuere("install");
    const r = await sw.feuere("fetch", { request: anfrage("/.well-known/assetlinks.json") });
    expect(r.status).toBe(200);
    expect(JSON.parse(String(r.koerper))[0].target.package_name).toBe(ASSETLINKS[0].target.package_name);
    // Et si le domaine ne répond pas, Android reçoit un échec, jamais du HTML
    // qu'il prendrait pour un fichier de délégation illisible.
    netz.hors = true;
    const sw2 = coquille(netz);
    const r2 = await sw2.feuere("fetch", { request: anfrage("/.well-known/assetlinks.json") });
    expect(r2.status).toBe(504);
  });

  it("⑨ SAIN — le manifeste ne détourne pas l'installation web vers le magasin", () => {
    expect(MANIFEST.related_applications.map((a) => a.platform)).toContain("play");
    expect(MANIFEST.prefer_related_applications).toBe(false);
    // Et le bundle iOS de capacitor n'est PAS un paquet Android : les deux
    // identifiants cohabitent sans se contredire.
    expect(CAPACITOR.appId).not.toBe(ASSETLINKS[0].target.package_name);
    expect(Object.keys(CAPACITOR).includes("android")).toBe(false);
  });
});
