// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « La promesse du premier demarrage hors
//  ligne n'est pas tenue : KERN ne contient aucun script » (R24 ⑧, cluster PWA).
//
//  POURQUOI CE BANC EXISTE. Le 02-03.09 ce cas a ete ecarte en LISANT le code :
//  « la promesse est REvisitee, pas visitee », « le Service Worker n'est jamais
//  enregistre depuis index.html », « figer une URL hachee dans KERN serait une
//  faute active car addAll est tout-ou-rien ». Trois raisons, aucune mesure.
//  le propriétaire n'accepte plus un verdict rendu a la lecture : on ne relit donc
//  rien, on JOUE les deux demarrages hors ligne qui existent vraiment, avec le
//  fichier `public/sw.js` LIVRE, execute tel quel dans une coquille feinte.
//
//  LES DEUX DEMARRAGES, ET CE QUI LES SEPARE :
//   Ⓐ le demarrage FROID — le worker s'est installe, la page n'a jamais ete
//     chargee EN LIGNE (aucune requete n'est passee par le handler `fetch`).
//     Hors ligne, la coquille sort du cache, le module de l'app n'y est pas.
//   Ⓑ le demarrage PROMIS — une seule visite en ligne, puis le reseau tombe.
//     Le module et la feuille de style doivent sortir du cache eux aussi.
//
//  CE QUI EST MESURE, jamais suppose : le contenu reel du cache apres chaque
//  geste, et la reponse reellement rendue par le handler `fetch` hors ligne.
//
//  CE QUE LE REJEU A TROUVE ET QUI N'ETAIT PAS DANS LA REFUTATION : la
//  troisieme raison (« addAll est tout-ou-rien ») ne decrit PLUS le fichier
//  livre — `kernVorladen` pose les fichiers UN PAR UN depuis le 02.09. La
//  conclusion tient quand meme, mais pour une autre raison, et le banc la
//  nomme (test Ⓒ) plutot que de la laisser dormir dans un motif perime.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const WURZEL = process.cwd();
const SW_QUELLE = fs.readFileSync(path.resolve(WURZEL, "public/sw.js"), "utf8");
const MAIN_JSX = fs.readFileSync(path.resolve(WURZEL, "src/main.jsx"), "utf8");

const HERKUNFT = "https://josan-cockpit.de";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
const CACHE = "josan-cockpit-v2";

/** Reponse feinte — juste ce que `sw.js` lui demande : ok, status, headers, clone. */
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

/** Monte la coquille et EXECUTE `public/sw.js` dedans. `netz` peut lever. */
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
  const fetchFeint = async (req) => netz(typeof req === "string" ? abs(req) : req.url);
  const hoerer = new Map();
  const selbst = {
    location: { origin: HERKUNFT },
    addEventListener: (n, f) => { hoerer.set(n, f); },
    skipWaiting: () => {},
    clients: { claim: async () => {}, matchAll: async () => [], openWindow: async () => ({}) },
    registration: { showNotification: async () => {} },
  };
  new Function("self", "caches", "fetch", SW_QUELLE)(selbst, cachesFeint, fetchFeint);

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
  return {
    feuere,
    urls: () => [...(lager.get(CACHE) || new Map()).keys()],
    quelle: (nom) => SW_QUELLE.includes(nom),
  };
}

// Ce que le build produit VRAIMENT : index.html cite un module hache, qui cite
// une feuille de style hachee. Aucune des trois n'est nommee dans KERN.
const MODUL = "/assets/index-CkM0vqUb.js";
const STIL = "/assets/index-B7hK2q1.css";
const anfrage = (u, method = "GET") => ({ url: abs(u), method });

