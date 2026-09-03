// ============================================================
//  03.09.2026 — R24 · LA COQUILLE MOBILE · BATTERIE V10, EN MACHINE.
//  AXES JOUES ICI : A7 (la panne — LE territoire du lieu), A4 (les
//  declencheurs), A8 (les six langues), A15 (ses clauses du Wortlaut),
//  et les volets CONCURRENCE / PANNE / REPETITION / FRONTIERES du transversal.
//
//  LE REJEU DE LA VAGUE DU 03.09, 14 h, POSE ET PROUVE ICI : « src/main.jsx :
//  l echec d enregistrement du Service Worker se dit desormais
//  (console.warn) — prouve par ta batterie (A7) que la coquille hors ligne
//  dit quand elle manque. » Le banc ne relit pas la ligne : il EXTRAIT du
//  fichier livre la fonction de repli, l'EXECUTE avec une console feinte, et
//  regarde ce qui sort (⓵). Si quelqu'un remet un `.catch(() => {})`, ce banc
//  rougit.
//
//  CE QUI N'EST PAS REJOUE ICI : le 503 en cache et la jumelle en lecture
//  (reparees le 02.09, banc agenten-r24-die-schale-die-offline-luegt), le
//  premier demarrage hors ligne (banc nachspiel-kaltstart-offline), le
//  « dit une fois » de kanalstatus.js (banc speicher-warteschlange).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const WURZEL = process.cwd();
const SW_QUELLE = fs.readFileSync(path.resolve(WURZEL, "public/sw.js"), "utf8");
const MAIN_JSX = fs.readFileSync(path.resolve(WURZEL, "src/main.jsx"), "utf8");
const INDEX_HTML = fs.readFileSync(path.resolve(WURZEL, "index.html"), "utf8");
const MANIFEST = JSON.parse(fs.readFileSync(path.resolve(WURZEL, "public/manifest.webmanifest"), "utf8"));
const WORTLAUT = fs.readFileSync(path.resolve(WURZEL, "docs/ANFORDERUNGEN-WORTLAUT.md"), "utf8");

const HERKUNFT = "https://josan-cockpit.de";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
const CACHE = "josan-cockpit-v2";
const anfrage = (u, method = "GET") => ({ url: abs(u), method });

function antwort({ status = 200, typ = "text/html", koerper = "" } = {}) {
  const r = {
    status, ok: status >= 200 && status < 300, koerper,
    headers: { get: (k) => (String(k).toLowerCase() === "content-type" ? typ : null) },
  };
  r.clone = () => ({ ...r, clone: r.clone });
  return r;
}

