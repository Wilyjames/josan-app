// ============================================================
//  03.09.2026 — R24 · LA COQUILLE MOBILE · BATTERIE V10, EN MACHINE.
//  AXES JOUES ICI : A3 (le cycle de vie), A5 (les bords), A10 (orphelins et
//  cascades), A1 (les droits du lieu), A14 (le poids), et le volet INTEGRITE
//  du transversal.
//
//  CE QUI EST MESURE, JAMAIS SUPPOSE. Le fichier `public/sw.js` LIVRE est
//  execute tel quel dans une coquille de Service Worker feinte
//  (self / caches / fetch), puis `install`, `activate` et `fetch` sont
//  declenches comme le navigateur les declenche. On regarde le contenu REEL
//  du cache et la reponse REELLEMENT rendue. Aucune copie du code : si
//  quelqu'un reecrit `sw.js`, ce banc suit. Le poids (A14) se mesure sur le
//  DISQUE, en octets, fichier par fichier.
//
//  CE QUI N'EST PAS REJOUE ICI : la borne du cache et `__BUILD__`
//  (src/__tests__/sw.cache-borne.test.js), le 503/404 qui entrait en cache et
//  la jumelle en lecture (src/__tests__/agenten-r24-die-schale-die-offline-
//  luegt.test.js, reparees le 02.09), le premier demarrage hors ligne
//  (agenten-nachspiel-nichtreste-kaltstart-offline.test.js).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const WURZEL = process.cwd();
const SW_QUELLE = fs.readFileSync(path.resolve(WURZEL, "public/sw.js"), "utf8");
const HERKUNFT = "https://josan-cockpit.de";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
const CACHE = "josan-cockpit-v2";
const anfrage = (u, method = "GET") => ({ url: abs(u), method });

/** Reponse feinte — juste ce que `sw.js` lui demande : ok, status, headers, clone. */
function antwort({ status = 200, typ = "text/html", koerper = "" } = {}) {
  const r = {
    status, ok: status >= 200 && status < 300, koerper,
    headers: { get: (k) => (String(k).toLowerCase() === "content-type" ? typ : null) },
  };
  r.clone = () => ({ ...r, clone: r.clone });
  return r;
}

/**
 * Monte la coquille et EXECUTE `public/sw.js` dedans.
 * @param netz    (url) => reponse feinte, ou une exception pour « hors ligne »
 * @param platte  quand elle jette, le telephone est plein : `put` echoue.
 */