const onlineNetz = (u) => {
  const p = new URL(u).pathname;
  if (/\.(js|mjs)$/.test(p)) return antwort({ typ: "text/javascript", koerper: "/*app*/" });
  if (/\.css$/.test(p)) return antwort({ typ: "text/css", koerper: "body{}" });
  if (/\.(png|svg)$/.test(p)) return antwort({ typ: "image/png", koerper: "PNG" });
  if (/\.webmanifest$/.test(p)) return antwort({ typ: "application/manifest+json", koerper: "{}" });
  return antwort({ typ: "text/html", koerper: "<!doctype html>" });
};
const offlineNetz = () => { throw new TypeError("Failed to fetch"); };

describe("NACHSPIEL R24⑧ Ⓐ — le demarrage FROID, joue jusqu'au bout", () => {
  it("apres l'installation SEULE, la coquille sort du cache mais le module de l'app n'existe nulle part", async () => {
    // On installe (le seul geste qu'un worker fait sans qu'on charge la page)…
    const sw = coquille(onlineNetz);
    await sw.feuere("install");
    const nachInstall = sw.urls();
    // …la coquille est bien la, entiere, un fichier par un fichier :
    expect(nachInstall).toContain(abs("/index.html"));
    expect(nachInstall).toContain(abs("/manifest.webmanifest"));
    expect(nachInstall).toContain(abs("/icon-180.png"));
    // …et AUCUN script/style n'y est. C'est le fait denonce, mesure :
    expect(nachInstall.filter((u) => /\.(js|mjs|css)$/.test(new URL(u).pathname)))
      .toEqual([]);
    // Neuf fichiers demandes, neuf fichiers poses : rien d'autre n'a ete tente.
    expect(nachInstall.length).toBe(9);
  });

  it("Ⓐ le meme worker, reseau coupe : la PAGE arrive, le MODULE recoit un 504 honnete", async () => {
    let online = true;
    const sw = coquille((u) => (online ? onlineNetz(u) : offlineNetz()));
    await sw.feuere("install");
    online = false;

    const seite = await sw.feuere("fetch", { request: anfrage("/") });
    expect(seite, "la coquille repond encore — la promesse hors ligne tient POUR LA PAGE").toBeTruthy();
    expect(seite.koerper).toContain("<!doctype html>");

    const modul = await sw.feuere("fetch", { request: anfrage(MODUL) });
    // Le repli SPA ne rend PAS index.html sous une URL `.js` (jumelle en
    // lecture de `fehlgeleitet`, 02.09) : un 504 lisible, pas un ecran mort.
    expect(modul.status, "un module jamais telecharge ne peut pas sortir d'un cache vide").toBe(504);
    expect(modul.headers.get("content-type")).toMatch(/text\/plain/);
  });
});

describe("NACHSPIEL R24⑧ Ⓑ — le demarrage PROMIS : UNE visite en ligne, puis le tunnel", () => {
  it("apres un seul chargement en ligne, page + module + style sortent tous du cache", async () => {
    let online = true;
    const sw = coquille((u) => (online ? onlineNetz(u) : offlineNetz()));
    await sw.feuere("install");

    // LA visite en ligne — exactement ce qu'un navigateur demande : la page,
    // le module qu'elle cite, la feuille de style que le module cite.
    for (const u of ["/", MODUL, STIL]) await sw.feuere("fetch", { request: anfrage(u) });

    const imCache = sw.urls();
    expect(imCache, "le module hache est entre par le handler fetch, pas par KERN").toContain(abs(MODUL));
    expect(imCache).toContain(abs(STIL));

    // Le tunnel.
    online = false;
    const seite = await sw.feuere("fetch", { request: anfrage("/") });
    const modul = await sw.feuere("fetch", { request: anfrage(MODUL) });
    const stil = await sw.feuere("fetch", { request: anfrage(STIL) });
    expect(seite.koerper).toContain("<!doctype html>");
    expect(modul.status, "le module PROMIS est bien la").toBe(200);
    expect(modul.headers.get("content-type")).toMatch(/javascript/);
    expect(stil.status).toBe(200);
    // La promesse ecrite l.60-62 de public/sw.js est donc TENUE, mesuree.
  });

  it("Ⓑ' et un module d'un build revolu, jamais telecharge, ne recoit pas la page a la place", async () => {
    let online = true;
    const sw = coquille((u) => (online ? onlineNetz(u) : offlineNetz()));
    await sw.feuere("install");
    for (const u of ["/", MODUL]) await sw.feuere("fetch", { request: anfrage(u) });
    online = false;
    const anderes = await sw.feuere("fetch", { request: anfrage("/assets/index-ZZZZZZZZ.js") });
    expect(anderes.status).toBe(504);
  });
});