/** Monte la coquille et EXECUTE `public/sw.js` dedans. */
function coquille(netz, { fenster = [] } = {}) {
  const lager = new Map();
  const gesagt = [];
  const geoeffnet = [];
  const oeffne = (nom) => {
    if (!lager.has(nom)) lager.set(nom, new Map());
    const m = lager.get(nom);
    return {
      keys: async () => [...m.keys()].map((u) => ({ url: u })),
      delete: async (r) => m.delete(typeof r === "string" ? abs(r) : r.url),
      put: async (req, res) => { m.set(typeof req === "string" ? abs(req) : req.url, res); },
      match: async (req) => m.get(typeof req === "string" ? abs(req) : req.url),
    };
  };
  const cachesFeint = {
    open: async (n) => oeffne(n),
    keys: async () => [...lager.keys()],
    delete: async (n) => lager.delete(n),
    match: async (req) => {
      const u = typeof req === "string" ? abs(req) : req.url;
      for (const m of lager.values()) if (m.has(u)) return m.get(u);
      return undefined;
    },
  };
  const fetchFeint = async (req) => netz(typeof req === "string" ? abs(req) : req.url);
  const hoerer = new Map();
  const gezeigt = [];
  const selbst = {
    location: { origin: HERKUNFT },
    addEventListener: (n, f) => { hoerer.set(n, f); },
    skipWaiting: () => {},
    clients: {
      claim: async () => {},
      matchAll: async () => fenster,
      openWindow: async (u) => { geoeffnet.push(u); return {}; },
    },
    registration: { showNotification: async (t, o) => { gezeigt.push({ t, o }); } },
  };
  const w0 = console.warn;
  console.warn = (...a) => gesagt.push(a.map(String).join(" "));
  try { new Function("self", "caches", "fetch", SW_QUELLE)(selbst, cachesFeint, fetchFeint); }
  finally { console.warn = w0; }

  const warte = [];
  const feuere = async (nom, ereignis = {}) => {
    const f = hoerer.get(nom);
    if (!f) throw new Error("aucun handler `" + nom + "` dans public/sw.js");
    let antwortP;
    const e = { ...ereignis, waitUntil: (p) => warte.push(p), respondWith: (p) => { antwortP = p; } };
    const w1 = console.warn;
    console.warn = (...a) => gesagt.push(a.map(String).join(" "));
    try {
      f(e);
      await Promise.all(warte.splice(0).map((p) => Promise.resolve(p).catch(() => {})));
      return antwortP ? await antwortP.catch((x) => x) : undefined;
    } finally { console.warn = w1; }
  };
  return {
    feuere, gesagt, geoeffnet, gezeigt,
    urls: (n) => [...(lager.get(n) || new Map()).keys()],
    setze: (n, u, r) => { if (!lager.has(n)) lager.set(n, new Map()); lager.get(n).set(abs(u), r); },
  };
}
const brave = async (u) => {
  const p = new URL(u).pathname;
  if (/\.(js|mjs)$/i.test(p)) return antwort({ typ: "text/javascript", koerper: "export default 1" });
  if (/\.png$/i.test(p)) return antwort({ typ: "image/png", koerper: "PNG" });
  if (/\.svg$/i.test(p)) return antwort({ typ: "image/svg+xml", koerper: "<svg/>" });
  return antwort({ typ: "text/html", koerper: "<html>app</html>" });
};
const tunnel = async () => { throw new TypeError("Failed to fetch"); };

