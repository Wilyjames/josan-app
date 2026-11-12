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

  it("① une reponse 503 est ecrite dans le cache, et devient l'app hors ligne", async () => {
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

  it("② et le 503 mis en cache est SERVI ensuite, comme s'il etait l'app", async () => {
    // Suite du meme fait : le lendemain, le telephone est dans un tunnel.
    // `fetch` rejette, le repli `caches.match(req)` rendait la page d'erreur
    // d'hier — 200 pour le navigateur, cockpit mort pour l'homme. Rien, nulle
    // part, ne disait que ce qui s'affiche est un vieux 503.
    //
    // REPARE le 02.09.2026 (agents) : la premiere assertion de ce banc lisait
    // le DEFAUT (« le 503 d'hier est bien dans le cache — c'est le fait ① »).
    // Le fait ① etant repare a la racine — `sw.js` n'ecrit plus qu'une reponse
    // `ok` —, elle est retournee a la REGLE : rien d'hier n'est garde, donc
    // rien d'hier ne peut etre servi. Le jour 2 mesure ce qui compte encore :
    // hors ligne, la racine ne rend jamais le corps du 503.
    // Jour 1 — le serveur rend son 503 ; le worker ne le garde PAS.
    const jour1 = coquille(async () => antwort({ status: 503, typ: "text/html", koerper: "503" }));
    await jour1.feuere("fetch", { request: anfrage("/") });
    const cachee = jour1.inhalt(CACHE).find(([u]) => u === abs("/"));
    expect(cachee, "le 503 d'hier ne doit plus entrer dans le cache — c'est le fait ①").toBeUndefined();

    // Jour 2 — le telephone est dans un tunnel, le reseau rejette. Seule la
    // coquille precachee de la veille est la.
    sw = coquille(async () => { throw new TypeError("Failed to fetch"); });
    sw.setze(CACHE, "/index.html", antwort({ status: 200, typ: "text/html", koerper: "<!DOCTYPE html>" }));
    const res = await sw.feuere("fetch", { request: anfrage("/") });
    expect(res, "le repli hors ligne doit exister").toBeTruthy();
    const r = await res;
    expect(r && r.koerper, "hors ligne, l'app ne doit pas servir la page d'erreur d'hier").not.toBe("503");
  });

  it("③ le meme trou pour un 404 : un chunk disparu entre en cache sous son propre nom", async () => {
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
  it("④ hors ligne, un script absent ne recoit JAMAIS index.html — la jumelle en lecture de `fehlgeleitet`", async () => {
    // 02.09.2026 — decision de le propriétaire, les 245 : REPARE dans `public/sw.js`.
    // Le refutateur avait ecarte le fait au motif que l'effet etait
    // « transitoire, borne a la duree du hors-ligne » — il reconnaissait
    // pourtant que « le mecanisme decrit existe ». le propriétaire a tranche : la
    // garde `fehlgeleitet`, qui ne valait que pour l'ECRITURE, a desormais sa
    // JUMELLE EN LECTURE (`istDatei`). Le repli SPA ne sert plus que les
    // PAGES ; une URL de fichier absente du cache recoit un 504 honnete.
    // Scenario mesure : telephone hors ligne, l'onglet demande un chunk que
    // le cache n'a pas. Avant, il recevait `index.html` (200, text/html) sous
    // une URL `.js` — le navigateur refuse le module, ecran mort, sans un mot.
    const sw = coquille(async () => { throw new TypeError("Failed to fetch"); });
    sw.setze(CACHE, "/index.html", antwort({ status: 200, typ: "text/html", koerper: "<!DOCTYPE html>" }));
    const res = await sw.feuere("fetch", { request: anfrage("/assets/index-NEU.js") });
    const r = await res;
    const typ = r && r.headers.get("content-type");
    expect(typ, "un `.js` demande hors ligne ne doit jamais recevoir du text/html").not.toMatch(/text\/html/);
  });

  it("⑤ le repli ne s'applique plus a une IMAGE : la photo manquante ne devient pas une page HTML", async () => {
    // 02.09.2026 — decision de le propriétaire, les 245 : meme geste que ④. Avant, il
    // n'y avait AUCUN filtre sur la destination : `/foto-1234.png` absent du
    // cache rendait `index.html`. Une balise <img> affichait alors un cadre
    // casse, et une lecture de blob (export PDF, apercu de photo de chantier)
    // recevait du HTML la ou elle attend des octets d'image.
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
  it("⑥ un SEUL fichier manquant dans KERN annule TOUT le precache, sans un mot", async () => {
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

  it("⑧ SAIN — KERN precache la COQUILLE, jamais un fichier hache : c'est la regle, pas un oubli", () => {
    // POURQUOI CE TEST A CHANGE DE SENS (02.09.2026, les 245). Il accusait
    // KERN de ne contenir aucun script et concluait que « la promesse du
    // premier demarrage hors ligne n'est pas tenue ». La lecture etait fausse
    // sur deux points, et le code a donc ete laisse INTACT :
    //   1) le commentaire de `public/sw.js` dit « meme si la page n'a jamais
    //      ete REvisitee », pas « visitee ». La promesse est : apres UN
    //      chargement en ligne, plus besoin de revenir en ligne pour
    //      redemarrer. La phrase suivante — « les JS/CSS haches entrent dans
    //      le cache au premier chargement en ligne » — enonce la MEME regle,
    //      elle ne la dement pas ;
    //   2) mettre un `.js` en dur dans KERN serait meme une faute : les
    //      fichiers de build portent leur empreinte dans leur nom et changent
    //      a chaque deploiement. Une URL figee ici ferait echouer `addAll`
    //      (tout-ou-rien) au premier build suivant — zero entree en cache.
    // Ce que le banc fixe desormais : la coquille reste une coquille, et
    // c'est le handler `fetch` qui met les fichiers haches en cache.
    const m = SW_QUELLE.match(/const KERN\s*=\s*\[([\s\S]*?)\];/);
    expect(m, "KERN introuvable dans public/sw.js").toBeTruthy();
    expect(m[1], "aucune URL hachee ne doit etre figee dans le noyau precache")
      .not.toMatch(/\.(js|mjs|css)/);
    expect(m[1], "le noyau precache doit porter la page").toContain("/index.html");
    expect(SW_QUELLE, "les JS/CSS entrent par le handler fetch, pas par KERN")
      .toMatch(/c\.put\(req, copy\)/);
  });

  it("⑨ deux icones citees par index.html ne sont jamais precachees", () => {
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

  it("⑪ le paquet verifie par assetlinks est declare par la maison", () => {
    // 02.09.2026 — decision de le propriétaire, les 245 : REPARE dans
    // `public/manifest.webmanifest`. Le refutateur invoquait un CHOIX
    // DOCUMENTE — docs/AUTOPILOT/KONZEPT-V10.md §5.5 « Le paquet mobile » :
    // « L'application vit aussi en paquet Android (TWA, validé sur
    // téléphone) » — pour justifier qu'un paquet verifie par le .well-known
    // ne soit ecrit NULLE PART dans le depot. Ce choix est renverse : ce que
    // le domaine delegue, la maison le declare. Le manifeste porte desormais
    // `related_applications: [{ platform: "play", id: "de.josan_cockpit.twa" }]`.
    // A noter — `capacitor.config.json` l.2 (`de.josancockpit.app`) n'est PAS
    // un contre-exemple : c'est le bundle identifier iOS (package.json ne
    // porte que @capacitor/ios), et il ne peut par construction pas figurer
    // dans un assetlinks dont le namespace est "android_app".
    const paquet = ASSETLINKS[0].target.package_name;
    const declares = [CAPACITOR.appId, ...(MANIFEST.related_applications || []).map((a) => a.id)];
    expect(declares, "le paquet verifie doit exister quelque part dans la maison").toContain(paquet);
  });

  it("⑫ le manifeste declare l'application liee — l'installation web et l'app Android se connaissent", () => {
    // 02.09.2026 — decision de le propriétaire, les 245 : meme geste que ⑪. Sans
    // `related_applications`, Android ne savait pas que le site et l'app sont
    // la meme chose : l'utilisateur pouvait installer les DEUX et se retrouver
    // avec deux icones, deux sessions, deux etats hors ligne.
    // `prefer_related_applications` reste FAUX : on declare la parente, on ne
    // detourne pas l'installation web vers le magasin.
    expect(MANIFEST.related_applications, "manifest.webmanifest").toBeTruthy();
    expect(MANIFEST.related_applications.map((a) => a.platform)).toContain("play");
    expect(MANIFEST.prefer_related_applications, "l'installation web reste le chemin par defaut").toBe(false);
  });
});

// ---------------------------------------------------------------------------
//  ⑤ LA CLOCHE SUR LE TELEPHONE — LE LIEN PROFOND QUI SE PERD EN SILENCE.
// ---------------------------------------------------------------------------
describe("R24 · notificationclick — le lien profond promis par la notification", () => {
  const notif = (url) => ({
    notification: { close: () => {}, data: { url } },
  });

  it("㉑ si `navigate` echoue, le lien profond est perdu SANS trace et sans repli", async () => {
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
  it("⑬ le manifeste est fige en allemand pour une maison qui parle six langues", () => {
    // `manifest.webmanifest` l.2-4 et l.11 : `name`, `short_name`,
    // `description` en allemand, `"lang": "de"`. Un collegue turc ou roumain
    // qui installe l'app depuis son telephone en langue turque obtient une
    // icone nommee « Josan Cockpit — Einsatzplanung » et une fiche d'app en
    // allemand. REGLE : faut-il negocier le manifeste par `Accept-Language`,
    // ou assumer un nom de produit unique ? le propriétaire tranche.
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