describe("NACHSPIEL R24⑧ Ⓒ — pourquoi un fichier hache n'entre PAS dans KERN", () => {
  it("la raison invoquee le 02.09 (« addAll est tout-ou-rien ») ne decrit plus le fichier livre", () => {
    // Le fichier livre ne se sert plus de `addAll` pour la coquille : il pose
    // les fichiers UN PAR UN et NOMME ceux qui manquent (kernVorladen).
    expect(SW_QUELLE).toMatch(/async function kernVorladen/);
    expect(SW_QUELLE).toMatch(/Offline-Schale unvollstaendig/);
    // Donc l'argument « un hache manquant annulerait tout le precache » est
    // perime. La raison qui RESTE est mesuree au test suivant.
  });

  it("un fichier de KERN qui manque n'annule plus la coquille — les autres entrent, et le manque est DIT", async () => {
    const warn = [];
    const echt = console.warn;
    console.warn = (...a) => warn.push(a.join(" "));
    try {
      const sw = coquille((u) => (new URL(u).pathname === "/favicon.svg"
        ? antwort({ status: 403, typ: "text/html" })
        : onlineNetz(u)));
      await sw.feuere("install");
      const imCache = sw.urls();
      expect(imCache, "la page reste precachee malgre le 403 du CDN").toContain(abs("/index.html"));
      expect(imCache).not.toContain(abs("/favicon.svg"));
      expect(warn.join(" ")).toMatch(/Offline-Schale unvollstaendig/);
      expect(warn.join(" ")).toMatch(/favicon\.svg/);
    } finally { console.warn = echt; }
  });

  it("LA raison qui tient : le nom du module change a chaque build, KERN est fige dans le fichier", () => {
    // KERN est une constante litterale de `public/sw.js` ; le nom du module
    // porte l'empreinte du bundle. Y ecrire un `.js` obligerait a reecrire
    // `sw.js` a chaque deploiement — et un worker qui reference un fichier
    // disparu passerait son install a NOMMER un manque permanent.
    const kern = SW_QUELLE.match(/const KERN = \[([^\]]*)\]/);
    expect(kern, "KERN est bien une liste litterale").toBeTruthy();
    expect(kern[1]).not.toMatch(/\.(js|mjs|css)/);
    expect(kern[1]).toMatch(/"\/index\.html"/);
    // …et le chemin par lequel les scripts entrent est le handler `fetch` :
    expect(SW_QUELLE).toMatch(/caches\.open\(CACHE\)\.then\(\(c\) => c\.put\(req, copy\)\)/);
  });
});

describe("NACHSPIEL R24⑧ Ⓓ — la deuxieme raison du 02.09, verifiee a la source", () => {
  it("le Service Worker EST enregistre — non par index.html, par src/main.jsx, et en PROD seulement", () => {
    // La refutation disait « garde en amont : le SW n'est jamais enregistre
    // depuis index.html ». C'est vrai a la lettre et FAUX en portee : il l'est
    // depuis main.jsx. La coquille hors ligne existe donc bel et bien en
    // production — raison de plus pour que Ⓐ/Ⓑ ci-dessus soient mesures.
    expect(MAIN_JSX).toMatch(/navigator\.serviceWorker\.register\("\/sw\.js"\)/);
    expect(MAIN_JSX).toMatch(/import\.meta\.env\.PROD/);
  });
});