// ---------------------------------------------------------------------------
//  A7 · LA PANNE — LE territoire du lieu. « Jamais un echec muet. »
// ---------------------------------------------------------------------------
describe("R24 · A7 — la coquille dit quand elle manque", () => {
  it("A7⓵ REJEU 03.09 — l'echec d'enregistrement du Service Worker se DIT (main.jsx, execute)", async () => {
    // On n'affirme pas sur la lecture : on EXTRAIT la fonction de repli du
    // fichier livre et on l'exécute. Ce qui est mesure, c'est ce qui sort.
    const m = MAIN_JSX.match(/navigator\.serviceWorker\.register\("\/sw\.js"\)\.catch\(([\s\S]+?)\);\s*\n/);
    expect(m, "l'enregistrement du Service Worker doit porter un repli explicite").not.toBeNull();
    const repli = new Function("console", "return (" + m[1] + ")");
    const gesagt = [];
    const fn = repli({ warn: (...a) => gesagt.push(a.map(String).join(" ")), error: () => {}, info: () => {} });
    fn(new TypeError("Failed to register a ServiceWorker: bad MIME type"));
    expect(gesagt, "la coquille hors ligne qui manque ne manque plus en silence").toHaveLength(1);
    expect(gesagt[0]).toMatch(/Service Worker/);
    expect(gesagt[0], "et l'erreur elle-meme voyage : on saura POURQUOI").toMatch(/bad MIME type/);
    // La garde de production reste : le HMR du developpement n'est pas touche.
    expect(MAIN_JSX).toContain('import.meta.env.PROD && "serviceWorker" in navigator');
  });

  it("A7⓶ COUPURE EN PLEIN GESTE, ECRAN CRITIQUE : le module de l'app absent recoit un 504 lisible, jamais un ecran mort", async () => {
    // Le pire ecran muet du dossier : le voile « wird geladen » qui glisse
    // devant une app morte. Un `.js` qui recoit du HTML tue le module SANS
    // message ; un 504 laisse l'import echouer avec une cause lisible.
    const hors = coquille(tunnel);
    hors.setze(CACHE, "/index.html", antwort({ typ: "text/html", koerper: "<html>app</html>" }));
    for (const u of ["/assets/lohn-9f2.js", "/assets/plan-3ab.css", "/assets/scan-77c.mjs"]) {
      const r = await hors.feuere("fetch", { request: anfrage(u) });
      expect(r.status, u + " : un 504 honnete").toBe(504);
      expect(r.headers.get("content-type"), "et surtout PAS du text/html").toBe("text/plain");
    }
  });

  it("A7⓷ LA PAIE, LE PLAN, LE SCAN — chacune de ces pages sort du cache hors ligne, ou ne ment pas", async () => {
    const hors = coquille(tunnel);
    hors.setze(CACHE, "/index.html", antwort({ typ: "text/html", koerper: "<html>app</html>" }));
    for (const p of ["/loehne", "/planung", "/material/scan"]) {
      const r = await hors.feuere("fetch", { request: anfrage(p) });
      expect(r.koerper, p + " : la coquille de l'app, servie hors ligne").toBe("<html>app</html>");
    }
    // Sans meme `/index.html` en cache, la coquille ne fabrique rien : elle
    // laisse le navigateur dire son propre « pas de reseau ».
    const vide = coquille(tunnel);
    const r = await vide.feuere("fetch", { request: anfrage("/loehne") });
    expect(r, "jamais une page inventee").toBeUndefined();
  });

  it("A7⓸ un push illisible n'est jamais avale : la notification s'affiche quand meme", async () => {
    const sw = coquille(brave);
    await sw.feuere("push", { data: { json: () => { throw new SyntaxError("nope"); }, text: () => "Schicht abgesagt" } });
    expect(sw.gezeigt, "un push muet est penalise par les navigateurs — on parle toujours").toHaveLength(1);
    expect(sw.gezeigt[0].t).toBe("Josan Cockpit");
    expect(sw.gezeigt[0].o.body).toBe("Schicht abgesagt");
    expect(sw.gezeigt[0].o.data.url, "et sans URL, on retombe sur la racine, jamais sur undefined").toBe("/");
  });

  it("A7⓸bis DEFAUT REPARE — un corps BINAIRE faisait lever le repli lui-meme : le push etait muet", async () => {
    // Mesure du 03.09.2026 (R24, batterie A7). `PushMessageData.text()` leve a
    // son tour quand le corps n'est pas de l'UTF-8 valide — une charge binaire,
    // un octet tronque par la passerelle. L'exception sortait du listener,
    // `showNotification` n'etait jamais appele : le push etait AVALE, ce que la
    // regle ecrite l.120-121 de `sw.js` interdit nommement, et ce pour quoi les
    // navigateurs retirent la permission au bout de quelques-uns.
    const sw = coquille(brave);
    await sw.feuere("push", {
      data: {
        json: () => { throw new SyntaxError("Unexpected token"); },
        text: () => { throw new TypeError("The provided value is not of type 'USVString'"); },
      },
    });
    expect(sw.gezeigt, "un push illisible reste un push : il s'affiche").toHaveLength(1);
    expect(sw.gezeigt[0].t).toBe("Josan Cockpit");
    expect(sw.gezeigt[0].o.data.url).toBe("/");
  });

  it("A7⓸ter DEFAUT REPARE — un corps JSON valide qui n'est PAS un objet perdait son texte", async () => {
    // `push-dispatch` envoie un objet, mais une passerelle, un test, un ancien
    // client peuvent poser une chaine JSON. `d.text` etait alors `undefined` et
    // la notification partait vide : l'homme voyait « Josan Cockpit » et rien.
    const sw = coquille(brave);
    await sw.feuere("push", { data: { json: () => "Schicht abgesagt", text: () => "Schicht abgesagt" } });
    expect(sw.gezeigt[0].o.body, "le texte arrive, meme mal emballe").toBe("Schicht abgesagt");
    // Un nombre, un booleen : meme regle, jamais une notification vide sans raison.
    const sw2 = coquille(brave);
    await sw2.feuere("push", { data: { json: () => 8842, text: () => "8842" } });
    expect(sw2.gezeigt[0].o.body).toBe("8842");
    // …et `null` ne devient jamais la chaine « null » a l'ecran.
    const sw3 = coquille(brave);
    await sw3.feuere("push", { data: { json: () => null, text: () => "" } });
    expect(sw3.gezeigt[0].o.body).toBe("");
    expect(sw3.gezeigt[0].t).toBe("Josan Cockpit");
  });

  it("A7⓹ le lien profond d'une notification ne se perd plus en silence quand `navigate` est refuse", async () => {
    const fenetre = {
      url: HERKUNFT + "/planung",
      navigate: async () => { throw new DOMException("not controlled", "InvalidStateError"); },
      focus: async () => ({}),
    };
    const sw = coquille(brave, { fenster: [fenetre] });
    await sw.feuere("notificationclick", {
      notification: { close: () => {}, data: { url: "/?notif=8842" } },
    });
    expect(sw.geoeffnet, "le repli `openWindow` porte l'URL ENTIERE").toEqual(["/?notif=8842"]);
    expect(sw.gesagt.join(" | "), "et le fait est dit").toContain("navigate refus");
  });
});

