// ============================================================
//  R24 · LA COQUILLE MOBILE — CE QUE LE SERVICE WORKER GARDE, ET CE QU'IL SERT.
//
//  CE QUI A FAIT NAITRE CE BANC. La ligne R24 du registre (REVIERE.md l.163)
//  donne le territoire : « PWA, Service Worker, hors ligne, TWA Android,
//  camera QR, clavier ». Le seul banc qui lisait deja `public/sw.js`
//  (src/__tests__/sw.cache-borne.test.js) mesure UNE chose : la borne du
//  cache — combien de fichiers restent. Personne ne mesurait ce qui ENTRE
//  dans le cache, ni ce qui en SORT quand le reseau manque.
//
//  CE QUI EST MESURE ICI, JAMAIS SUPPOSE. Le fichier `public/sw.js` livre
//  est EXECUTE, tel quel, dans une coquille de Service Worker feinte
//  (self / caches / fetch / Response). Les evenements `install`, `activate`
//  et `fetch` sont ensuite declenches comme le navigateur les declenche, et
//  l'on regarde le contenu reel du cache et la reponse reellement rendue.
//  Aucune copie du code : si quelqu'un reecrit `sw.js`, ce banc suit.
//
//  Ce qui est prouve ici n'est PAS repris de sw.cache-borne.test.js
//  (borne / __BUILD__ / garde `fehlgeleitet` a l'ECRITURE) ni de
//  agenten-speicher-warteschlange-und-kanal.test.js (kanalstatus.js).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const WURZEL = process.cwd();
const SW_QUELLE = fs.readFileSync(path.resolve(WURZEL, "public/sw.js"), "utf8");
const INDEX_HTML = fs.readFileSync(path.resolve(WURZEL, "index.html"), "utf8");
const MANIFEST = JSON.parse(fs.readFileSync(path.resolve(WURZEL, "public/manifest.webmanifest"), "utf8"));
const CAPACITOR = JSON.parse(fs.readFileSync(path.resolve(WURZEL, "capacitor.config.json"), "utf8"));

const HERKUNFT = "https://josan-cockpit.de";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;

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

/**
 * Monte la coquille, EXECUTE `public/sw.js` dedans, et rend de quoi
 * declencher les evenements et inspecter le cache reel du worker.
 *
 * @param netz  (url) => Response feinte, ou une exception pour « hors ligne »
 */