function coquille(netz, { plattePleine = false, fenster = [], active = false } = {}) {
  const lager = new Map();
  const gesagt = [];
  const oeffne = (nom) => {
    if (!lager.has(nom)) lager.set(nom, new Map());
    const m = lager.get(nom);
    return {
      keys: async () => [...m.keys()].map((u) => ({ url: u })),
      delete: async (r) => m.delete(typeof r === "string" ? abs(r) : r.url),
      put: async (req, res) => {
        if (plattePleine) throw new DOMException("Quota exceeded", "QuotaExceededError");
        m.set(typeof req === "string" ? abs(req) : req.url, res);
      },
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
  const beruehrt = [];
  const hoerer = new Map();
  const selbst = {
    location: { origin: HERKUNFT },
    addEventListener: (n, f) => { hoerer.set(n, f); },
    skipWaiting: () => { beruehrt.push("skipWaiting"); },
    clients: {
      claim: async () => { beruehrt.push("claim"); },
      matchAll: async () => fenster,
      openWindow: async () => ({}),
    },
    registration: { active: active ? {} : null, showNotification: async () => {} },
  };
  const echteWarn = console.warn;
  console.warn = (...a) => gesagt.push(a.map(String).join(" "));
  try {
    new Function("self", "caches", "fetch", SW_QUELLE)(selbst, cachesFeint, fetchFeint);
  } finally { console.warn = echteWarn; }

  const warte = [];
  const feuere = async (nom, ereignis = {}) => {
    const f = hoerer.get(nom);
    if (!f) throw new Error("aucun handler `" + nom + "` dans public/sw.js");
    let antwortP;
    const e = { ...ereignis, waitUntil: (p) => warte.push(p), respondWith: (p) => { antwortP = p; } };
    const w2 = console.warn;
    console.warn = (...a) => gesagt.push(a.map(String).join(" "));
    try {
      f(e);
      await Promise.all(warte.splice(0).map((p) => Promise.resolve(p).catch(() => {})));
      return antwortP ? await antwortP.catch((x) => x) : undefined;
    } finally { console.warn = w2; }
  };
  return {
    feuere, gesagt,
    beruehrt,
    cacheNamen: () => [...lager.keys()],
    urls: (nom) => [...(lager.get(nom) || new Map()).keys()],
    setze: (nom, url, res) => { if (!lager.has(nom)) lager.set(nom, new Map()); lager.get(nom).set(abs(url), res); },
  };
}

/** Un serveur qui repond a tout, honnetement, avec le bon type. */
const brave = async (u) => {
  const p = new URL(u).pathname;
  if (/\.(js|mjs)$/i.test(p)) return antwort({ typ: "text/javascript", koerper: "export default 1" });
  if (/\.css$/i.test(p)) return antwort({ typ: "text/css", koerper: "body{}" });
  if (/\.png$/i.test(p)) return antwort({ typ: "image/png", koerper: "PNG" });
  if (/\.svg$/i.test(p)) return antwort({ typ: "image/svg+xml", koerper: "<svg/>" });
  if (/manifest/i.test(p)) return antwort({ typ: "application/manifest+json", koerper: "{}" });
  return antwort({ typ: "text/html", koerper: "<html>app</html>" });
};
const tunnel = async () => { throw new TypeError("Failed to fetch"); };

// ---------------------------------------------------------------------------
//  A3 · LE CYCLE DE VIE : construit, etampe, servi, remplace.
// ---------------------------------------------------------------------------
describe("R24 · A3 — le cycle de vie de la coquille", () => {
  it("A3① NEE — l'installation remplit le cache, et le worker prend la main a l'activation", async () => {
    const sw = coquille(brave);
    await sw.feuere("install");
    expect(sw.cacheNamen(), "le noyau et le marqueur transitoire sont présents").toEqual([CACHE, "josan-sw-update-state"]);
    expect(sw.urls(CACHE).length, "le noyau entier est entre").toBeGreaterThanOrEqual(9);
    expect(sw.urls(CACHE)).toContain(abs("/index.html"));
    await sw.feuere("activate");
    expect(sw.cacheNamen(), "le marqueur disparaît après activation").toEqual([CACHE]);
    // `claim` : le worker neuf sert les onglets DEJA ouverts, sans rechargement.
    // C'est ce qui fait qu'une mise a jour n'attend pas la fermeture de l'app.
    expect(sw.gesagt.join(" | ")).not.toContain("unvollstaendig");
  });

  it("A3② REMPLIE — un fichier hache du build entre au premier chargement en ligne", async () => {
    const sw = coquille(brave);
    await sw.feuere("install");
    const avant = sw.urls(CACHE).length;
    await sw.feuere("fetch", { request: anfrage("/assets/index-A1b2C3.js") });
    await sw.feuere("fetch", { request: anfrage("/assets/index-A1b2C3.css") });
    expect(sw.urls(CACHE).length, "deux entrees de plus, celles du build").toBe(avant + 2);
    expect(sw.urls(CACHE)).toContain(abs("/assets/index-A1b2C3.js"));
  });

  it("A3③ SERVIE — hors ligne, la coquille rend ce qu'elle a garde, et rien qu'a la bonne place", async () => {
    const sw = coquille(brave);
    await sw.feuere("install");
    await sw.feuere("fetch", { request: anfrage("/assets/index-A1b2C3.js") });
    // Le tunnel : on rejoue le meme worker, mais le reseau ne repond plus.
    const hors = coquille(tunnel);
    hors.setze(CACHE, "/index.html", antwort({ typ: "text/html", koerper: "<html>app</html>" }));
    hors.setze(CACHE, "/assets/index-A1b2C3.js", antwort({ typ: "text/javascript", koerper: "export default 1" }));
    const skript = await hors.feuere("fetch", { request: anfrage("/assets/index-A1b2C3.js") });
    expect(skript.koerper, "le module sort du cache, pas du neant").toBe("export default 1");
    const seite = await hors.feuere("fetch", { request: anfrage("/planung") });
    expect(seite.koerper, "une route inconnue retombe sur la page de l'app").toBe("<html>app</html>");
  });

  it("A3④ REMPLACEE — a l'activation, la version revolue s'en va et la sienne reste", async () => {
    const sw = coquille(brave);
    sw.setze("josan-cockpit-v1", "/vieux.js", antwort({}));
    sw.setze(CACHE, "/index.html", antwort({}));
    await sw.feuere("activate");
    expect(sw.cacheNamen(), "la v1 est partie, la v2 reste").toEqual([CACHE]);
  });
});

// ---------------------------------------------------------------------------
//  A5 · LES BORDS, tels que le dossier les nomme.
// ---------------------------------------------------------------------------
describe("R24 · A5 — les bords de la coquille", () => {
  it("A5⑤ LE CACHE VIDE A FROID : hors ligne, rien n'est servi de faux, et rien ne casse", async () => {
    const sw = coquille(tunnel);
    // Aucun install : le cache n'existe meme pas.
    const seite = await sw.feuere("fetch", { request: anfrage("/") });
    expect(seite, "une page sans cache ne rend RIEN plutot qu'un mensonge").toBeUndefined();
    const skript = await sw.feuere("fetch", { request: anfrage("/assets/index-X.js") });
    expect(skript.status, "un fichier absent recoit un 504 HONNETE, jamais du HTML").toBe(504);
    expect(skript.statusText).toBe("Offline");
    const bild = await sw.feuere("fetch", { request: anfrage("/foto-4471.png") });
    expect(bild.status, "et une image aussi : une <img> montre son cadre, pas une page").toBe(504);
  });

  it("A5⑥ LE TELEPHONE PLEIN : le cache refuse d'ecrire, et l'homme recoit quand meme sa page", async () => {
    const sw = coquille(brave, { plattePleine: true });
    await sw.feuere("install");
    expect(sw.urls(CACHE), "rien n'a pu entrer : le disque est plein").toHaveLength(0);
    // Ce qui compte : l'app REPOND. Un quota depasse ne doit pas casser l'ecran.
    const seite = await sw.feuere("fetch", { request: anfrage("/") });
    expect(seite.koerper, "la page arrive quand meme, en ligne").toBe("<html>app</html>");
    // …et le fait est DIT : une coquille incomplete est une promesse rompue.
    expect(sw.gesagt.join(" | "), "jamais un echec muet")
      .toContain("Offline-Schale unvollstaendig");
  });

  it("A5⑦ UN SEUL FICHIER MANQUE : les autres entrent, et le manquant est NOMME", async () => {
    const casse = async (u) => (new URL(u).pathname === "/favicon.svg"
      ? antwort({ status: 403, typ: "text/html" }) : brave(u));
    const sw = coquille(casse);
    await sw.feuere("install");
    expect(sw.urls(CACHE)).toContain(abs("/index.html"));
    expect(sw.urls(CACHE), "le refuse n'entre pas").not.toContain(abs("/favicon.svg"));
    expect(sw.gesagt.join(" | ")).toContain("/favicon.svg (403)");
  });

  it("A5⑧ LA MISE A JOUR : le worker prend la main, et ANNONCE la version — la page se recharge après la saisie (14.10.2026)", async () => {
    expect(SW_QUELLE, "aucun rechargement force depuis le worker").not.toMatch(/location\s*\.\s*reload/);
    expect(SW_QUELLE, "14.10.2026 : plus de `client.navigate` sous les doigts").not.toContain("client.navigate(");
    const navigations = []; const nachrichten = [];
    const fenster = [{ url: abs("/planung"), navigate: async (u) => { navigations.push(u); }, postMessage: (m) => { nachrichten.push(m); } }];
    const sw = coquille(brave, { active: true, fenster });
    await sw.feuere("install");
    await sw.feuere("activate");
    expect(sw.beruehrt).toContain("skipWaiting");
    expect(sw.beruehrt).toContain("claim");
    expect(navigations, "aucune fenêtre n'est rechargée par le worker").toEqual([]);
    expect(nachrichten.map((m) => m && m.typ), "chaque fenêtre ouverte est prévenue").toEqual(["neue-version"]);
  });
});

// ---------------------------------------------------------------------------
//  A10 · ORPHELINS ET CASCADES.
// ---------------------------------------------------------------------------
describe("R24 · A10 — les orphelins de la coquille", () => {
  it("A10⑨ le cache d'une version morte s'en va — et SEULEMENT le sien", async () => {
    const sw = coquille(brave);
    sw.setze("josan-cockpit-v1", "/a.js", antwort({}));
    sw.setze("josan-cockpit-alpha", "/b.js", antwort({}));
    sw.setze("fremde-app-v3", "/c.js", antwort({}));
    sw.setze(CACHE, "/index.html", antwort({}));
    await sw.feuere("activate");
    expect(sw.cacheNamen().sort(), "la purge est bornee au prefixe de la maison")
      .toEqual(["fremde-app-v3", CACHE]);
  });

  it("A10⑩ un chunk du build d'avant, orphelin dans le cache, n'est jamais servi a la place du neuf", async () => {
    const sw = coquille(brave);
    sw.setze(CACHE, "/assets/index-ALT.js", antwort({ typ: "text/javascript", koerper: "VIEUX" }));
    const r = await sw.feuere("fetch", { request: anfrage("/assets/index-NEU.js") });
    expect(r.koerper, "chaque URL rend SA reponse, jamais celle du voisin").toBe("export default 1");
    // …et hors ligne, un orphelin ne se substitue pas non plus a l'absent.
    const hors = coquille(tunnel);
    hors.setze(CACHE, "/assets/index-ALT.js", antwort({ typ: "text/javascript", koerper: "VIEUX" }));
    const r2 = await hors.feuere("fetch", { request: anfrage("/assets/index-NEU.js") });
    expect(r2.status, "504 honnete : la cascade s'arrete, elle ne se trompe pas de fichier").toBe(504);
  });
});

// ---------------------------------------------------------------------------
//  A1 · LES DROITS DU LIEU (sans objet DIRECT — mais le « ne rien ajouter,
//  ne rien retirer » se PROUVE, et le dossier le demande expressement).
// ---------------------------------------------------------------------------
describe("R24 · A1 — la coquille n'ajoute ni ne retire aucun droit", () => {
  it("A1⑪ tout ce qui porte un droit passe A COTE de la coquille : Supabase n'est ni touche, ni garde", async () => {
    let gefragt = 0;
    const sw = coquille(async (u) => { gefragt++; return brave(u); });
    const etranger = await sw.feuere("fetch", { request: { url: "https://xyz.supabase.co/rest/v1/app_state?key=eq.state:loehne", method: "GET" } });
    expect(etranger, "le worker ne repond meme pas : le RLS parle en direct").toBeUndefined();
    expect(gefragt, "aucun fetch de la coquille : elle n'a rien intercepte").toBe(0);
    expect(sw.urls(CACHE), "et donc rien de la base n'a pu entrer en cache").toHaveLength(0);
  });

  it("A1⑫ aucune ECRITURE n'est interceptee : un droit refuse ne peut pas etre servi depuis un cache", async () => {
    const sw = coquille(brave);
    for (const m of ["POST", "PATCH", "PUT", "DELETE", "HEAD"]) {
      const r = await sw.feuere("fetch", { request: anfrage("/rpc/lohn-buchen", m) });
      expect(r, m + " passe intact au reseau").toBeUndefined();
    }
    expect(sw.urls(CACHE), "aucune ecriture n'a laisse de trace en cache").toHaveLength(0);
  });

  it("A1⑬ meme coquille pour la PWA, la TWA et le poste : le worker ne lit aucun profil, aucun role", async () => {
    // Le dossier, A1, VERBATIM : « memes droits en PWA, en TWA, au poste ».
    // Le worker est le MEME fichier dans les trois cas ; ce qu'il faut prouver
    // c'est qu'aucune de ses decisions ne depend de qui regarde.
    expect(SW_QUELLE).not.toMatch(/\brolle|\brole\b|profil|benutzer|user_id|token|Authorization/i);
    // …et il ne varie pas non plus selon l'enveloppe (standalone / navigateur).
    expect(SW_QUELLE).not.toMatch(/standalone|display-mode|userAgent/i);
  });
});

// ---------------------------------------------------------------------------
//  A14 · LE POIDS — mesure, pas impressionne.
// ---------------------------------------------------------------------------
describe("R24 · A14 — le poids de la coquille hors ligne", () => {
  // Le noyau, lu dans le fichier livre : ce banc ne recopie pas la liste.
  const KERN = JSON.parse("[" + SW_QUELLE.match(/const KERN = \[([^\]]*)\]/)[1] + "]");

  it("A14⑭ chaque fichier du noyau EXISTE sur le disque — un noyau qui ment ne precache rien", async () => {
    for (const u of KERN) {
      const p = path.resolve(WURZEL, u === "/" ? "index.html" : (u === "/index.html" ? "index.html" : "public" + u));
      expect(fs.existsSync(p), u + " doit exister pour entrer dans le cache").toBe(true);
    }
  });

  it("A14⑮ la coquille hors ligne pese moins de 512 Ko — les chiffres, pas l'impression", async () => {
    const poids = KERN.map((u) => {
      const p = path.resolve(WURZEL, u === "/" || u === "/index.html" ? "index.html" : "public" + u);
      return { u, octets: fs.statSync(p).size };
    });
    const total = poids.reduce((s, x) => s + x.octets, 0);
    // 244 Ko mesures le 03.09.2026. La borne est large a dessein : elle
    // n'attrape pas une variation de compression, elle attrape le jour ou
    // quelqu'un met une video ou une police dans le noyau.
    expect(total, "noyau = " + poids.map((x) => x.u + ":" + x.octets).join(" ")).toBeLessThan(512 * 1024);
    for (const x of poids) {
      expect(x.octets, x.u + " est trop lourd pour un noyau de demarrage").toBeLessThan(200 * 1024);
    }
  });

  it("A14⑯ ce qui est lourd n'est PAS dans le noyau — la video de fond reste hors de la coquille", async () => {
    const mp4 = fs.statSync(path.resolve(WURZEL, "public/rail-bg.mp4")).size;
    expect(mp4, "elle pese bien pres de 1,8 Mo : c'est pour cela qu'elle n'y est pas")
      .toBeGreaterThan(1024 * 1024);
    expect(KERN, "et elle n'est pas precachee").not.toContain("/rail-bg.mp4");
    expect(KERN.filter((u) => /\.(mp4|webm|woff2?|ttf)$/i.test(u)), "aucune video, aucune police dans le noyau")
      .toHaveLength(0);
  });

  it("A14⑰ le cache reste borne SANS nouvelle activation : un onglet ouvert des semaines ne gonfle pas sans fin", async () => {
    // La borne elle-meme est prouvee ailleurs (sw.cache-borne.test.js) ; ce qui
    // se joue ici est le DECLENCHEUR de loin en loin, cote A14/A12.
    expect(SW_QUELLE).toMatch(/if \(\+\+seitLetztemSchnitt >= 25\) \{ seitLetztemSchnitt = 0; beschneideCache\(\); \}/);
    const sw = coquille(brave);
    await sw.feuere("install");
    const MAX = Number(/const MAX_ASSETS = (\d+)/.exec(SW_QUELLE)[1]); expect(SW_QUELLE).toContain(`const MAX_ASSETS = ${MAX}; // `); expect(SW_QUELLE.slice(SW_QUELLE.indexOf("const MAX_ASSETS")).split("\n")[0]).toMatch(new RegExp(`relevée à ${MAX}, même règle \\(\\d+ fichiers`)); // 25.12.2026 : la valeur porte sa raison et son compte dans sw.js (train 42) ; 23.12.2026 : 400 → 460 ; 17.12.2026 : 140 → 400 (ordre de la Chefin) ; 04.11.2026 : 120 → 140
    for (let i = 0; i < MAX + 30; i++) { // on télécharge au-delà de la borne
      await sw.feuere("fetch", { request: anfrage("/assets/chunk-" + i + ".js") });
    }
    const assets = sw.urls(CACHE).filter((u) => u.includes("/assets/"));
    // MESURE : 125 apres 130 telechargements. La borne est AMORTIE, pas dure —
    // le menage coute un parcours du cache et ne se refait que tous les 25
    // fichiers (l.219-221 du fichier livre, et son commentaire le dit). Le
    // depassement est donc borne par 24, jamais illimite : c'est ce qui compte
    // sur un telephone, et c'est ce que ce banc tient.
    expect(assets.length, "la borne a mordu en cours de route, sans activation")
      .toBeLessThan(MAX + 30);
    expect(assets.length, "et le depassement reste borne par l'intervalle du menage")
      .toBeLessThanOrEqual(MAX + 24);
    expect(assets, "ce sont les PLUS RECENTS qui restent").toContain(abs(`/assets/chunk-${MAX + 29}.js`));
    expect(assets, "…et les plus anciens qui sont partis").not.toContain(abs("/assets/chunk-0.js"));
  });
});

// ---------------------------------------------------------------------------
//  TRANSVERSAL · INTEGRITE — le cache et la version d'accord.
// ---------------------------------------------------------------------------
describe("R24 · transversal INTEGRITE — le cache et la version d'accord", () => {
  it("T-integrite⑱ le worker sait dire de quel build il vient, et de quel cache il se sert", async () => {
    const sw = coquille(brave);
    let recu = null;
    await sw.feuere("message", { data: "build?", source: { postMessage: (m) => { recu = m; } } });
    expect(recu, "un poste qui se comporte autrement peut etre interroge").not.toBeNull();
    expect(Object.keys(recu).sort()).toEqual(["build", "cache"].sort().map((k) => (k === "build" ? "sw" : k)).sort());
    expect(recu.cache, "le nom du cache est celui du fichier, pas une copie").toBe(CACHE);
    expect(typeof recu.sw).toBe("string");
  });

  it("T-integrite⑲ le nom du cache et l'empreinte du build ne sont ecrits qu'UNE fois dans le fichier", async () => {
    // Deux definitions divergentes du meme nom, c'est la cascade de demain.
    expect(SW_QUELLE.match(/const CACHE = /g)).toHaveLength(1);
    expect(SW_QUELLE.match(/const BUILD = /g)).toHaveLength(1);
    // Et l'empreinte est bien celle que `scripts/sw-version.mjs` remplace.
    expect(SW_QUELLE).toContain('const BUILD = "__BUILD__";');
  });

  it("T-integrite⑳ une reponse partielle (206) n'est jamais gardee : un fragment n'est pas un fichier", async () => {
    const sw = coquille(async () => antwort({ status: 206, typ: "video/mp4", koerper: "..." }));
    await sw.feuere("fetch", { request: anfrage("/rail-bg.mp4") });
    expect(sw.urls(CACHE), "aucun fragment en cache").toHaveLength(0);
  });
});