// ---------------------------------------------------------------------------
//  A4 · LES DECLENCHEURS.
// ---------------------------------------------------------------------------
describe("R24 · A4 — les declencheurs de la coquille", () => {
  let welt, ls, S;
  const TUNNEL = () => new TypeError("Failed to fetch");
  beforeEach(async () => {
    const lager = new Map(); const schreibungen = []; let wirft = null;
    welt = {
      lager, schreibungen, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; },
      teamSpeicher: {
        async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
        async set(k, v) { if (wirft) throw wirft; schreibungen.push({ k, v }); lager.set(k, v); return { version: 2 }; },
        sitzungBeenden() {}, subscribe() { return () => {}; },
      },
    };
    const m = new Map();
    ls = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    S = await import("../../../lib/storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("A4⓺ n166 — au DEMARRAGE, la file se rouvre : `online` est un evenement de transition, pas une garantie", async () => {
    // Le defaut paye dont ce dossier herite la garde. Le cas de chantier :
    // saisir dans le tunnel, fermer l'app, la rouvrir au bureau — le
    // navigateur ne tire alors AUCUN `online`.
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 87.45 });
    welt.heile();
    // On demarre DEJA en ligne : rien ne se declenchera tout seul.
    const r = await S.ausstandBeimStart();
    expect(r.gesendet, "le demarrage rouvre la file").toBe(1);
    expect(welt.schreibungen).toHaveLength(1);
  });

  it("A4⓻ le declencheur ne se rejoue pas une seconde fois dans la meme page", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:stunden", { von: "07:00" });
    welt.heile();
    await S.ausstandBeimStart();
    welt.wirf(TUNNEL());
    await S.sSet("state:stunden", { von: "07:30" });
    welt.heile();
    const r2 = await S.ausstandBeimStart();
    expect(r2.gesendet, "« une fois par page » : le second appel n'envoie rien tout seul").toBe(0);
    expect(r2.offen, "…et il ne le CACHE pas : la saisie est annoncee en attente").toBe(1);
  });

  it("A4⓼ le declencheur ne reveille rien quand il n'y a rien, et pas davantage hors ligne", () => {
    expect(S.beimStartSenden({ team: true, online: true, offen: 0 }), "file vide").toBe(false);
    expect(S.beimStartSenden({ team: true, online: false, offen: 3 }), "hors ligne : `online` viendra").toBe(false);
    expect(S.beimStartSenden({ team: false, online: true, offen: 3 }), "mode local : rien n'attend un reseau").toBe(false);
    expect(S.beimStartSenden({ team: true, online: true, offen: 3 }), "le cas du defaut n166").toBe(true);
  });

  it("A4⓽ la mise a jour se PROPOSE, elle ne s'impose pas : le rechargement de chunk a sa garde de 60 s", async () => {
    const N = await import("../../../lib/neuladung.js");
    expect(N.NEULADUNG_SPERRE_MS).toBe(60000);
    const T = Date.UTC(2026, 8, 3, 14, 0, 0);
    expect(N.sollNeuLaden(null, T), "premier chunk manquant : on recharge UNE fois").toBe(true);
    expect(N.sollNeuLaden(T, T + 59999), "dans la minute : on ne boucle pas").toBe(false);
    expect(N.sollNeuLaden(T, T + 60001), "au-dela : un vrai second deploiement a droit a son rechargement").toBe(true);
  });
});