function coquille(netz, fenster = []) {
  const lager = new Map(); // nom de cache -> Map(url -> reponse)
  const oeffne = (nom) => {
    if (!lager.has(nom)) lager.set(nom, new Map());
    const m = lager.get(nom);
    return {
      addAll: async (urls) => {
        // Comme le vrai Cache : tout-ou-rien, et une reponse non-ok leve.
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

  const geoeffnet = [];
  const hoerer = new Map();
  const selbst = {
    location: { origin: HERKUNFT },
    addEventListener: (n, f) => { hoerer.set(n, f); },
    skipWaiting: () => {},
    clients: { claim: async () => {}, matchAll: async () => fenster, openWindow: async (u) => { geoeffnet.push(u); return {}; } },
    registration: { showNotification: async () => {} },
  };

  // Le VRAI fichier livre, execute tel quel.
  new Function("self", "caches", "fetch", SW_QUELLE)(selbst, cachesFeint, fetchFeint);

  const warte = [];
  const feuere = async (nom, ereignis = {}) => {
    const f = hoerer.get(nom);
    if (!f) throw new Error("aucun handler `" + nom + "` dans public/sw.js");
    let antwortP = null;
    const e = { ...ereignis, waitUntil: (p) => warte.push(p), respondWith: (p) => { antwortP = p; } };
    f(e);
    await Promise.all(warte.splice(0).map((p) => Promise.resolve(p).catch(() => {})));
    return antwortP ? antwortP : undefined;
  };

  return {
    feuere,
    cacheNamen: () => [...lager.keys()],
    inhalt: (nom) => [...(lager.get(nom) || new Map()).entries()],
    geoeffnet,
    setze: (nom, url, res) => { if (!lager.has(nom)) lager.set(nom, new Map()); lager.get(nom).set(abs(url), res); },
  };
}

const CACHE = "josan-cockpit-v2";
const anfrage = (u, method = "GET") => ({ url: abs(u), method });

// ---------------------------------------------------------------------------
//  ① LA COQUILLE MET EN CACHE CE QUE LE SERVEUR A REFUSE DE SERVIR.
// ---------------------------------------------------------------------------
describe("R24 · ce qui ENTRE dans le cache hors ligne", () => {
  let sw;
  beforeEach(() => { sw = null; });

  it.fails("① une reponse 503 est ecrite dans le cache, et devient l'app hors ligne", async () => {
    // Le serveur est en panne cinq minutes et rend sa page d'erreur (503,
    // text/html). Le fetch handler de `sw.js` l.143-148 ne regarde JAMAIS le
    // statut : `const fehlgeleitet = istSkript && /text\/html/…` ne filtre que
    // le croisement type/extension. Un 503 sur « / » n'est pas `istSkript`,
    // donc `fehlgeleitet` est faux, donc `c.put(req, copy)` s'execute.
    sw = coquille(async () => antwort({ status: 503, typ: "text/html", koerper: "<h1>503 Service Unavailable</h1>" }));
    await sw.feuere("fetch", { request: anfrage("/") });
    const eintraege = sw.inhalt(CACHE);
    const wurzel = eintraege.find(([u]) => u === abs("/"));
    // La regle : on ne garde que ce que le serveur a vraiment servi.
    expect(wurzel, "une reponse 503 n'a rien a faire dans le cache de l'app").toBeUndefined();
  });

  it.fails("② et le 503 mis en cache est SERVI ensuite, comme s'il etait l'app", async () => {
    // Suite du meme fait : le lendemain, le telephone est dans un tunnel.
    // `fetch` rejette, le repli `caches.match(req)` rend la page d'erreur
    // d'hier — 200 pour le navigateur, cockpit mort pour l'homme. Rien, nulle
    // part, ne dira que ce qui s'affiche est un vieux 503.
    // Jour 1 — le serveur rend son 503, le worker l'enregistre (fait ①).
    const jour1 = coquille(async () => antwort({ status: 503, typ: "text/html", koerper: "503" }));
    await jour1.feuere("fetch", { request: anfrage("/") });
    const cachee = jour1.inhalt(CACHE).find(([u]) => u === abs("/"));
    expect(cachee, "le 503 d'hier est bien dans le cache — c'est le fait ①").toBeTruthy();

    // Jour 2 — le telephone est dans un tunnel, le reseau rejette.
    sw = coquille(async () => { throw new TypeError("Failed to fetch"); });
    sw.setze(CACHE, "/", cachee[1]);
    const res = await sw.feuere("fetch", { request: anfrage("/") });
    expect(res, "le repli hors ligne doit exister").toBeTruthy();
    const r = await res;
    expect(r && r.koerper, "hors ligne, l'app ne doit pas servir la page d'erreur d'hier").not.toBe("503");
  });

  it.fails("③ le meme trou pour un 404 : un chunk disparu entre en cache sous son propre nom", async () => {
    // Apres un deploiement, `assets/index-ALT.js` n'existe plus. Certains
    // hebergeurs rendent un vrai 404 (et non le repli SPA) : `istSkript` est
    // vrai mais le content-type est `application/json` ou `text/plain`, donc
    // `fehlgeleitet` reste FAUX et le 404 est enregistre sous l'URL du script.
    sw = coquille(async () => antwort({ status: 404, typ: "text/plain", koerper: "Not Found" }));
    await sw.feuere("fetch", { request: anfrage("/assets/index-ALT.js") });
    expect(sw.inhalt(CACHE).map(([u]) => u), "un 404 n'est pas un fichier de l'app")
      .not.toContain(abs("/assets/index-ALT.js"));
  });
});

// ---------------------------------------------------------------------------
//  ② LA COQUILLE SERT DU HTML SOUS UNE URL DE SCRIPT — CE QU'ELLE REFUSE
//     D'ECRIRE, ELLE LE REND QUAND MEME.
// ---------------------------------------------------------------------------
describe("R24 · ce qui SORT du cache quand le reseau manque", () => {
  it.fails("④ hors ligne, un script absent recoit index.html — la garde `fehlgeleitet` n'a pas de jumelle en lecture", async () => {
    // `sw.js` l.134-140 explique, en toutes lettres, pourquoi enregistrer du
    // HTML sous une URL de script laissait « l'ecran casse hors ligne pour
    // toujours ». La garde existe A L'ECRITURE (l.145). Le repli de la l.155
    // — `caches.match(req).then((r) => r || caches.match("/index.html"))` —
    // n'en a AUCUNE : `istSkript` est calcule l.140 et jamais relu ici.
    // Scenario : telephone hors ligne, l'onglet demande un chunk que le cache
    // n'a pas -> il recoit `index.html` (200, text/html) sous une URL `.js`.
    // Le navigateur refuse le module : ecran mort, et rien ne le dit.
    const sw = coquille(async () => { throw new TypeError("Failed to fetch"); });
    sw.setze(CACHE, "/index.html", antwort({ status: 200, typ: "text/html", koerper: "<!DOCTYPE html>" }));
    const res = await sw.feuere("fetch", { request: anfrage("/assets/index-NEU.js") });
    const r = await res;
    const typ = r && r.headers.get("content-type");
    expect(typ, "un `.js` demande hors ligne ne doit jamais recevoir du text/html").not.toMatch(/text\/html/);
  });

  it.fails("⑤ le meme repli s'applique a une IMAGE : la photo manquante devient une page HTML", async () => {
    // Aucun filtre sur la destination : `/logo-neu.png` absent du cache rend
    // `index.html`. Une balise <img> affiche alors un cadre casse, et une
    // lecture de blob (export PDF, apercu de photo de chantier) recoit du
    // HTML la ou elle attend des octets d'image.
    const sw = coquille(async () => { throw new TypeError("offline"); });
    sw.setze(CACHE, "/index.html", antwort({ status: 200, typ: "text/html", koerper: "<!DOCTYPE html>" }));
    const r = await (await sw.feuere("fetch", { request: anfrage("/foto-1234.png") }));
    expect(r && r.headers.get("content-type"), "une image absente ne doit pas rendre du HTML").not.toMatch(/text\/html/);
  });
});

// ---------------------------------------------------------------------------
//  ③ L'INSTALLATION EST TOUT-OU-RIEN, ET SON ECHEC EST MUET.
// ---------------------------------------------------------------------------
describe("R24 · l'installation de la coquille hors ligne", () => {
  it.fails("⑥ un SEUL fichier manquant dans KERN annule TOUT le precache, sans un mot", async () => {
    // `sw.js` l.63-66 : `caches.open(CACHE).then((c) => c.addAll(KERN)).catch(() => {})`.
    // `addAll` est tout-ou-rien (spec Cache) et le `.catch(() => {})` avale.
    // Scenario mesure ici : `/favicon.svg` est retire du deploiement (ou une
    // regle de cache-control d'un CDN rend 403 pour lui seul). Resultat :
    // ZERO entree dans le cache — ni `/`, ni `/index.html`, ni le manifeste —
    // et l'installation se declare reussie. La promesse de la l.60-62
    // (« l'app demarre hors ligne meme si la page n'a jamais ete revisitee »)
    // est morte, et personne ne l'apprendra jamais.
    const sw = coquille(async (u) => (u === abs("/favicon.svg")
      ? antwort({ status: 403, typ: "text/plain", koerper: "Forbidden" })
      : antwort({ status: 200, typ: "text/html", koerper: "ok" })));
    await sw.feuere("install", {});
    const noyau = sw.inhalt(CACHE).map(([u]) => u);
    expect(noyau, "un seul fichier absent ne doit pas emporter toute la coquille")
      .toContain(abs("/index.html"));
  });

  it("⑦ SAIN — quand tout repond, KERN entre bien en entier au premier install", async () => {
    const sw = coquille(async () => antwort({ status: 200, typ: "text/html", koerper: "ok" }));
    await sw.feuere("install", {});
    const noyau = sw.inhalt(CACHE).map(([u]) => u);
    for (const u of ["/", "/index.html", "/manifest.webmanifest", "/logo.png", "/icon-192.png", "/icon-512.png", "/favicon.svg"]) {
      expect(noyau, u + " doit etre precache").toContain(abs(u));
    }
  });

  it.fails("⑧ KERN ne contient AUCUN script : la promesse du premier demarrage hors ligne n'est pas tenue", () => {
    // `sw.js` l.60-62 promet, au present : « l'app demarre hors ligne meme si
    // la page n'a jamais ete revisitee ». La ligne suivante du MEME commentaire
    // se dement : « les JS/CSS haches entrent dans le cache au premier
    // chargement en ligne ». `index.html` seul rend le voile de chargement
    // (#boot0, index.html l.47-52) et rien d'autre : sans le bundle d'entree,
    // le telephone reste sur « wird geladen » indefiniment. Aucun mecanisme
    // ne lit le manifeste de build pour precacher le bundle.
    const m = SW_QUELLE.match(/const KERN\s*=\s*\[([\s\S]*?)\];/);
    expect(m, "KERN introuvable dans public/sw.js").toBeTruthy();
    expect(m[1], "le noyau precache doit contenir de quoi DEMARRER, pas seulement de quoi afficher")
      .toMatch(/\.(js|mjs|css)/);
  });

  it.fails("⑨ deux icones citees par index.html ne sont jamais precachees", () => {
    // index.html l.9 `/favicon.png` et l.10 `/icon-180.png` (apple-touch-icon,
    // l'icone de l'ecran d'accueil iOS). KERN precache `/favicon.svg`, que
    // index.html ne cite nulle part. Premier demarrage hors ligne : l'icone
    // de l'app n'est pas la, et la coquille garde un fichier que personne ne
    // demande.
    const m = SW_QUELLE.match(/const KERN\s*=\s*\[([\s\S]*?)\];/)[1];
    for (const ref of ["/favicon.png", "/icon-180.png"]) {
      expect(INDEX_HTML, ref + " doit bien etre cite par index.html").toContain(ref);
      expect(m, ref + " est servi par la coquille mais jamais precache").toContain(ref);
    }
  });
});

// ---------------------------------------------------------------------------
//  ④ TWA ANDROID — LA CHAINE ENTRE LE .well-known ET LE PAQUET.
// ---------------------------------------------------------------------------
describe("R24 · TWA Android — ce que la maison declare et ce qu'elle construit", () => {
  const ASSETLINKS = JSON.parse(fs.readFileSync(path.resolve(WURZEL, "public/.well-known/assetlinks.json"), "utf8"));

  it("⑩ SAIN — assetlinks.json est bien forme : une relation, un paquet, une empreinte SHA-256", () => {
    expect(Array.isArray(ASSETLINKS)).toBe(true);
    const e = ASSETLINKS[0];
    expect(e.relation).toContain("delegate_permission/common.handle_all_urls");
    expect(e.target.namespace).toBe("android_app");
    expect(e.target.package_name).toBeTruthy();
    expect(e.target.sha256_cert_fingerprints[0]).toMatch(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  });

  it.fails("⑪ le paquet verifie par assetlinks n'est celui d'AUCUNE configuration du depot", () => {
    // `public/.well-known/assetlinks.json` verifie `de.josan_cockpit.twa`.
    // `capacitor.config.json` l.2 construit `de.josancockpit.app`.
    // Deux identifiants distincts, un seul verifie. Consequence concrete :
    // l'app Android construite depuis ce depot n'est PAS reconnue comme
    // proprietaire du domaine — la barre d'adresse du navigateur reste
    // visible, et les liens `josan-cockpit.de` ouvrent Chrome au lieu de
    // l'app. Rien dans le depot ne relie les deux : le manifeste ne porte pas
    // de `related_applications`, et aucun dossier `android/` n'existe.
    const paquet = ASSETLINKS[0].target.package_name;
    const declares = [CAPACITOR.appId, ...(MANIFEST.related_applications || []).map((a) => a.id)];
    expect(declares, "le paquet verifie doit exister quelque part dans la maison").toContain(paquet);
  });

  it.fails("⑫ le manifeste ne declare aucune application liee — l'installation web et l'app Android s'ignorent", () => {
    // Sans `related_applications`, Android ne sait pas que le site et l'app
    // sont la meme chose : l'utilisateur peut installer les DEUX et se
    // retrouver avec deux icones, deux sessions, deux etats hors ligne.
    expect(MANIFEST.related_applications, "manifest.webmanifest").toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
//  ⑤ LA CLOCHE SUR LE TELEPHONE — LE LIEN PROFOND QUI SE PERD EN SILENCE.
// ---------------------------------------------------------------------------
describe("R24 · notificationclick — le lien profond promis par la notification", () => {
  const notif = (url) => ({
    notification: { close: () => {}, data: { url } },
  });

  it.fails("㉑ si `navigate` echoue, le lien profond est perdu SANS trace et sans repli", async () => {
    // `sw.js` l.119 : `if ("navigate" in w) w.navigate(url).catch(() => {});`
    // puis `return w.focus();`. `WindowClient.navigate()` REJETTE quand la
    // fenetre n'est pas controlee par ce worker — le cas normal apres un
    // deploiement (nouveau worker, onglet ouvert avant lui) et sur iOS.
    // Scenario : la notification « Schicht abgesagt » porte `/?notif=8842`.
    // L'homme tape dessus depuis l'ecran verrouille. Resultat : l'app revient
    // au premier plan sur l'ecran ou il l'avait laissee, la notification est
    // fermee (l.110), et `?notif=8842` n'arrive NULLE PART. Le `.catch(() => {})`
    // avale l'echec : pas de repli `openWindow`, pas de console, rien.
    const fenetre = {
      url: HERKUNFT + "/lohn",
      navigate: async () => { throw new TypeError("Cannot navigate: client is not controlled"); },
      focus: async () => "focus",
    };
    const sw = coquille(async () => antwort({}), [fenetre]);
    await sw.feuere("notificationclick", notif("/?notif=8842"));
    expect(sw.geoeffnet, "un lien profond qui echoue doit au moins ouvrir une fenetre").toContain("/?notif=8842");
  });

  it("㉒ SAIN — sans aucune fenetre ouverte, la notification ouvre bien la deep-link", async () => {
    const sw = coquille(async () => antwort({}), []);
    await sw.feuere("notificationclick", notif("/?notif=8842"));
    expect(sw.geoeffnet).toEqual(["/?notif=8842"]);
  });

  it("㉓ SAIN — une notification sans URL retombe sur la racine, jamais sur `undefined`", async () => {
    const sw = coquille(async () => antwort({}), []);
    await sw.feuere("notificationclick", { notification: { close: () => {}, data: null } });
    expect(sw.geoeffnet).toEqual(["/"]);
  });
});

// ---------------------------------------------------------------------------
//  ⑥ LES SIX LANGUES ET LA COQUILLE INSTALLEE.
// ---------------------------------------------------------------------------
describe("R24 · l'icone installee et les six langues", () => {
  it.fails("⑬ le manifeste est fige en allemand pour une maison qui parle six langues", () => {
    // `manifest.webmanifest` l.2-4 et l.11 : `name`, `short_name`,
    // `description` en allemand, `"lang": "de"`. Un collegue turc ou roumain
    // qui installe l'app depuis son telephone en langue turque obtient une
    // icone nommee « Josan Cockpit — Einsatzplanung » et une fiche d'app en
    // allemand. REGLE : faut-il negocier le manifeste par `Accept-Language`,
    // ou assumer un nom de produit unique ? Wilfrid tranche.
    expect(MANIFEST.lang, "un manifeste fige en `de` ne suit pas la langue du lecteur").not.toBe("de");
  });

  it("⑭ SAIN — index.html et le manifeste s'accordent sur la couleur de theme", () => {
    expect(INDEX_HTML).toContain('content="' + MANIFEST.theme_color + '"');
    expect(MANIFEST.background_color).toBe(MANIFEST.theme_color);
  });
});

// ---------------------------------------------------------------------------
//  ⑥ CE QUE LE BANC A VERIFIE ET TROUVE SAIN.
// ---------------------------------------------------------------------------
describe("R24 · SAIN — les gardes de la coquille qui tiennent", () => {
  it("⑮ une requete d'une AUTRE origine n'est jamais interceptee (Supabase passe)", async () => {
    let touche = 0;
    const sw = coquille(async () => { touche += 1; return antwort({}); });
    const res = await sw.feuere("fetch", { request: { url: "https://xyz.supabase.co/rest/v1/state", method: "GET" } });
    expect(res, "aucun respondWith pour une origine etrangere").toBeUndefined();
    expect(touche, "le worker n'a pas touche au reseau").toBe(0);
    expect(sw.inhalt(CACHE)).toEqual([]);
  });

  it("⑯ une ecriture (POST/PATCH/DELETE) n'est jamais interceptee ni mise en cache", async () => {
    const sw = coquille(async () => antwort({}));
    for (const m of ["POST", "PATCH", "DELETE", "PUT"]) {
      const res = await sw.feuere("fetch", { request: anfrage("/", m) });
      expect(res, m + " ne doit pas etre intercepte").toBeUndefined();
    }
    expect(sw.inhalt(CACHE)).toEqual([]);
  });

  it("⑰ la garde `fehlgeleitet` tient : du HTML rendu sous une URL `.js` n'entre PAS en cache", async () => {
    // Le fait du 08.08, cote ecriture — la partie qui, elle, est reparee.
    const sw = coquille(async () => antwort({ status: 200, typ: "text/html; charset=utf-8", koerper: "<!DOCTYPE html>" }));
    await sw.feuere("fetch", { request: anfrage("/assets/index-ALT.js") });
    expect(sw.inhalt(CACHE).map(([u]) => u)).not.toContain(abs("/assets/index-ALT.js"));
  });

  it("⑱ `activate` purge les caches d'une AUTRE version et garde le sien", async () => {
    const sw = coquille(async () => antwort({}));
    sw.setze("josan-cockpit-v1", "/vieux.js", antwort({}));
    sw.setze(CACHE, "/index.html", antwort({}));
    await sw.feuere("activate", {});
    expect(sw.cacheNamen()).toContain(CACHE);
    expect(sw.cacheNamen()).not.toContain("josan-cockpit-v1");
  });

  it("⑲ un cache etranger (une autre app du meme domaine) n'est PAS supprime", async () => {
    const sw = coquille(async () => antwort({}));
    sw.setze("fremde-app-v3", "/x", antwort({}));
    await sw.feuere("activate", {});
    expect(sw.cacheNamen(), "activate ne purge que le prefixe `josan-cockpit-`").toContain("fremde-app-v3");
  });

  it("⑳ le worker sait dire de quel build il vient (`build?`)", async () => {
    const sw = coquille(async () => antwort({}));
    let recu = null;
    await sw.feuere("message", { data: "build?", source: { postMessage: (m) => { recu = m; } } });
    expect(recu).toEqual({ sw: "__BUILD__", cache: CACHE });
  });
});