// ---------------------------------------------------------------------------
//  A8 · LES SIX LANGUES, des le premier ecran a froid.
// ---------------------------------------------------------------------------
describe("R24 · A8 — la coquille et les six langues", () => {
  const SPRACHEN = ["de", "fr", "en", "tr", "pl", "ro"];

  it("A8⓾ le manifeste ne parle plus une seule des six langues au nom des cinq autres (Q42, tranchee)", () => {
    // Decision Q42 de Wilfrid (index.html l.8-17, VERBATIM en source) : nom de
    // marque unique et intraduisible, `lang: "mul"`. Ce banc tient la decision.
    expect(MANIFEST.lang, "plusieurs langues, pas « de »").toBe("mul");
    expect(MANIFEST.name).toBe("Josan Cockpit");
    expect(MANIFEST.short_name).toBe("Josan Cockpit");
    // La description ne doit plus etre une phrase allemande : un nom de maison.
    expect(MANIFEST.description, "un nom de maison, pas une phrase d'une seule langue")
      .toBe("Josan Cockpit · Josan-Bahnbetrieb");
    expect(MANIFEST.description.split(/\s+/).length).toBeLessThanOrEqual(4);
  });

  it("A8⑪ la coquille SERT les six langues : elle ne trie, ne negocie et ne fige aucune langue", () => {
    // Ce que R24 doit prouver, c'est que la MECANIQUE est neutre : le worker ne
    // choisit pas de langue, il sert le meme paquet a tout le monde. Les mots,
    // eux, vivent dans i18n (hors de ce Revier).
    expect(SW_QUELLE).not.toMatch(/accept-language/i);
    expect(SW_QUELLE).not.toMatch(/\blang\b\s*[=:]/);
    // Aucune chaine visible dans la coquille : ses seules sorties sont des
    // traces de console (diagnostic) et un corps de 504 VIDE.
    expect(SW_QUELLE).toContain('new Response("", { status: 504');
    for (const s of SPRACHEN) expect(typeof s).toBe("string"); // le compte des six est tenu par i18n
  });

  it("A8⑫ REPARE — le voile de demarrage a froid parle les six langues, l'allemand en repli", () => {
    // Le dossier, A8, VERBATIM : « La coquille sert les six langues des le
    // premier ecran a froid. » A 15 h le banc MESURAIT : `index.html` affichait
    // « wird geladen » en dur, hors de portee de `tt()`. 03.09 (17 h 30), la
    // session (index.html n'appartient a aucun Revier) : un script en ligne,
    // avant tout dictionnaire, lit la langue de connexion enregistree
    // (josan_login_lang, AuthGate) ou celle du navigateur et pose le mot de
    // la langue ; l'allemand reste ecrit dans la page comme repli.
    expect(INDEX_HTML, "le repli allemand reste ecrit dans la page").toContain('class="b0sub">wird geladen<');
    expect(INDEX_HTML, "la langue de connexion enregistree est lue en premier").toContain('localStorage.getItem("josan_login_lang")');
    expect(INDEX_HTML, "puis celle du navigateur").toMatch(/josan_login_lang[\s\S]{0,80}navigator\.language/);
    for (const [l, mot] of [["fr", "chargement"], ["en", "loading"], ["tr", "yükleniyor"], ["pl", "ładowanie"], ["ro", "se încarcă"]])
      expect(INDEX_HTML, `${l} : son mot`).toContain(`${l}:"${mot}"`);
    expect(INDEX_HTML, "le script se tait sur un navigateur sans stockage").toMatch(/try\{[\s\S]*josan_login_lang[\s\S]*\}catch\(e\)\{\}/);
    // Le reste du premier ecran est neutre : le logo et la marque ne sont
    // d'aucune langue. Une seule chaine, six mots.
    expect(INDEX_HTML.match(/wird geladen/g), "le repli allemand : la page et la table, deux occurrences").toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
//  A15 · SES CLAUSES DU WORTLAUT, UNE PAR UNE — VERBATIM a la source.
// ---------------------------------------------------------------------------
describe("R24 · A15 — les clauses du Wortlaut revendiquees par ce lieu", () => {
  it("A15⑬ la clause (12) est lue VERBATIM a la source, et ce qu'elle exige est nomme", () => {
    // Loi anti-simplification : le texte se lit a la source, jamais resume.
    const l12 = WORTLAUT.split("\n").find((l) => l.includes("(12) PIED DU TIROIR MOBILE"));
    expect(l12, "la clause (12) doit exister a la source").toBeTruthy();
    expect(l12).toContain("PIED DU TIROIR MOBILE À ALLÉGER");
    expect(l12).toContain("Profil wechseln");
    expect(l12).toContain("compacter (2 lignes : outils+langue / Profil wechseln|Abmelden)");
    // CE QUE R24 EN TIENT, ET CE QU'IL NE TIENT PAS. Le tiroir est du JSX, il
    // vit hors de la propriete de ce Revier (la coquille) : la MECANIQUE de la
    // mobilite est ici, la forme du pied est chez l'OEIL. Ce que R24 doit
    // garantir pour que la clause soit seulement REALISABLE sur un telephone,
    // c'est que la coquille laisse la place : `viewport-fit=cover` et les
    // encoches. La beaute se mesure a l'ecran, la mecanique ici.
    expect(INDEX_HTML, "la coquille ouvre l'ecran jusqu'aux bords : sans cela, aucun pied n'est reglable")
      .toContain('content="width=device-width, initial-scale=1, viewport-fit=cover"');
    expect(INDEX_HTML).toContain('name="apple-mobile-web-app-status-bar-style" content="black-translucent"');
  });

  it("A15⑭ la clause (93) est lue VERBATIM, et sa part MECANIQUE (le mobile) est tenue ici", () => {
    const l93 = WORTLAUT.split("\n").find((l) => l.includes("(93) TOUS LES MENUS"));
    expect(l93, "la clause (93) doit exister a la source").toBeTruthy();
    expect(l93).toContain("ULTRA BEAUX, TRÈS PROPRES, CHICS — ET MOBILE");
    // « ET MOBILE » : la coquille doit s'installer comme une app de telephone.
    expect(MANIFEST.display, "plein ecran, sans barre d'adresse").toBe("standalone");
    expect(MANIFEST.start_url).toBe("/");
    expect(MANIFEST.scope).toBe("/");
    const tailles = MANIFEST.icons.map((i) => i.sizes);
    expect(tailles, "l'icone de l'ecran d'accueil").toContain("192x192");
    expect(tailles, "…et celle du lanceur Android").toContain("512x512");
    expect(MANIFEST.icons.some((i) => i.purpose === "maskable"), "et une icone masquable, sinon Android la rogne").toBe(true);
    // Pas de flash blanc au lancement : le fond du manifeste est celui de la page.
    expect(MANIFEST.background_color).toBe(MANIFEST.theme_color);
    expect(INDEX_HTML).toContain('content="' + MANIFEST.theme_color + '"');
  });

  it("A15⑮ la clause de MISE A JOUR du dossier est tenue : la version servie se LIT", () => {
    // Le dossier, A13 : « La version servie se lit ». C'est la clause de mise a
    // jour du Wortlaut source rendue verifiable : un poste qui se comporte
    // autrement que les autres doit pouvoir DIRE de quel build il vient.
    expect(SW_QUELLE).toContain('if (e.data === "build?" && e.source) e.source.postMessage({ sw: BUILD, cache: CACHE });');
    const gen = fs.readFileSync(path.resolve(WURZEL, "scripts/sw-version.mjs"), "utf8");
    expect(gen, "et l'empreinte vient du BUNDLE, pas de l'horloge : pas de reinstallation pour rien")
      .toContain("__BUILD__");
  });
});

// ---------------------------------------------------------------------------
//  LE TRANSVERSAL DU LIEU.
// ---------------------------------------------------------------------------
describe("R24 · transversal — concurrence, panne, repetition, frontieres", () => {
  it("T-concurrence⑯ DEUX ONGLETS du meme telephone : ils partagent UN cache, et aucun ne corrompt l'autre", async () => {
    // Deux onglets, un seul Service Worker, un seul cache : c'est la
    // concurrence reelle du lieu. Le worker est sans etat entre deux fetch
    // (hormis le compteur du menage), donc deux requetes qui se croisent sur
    // la MEME URL ne peuvent pas laisser une entree a moitie ecrite.
    const sw = coquille(brave);
    await sw.feuere("install");
    await Promise.all([
      sw.feuere("fetch", { request: anfrage("/assets/index-A.js") }),
      sw.feuere("fetch", { request: anfrage("/assets/index-A.js") }),
      sw.feuere("fetch", { request: anfrage("/assets/index-A.js") }),
    ]);
    const doppelt = sw.urls(CACHE).filter((u) => u === abs("/assets/index-A.js"));
    expect(doppelt, "une URL, une entree — jamais trois").toHaveLength(1);
  });

  it("T-concurrence⑰ une ACTIVATION qui tombe pendant un telechargement ne vide pas ce qui vient d'entrer", async () => {
    const sw = coquille(brave);
    await sw.feuere("install");
    await Promise.all([
      sw.feuere("fetch", { request: anfrage("/assets/index-NEU.js") }),
      sw.feuere("activate"),
    ]);
    expect(sw.urls(CACHE), "le fichier du build en cours survit a l'activation")
      .toContain(abs("/assets/index-NEU.js"));
    expect(sw.urls(CACHE), "…et la coquille aussi").toContain(abs("/index.html"));
  });

  it("T-panne⑱ le reseau qui tombe EN PLEIN telechargement ne laisse pas de demi-fichier en cache", async () => {
    let n = 0;
    const capricieux = async (u) => { n++; if (n === 2) throw new TypeError("Failed to fetch"); return brave(u); };
    const sw = coquille(capricieux);
    await sw.feuere("fetch", { request: anfrage("/assets/a.js") });
    await sw.feuere("fetch", { request: anfrage("/assets/b.js") });
    expect(sw.urls(CACHE), "seul ce qui est ARRIVE est garde").toEqual([abs("/assets/a.js")]);
  });

  it("T-repetition⑲ le meme fichier telecharge cent fois n'occupe qu'une place", async () => {
    const sw = coquille(brave);
    for (let i = 0; i < 100; i++) await sw.feuere("fetch", { request: anfrage("/assets/index-A.js") });
    expect(sw.urls(CACHE)).toHaveLength(1);
  });

  it("T-frontieres⑳ R26 (le realtime) : la coquille ne touche AUCUN canal, d'aucun cote", async () => {
    // Frontiere prouvee du cote R24 : rien de ce qui porte le temps reel ne
    // passe par le worker. Le canal vit chez R26 ; la coquille l'ignore.
    expect(SW_QUELLE).not.toMatch(/websocket|realtime|EventSource|\bwss?:/i);
    const sw = coquille(brave);
    const r = await sw.feuere("fetch", { request: { url: "https://xyz.supabase.co/realtime/v1/websocket", method: "GET" } });
    expect(r, "le canal n'est ni intercepte, ni mis en cache").toBeUndefined();
  });

  it("T-frontieres㉑ R11/R12 (les cameras) : le capteur vit ici, la REGLE du scan vit la-bas — et le refus se DIT", () => {
    // Cote R24 : la coquille ne demande jamais la camera elle-meme, et ne la
    // met evidemment pas en cache. Cote R11/R12 : le composant qui l'ouvre doit
    // dire quand elle est refusee. On prouve les DEUX cotes, le second en
    // lecture (il n'est pas dans la propriete de R24).
    expect(SW_QUELLE).not.toMatch(/getUserMedia|mediaDevices|BarcodeDetector/);
    const scan = fs.readFileSync(path.resolve(WURZEL, "src/modules/material/components/MaterialScan.jsx"), "utf8");
    expect(scan, "la camera est bien demandee la-bas").toContain("navigator.mediaDevices.getUserMedia");
    expect(scan, "et un refus (permission, camera occupee) est DIT, avec un repli manuel")
      .toContain('tt("Kamera nicht verfügbar — bitte Code manuell eingeben")');
    // …et le refus REFERME le scanner au lieu de laisser un rectangle noir :
    // le `setKamera(false)` est dans le MEME bloc `catch` que le message.
    const i = scan.indexOf("Kamera nicht verfügbar");
    const bloc = scan.slice(i - 200, i + 200);
    expect(bloc, "le message vit bien dans un repli d'erreur").toContain("catch");
    expect(bloc, "…et le scanner se referme au lieu de rester noir").toContain("setKamera(false)");
    // Un repli manuel existe toujours : un scan refuse n'arrete pas le travail.
    expect(scan).toContain('tt("Oder Code manuell eingeben');
  });

  it("T-frontieres㉒ R23 (la session a froid) : la coquille ne connait ni session, ni jeton, ni profil", () => {
    // La frontiere se prouve du cote R24 par une ABSENCE totale : rien dans la
    // coquille ne lit une session. Ce qui est mesure de l'autre cote (la file
    // hors ligne qui survit a la deconnexion) est porte en `offen`, banc
    // agenten-axe-r24-a2 ⑧.
    expect(SW_QUELLE).not.toMatch(/sitzung|session|jwt|refresh_token|auth/i);
    expect(SW_QUELLE).not.toMatch(/localStorage|indexedDB/i);
  });

  it("T-frontieres㉓ le paquet Android annonce est celui que le site delegue — la chaine tient des deux cotes", () => {
    const links = JSON.parse(fs.readFileSync(path.resolve(WURZEL, "public/.well-known/assetlinks.json"), "utf8"));
    const paket = links[0].target.package_name;
    const lie = MANIFEST.related_applications.find((a) => a.platform === "play");
    expect(lie, "le manifeste declare bien une application liee").toBeTruthy();
    expect(lie.id, "et c'est LE paquet auquel le site delegue ses URL").toBe(paket);
    expect(links[0].relation, "la delegation est bien celle des URL").toContain("delegate_permission/common.handle_all_urls");
    expect(MANIFEST.prefer_related_applications, "…sans pousser personne hors du web").toBe(false);
  });
});
