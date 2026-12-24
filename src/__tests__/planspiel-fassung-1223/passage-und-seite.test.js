// ============================================================
//  PLANSPIEL-FASSUNG 1223 — ce qui entoure la page statique « /planspiel-fassung/ » et son passage « /planspiel-fassung-laden ».
//   A · la règle de l'accueil (lib/startAnsicht.js) : le passage n'est jamais ramené à « / » (liste FERMÉE, une entrée) ;
//       toute vue le reste, comme hier ;
//   B · la route (src/router.jsx) : dédiée, AU-DESSUS du catch-all, chargée par faul() (jamais un lazy nu) ;
//   C · le service worker (public/sw.js) : la page est une vraie page de public/ (EIGENE_SEITEN) ; elle ATTEND LE RÉSEAU
//       (aucune coquille à l'échéance) ; réseau tombé : sa propre copie d'abord, la coquille ensuite ; ses fichiers ne
//       reçoivent jamais la coquille et partent du cache à chaque nouveau build ; les autres pages gardent l'échéance d'hier ;
//   D · les en-têtes (public/_headers) : cache long pour les seuls fichiers à empreinte, la page et version.json revalidés,
//       aucune règle ne recouvre l'autre, le bloc de sécurité « /* » intact (aucun script en ligne, pas d'iframe) ;
//   E · la page livrée (public/planspiel-fassung/) : aucun script en ligne, aucun gestionnaire en ligne, des fichiers à empreinte,
//       version.json lisible ; rien n'y est écrit en dur dans le dépôt (le dossier est recopié à chaque version).
//  Aucune donnée réelle.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { DURCHGAENGE, istDurchgang, startseiteZiel, zurStartseite, startWaechter, istStartseite } from "../../lib/startAnsicht.js";

const W = process.cwd();
const lies = (p) => fs.readFileSync(path.resolve(W, p), "utf8");
const ohneKommentare = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const PASSAGE = "/planspiel-fassung-laden";
const SEITEN = ["/planspiel-fassung", "/planspiel-fassung/", "/planspiel-fassung/index.html"];
// Des noms de la FORME livrée, empreinte inventée : le dossier est recopié à chaque version, aucun vrai nom n'est écrit ici.
const MIT_ABDRUCK = ["ps-0a1b2c3d.js", "ps-0a1b2c3d.css", "kern-0a1b2c3d.js", "stadt-0a1b2c3d.webp", "umland-0a1b2c3d.webp"].map((f) => "/planspiel-fassung/" + f);

afterEach(() => { vi.useRealTimers(); });

describe("A · la règle de l'accueil laisse passer le passage, et lui seul", () => {
  const fenster = (pfad, search = "", hash = "") => { const z = []; return { z, location: { pathname: pfad, search, hash }, history: { replaceState: (a, b, u) => z.push(u) } }; };
  it("la liste est fermée : une entrée", () => {
    expect([...DURCHGAENGE]).toEqual([PASSAGE]);
    expect(Object.isFrozen(DURCHGAENGE)).toBe(true);
  });
  it("le passage (avec ou sans barre finale) ; rien d'autre", () => {
    expect(istDurchgang(PASSAGE)).toBe(true);
    expect(istDurchgang(PASSAGE + "/")).toBe(true);
    for (const p of ["/", "", null, undefined, "/planspiel-fassung/", "/planspiel-fassung", PASSAGE + "/x", PASSAGE + "x", "/x" + PASSAGE, "/plan/kw45-2026", "/PLANSPIEL-FASSUNG-LADEN"]) expect(istDurchgang(p)).toBe(false);
    expect(istStartseite(PASSAGE)).toBe(false);
  });
  it("le chemin du passage n'est pas réécrit ; son code reste dans l'adresse", () => {
    expect(startseiteZiel({ pfad: PASSAGE, search: "?code=0a1b2c3d" })).toBe(null);
    const f = fenster(PASSAGE, "?code=0a1b2c3d");
    expect(zurStartseite({ fenster: f, art: null })).toBe(false);
    expect(f.z).toEqual([]);
    const w = startWaechter();
    expect(w.beimStart({ fenster: f, art: null })).toBe(false);
    expect(w.beiAnmeldung("konto-1", { fenster: f, art: null })).toBe(false);
    expect(w.beiAbmeldung({ fenster: f, art: null })).toBe(false);
    expect(f.z).toEqual([]);
  });
  it("une vue reste ramenée à l'accueil, query et hash gardés (la règle d'hier)", () => {
    expect(startseiteZiel({ pfad: "/plan/kw45-2026/kasten-3", search: "?a=1", hash: "#x" })).toBe("/?a=1#x");
    expect(startseiteZiel({ pfad: "/planspiel-fassung/" })).toBe("/");   // la page statique n'est pas une route de l'app : si la coquille y démarre, elle retombe sur l'accueil
    const f = fenster("/loehne");
    expect(startWaechter().beimStart({ fenster: f, art: null })).toBe(true);
    expect(f.z).toEqual(["/"]);
  });
});

describe("B · la route dédiée", () => {
  const R = ohneKommentare(lies("src/router.jsx"));
  it("au-dessus du catch-all, chargée par faul(), sans lazy nu", () => {
    expect(R).toContain('const PlanspielFassungLaden = faul(() => import("./modules/planspielFassung/Laden.jsx"), { still: true });');
    expect(R).toContain('<Route path="/planspiel-fassung-laden" element={<PlanspielFassungLaden />} />');
    expect(R.indexOf('path="/planspiel-fassung-laden"')).toBeGreaterThan(-1);
    expect(R.indexOf('path="/planspiel-fassung-laden"')).toBeLessThan(R.indexOf('<Route path="*" element={legacy} />'));
    expect(R).not.toMatch(/\blazy\s*\(/);
    expect((R.match(/<Route /g) || [])).toHaveLength(2);
  });
  it("le chemin de la route est celui de la règle de l'accueil et du contrat", async () => {
    const { FASSUNG_LADEN } = await import("../../modules/planspielFassung/laden.js");
    expect(FASSUNG_LADEN).toBe(PASSAGE);
    expect([...DURCHGAENGE]).toEqual([FASSUNG_LADEN]);
  });
});

// ---------- C : le service worker, joué dans un faux navigateur (même technique que o01-assets-cache-zuerst-seite-mit-frist) ----------
const SW = lies("public/sw.js");
const FRIST = Number((SW.match(/const NETZ_FRIST_MS\s*=\s*(\d+)/) || [])[1]);
const HERKUNFT = "https://josan-cockpit.de";
const abs = (u) => new URL(String(u), HERKUNFT + "/").href;
const ohneSuche = (u) => { const x = new URL(u); x.search = ""; return x.href; };
const CACHE = "josan-cockpit-v2";
function antwort({ status = 200, typ = "text/html", koerper = "" } = {}) {
  const r = { status, ok: status >= 200 && status < 300, koerper, headers: { get: (k) => (String(k).toLowerCase() === "content-type" ? typ : null) } };
  r.clone = () => ({ ...r, clone: r.clone });
  return r;
}
function coquille(netz) {
  const lager = new Map(); const aufrufe = [];
  const oeffne = (n) => { if (!lager.has(n)) lager.set(n, new Map()); const m = lager.get(n);
    return { keys: async () => [...m.keys()].map((u) => ({ url: u })), delete: async (r) => m.delete(typeof r === "string" ? abs(r) : r.url), put: async (req, res) => { m.set(typeof req === "string" ? abs(req) : req.url, res); } }; };
  const cachesFeint = { open: async (n) => oeffne(n), keys: async () => [...lager.keys()], delete: async (n) => lager.delete(n),
    match: async (req, opt) => {
      const u = typeof req === "string" ? abs(req) : req.url;
      for (const m of lager.values()) {
        if (m.has(u)) return m.get(u);
        if (opt && opt.ignoreSearch) for (const [k, v] of m) if (ohneSuche(k) === ohneSuche(u)) return v;
      }
      return undefined;
    } };
  const fetchFeint = (req) => { const u = typeof req === "string" ? abs(req) : req.url; aufrufe.push(u); return netz(u); };
  const hoerer = new Map();
  const selbst = { location: { origin: HERKUNFT }, addEventListener: (n, f) => { hoerer.set(n, f); }, skipWaiting: () => {}, clients: { claim: async () => {}, matchAll: async () => [] } };
  new Function("self", "caches", "fetch", SW)(selbst, cachesFeint, fetchFeint);
  const holen = (anfrage) => { let p; hoerer.get("fetch")({ request: anfrage, waitUntil: () => {}, respondWith: (x) => { p = x; } }); return p; };
  const aktivieren = async () => { const p = []; hoerer.get("activate")({ waitUntil: (x) => { p.push(x); } }); await Promise.all(p); };
  return { holen, aktivieren, aufrufe, setze: (u, r) => { if (!lager.has(CACHE)) lager.set(CACHE, new Map()); lager.get(CACHE).set(abs(u), r); }, hat: (u) => (lager.get(CACHE) || new Map()).has(abs(u)) };
}
const anfrage = (u) => ({ url: abs(u), method: "GET", headers: { get: () => null } });
const SCHALE = () => antwort({ koerper: "COQUILLE DE L'APP" });
const SEITE = () => antwort({ koerper: "PAGE PLANSPIEL-FASSUNG" });

describe("C · le service worker et la page", () => {
  const liste = (name) => JSON.parse((new RegExp("const " + name + " = new Set\\((\\[[^\\]]*\\])\\);").exec(SW) || [])[1] || "null");
  it("la page est une vraie page de public/, et elle attend le réseau : les trois mêmes adresses", () => {
    for (const u of SEITEN) expect(liste("EIGENE_SEITEN")).toContain(u);
    expect(liste("SEITEN_OHNE_FRIST")).toEqual(SEITEN);
    for (const u of ["/", "/index.html", "/datenschutz", "/download/", PASSAGE]) expect(liste("SEITEN_OHNE_FRIST")).not.toContain(u);
    expect(liste("EIGENE_SEITEN")).not.toContain(PASSAGE);   // le passage est une route de l'app : la coquille le sert
    expect(FRIST).toBeGreaterThan(0);
  });
  it("réseau présent : la page du réseau ; elle n'est PAS rangée comme coquille", async () => {
    const sw = coquille(async () => SEITE());
    sw.setze("/index.html", SCHALE());
    const r = await sw.holen(anfrage("/planspiel-fassung/?von=laden"));
    expect(r.koerper).toBe("PAGE PLANSPIEL-FASSUNG");
    await new Promise((f) => setTimeout(f, 0));
    expect(sw.hat("/planspiel-fassung/?von=laden")).toBe(true);
    const schale = await sw.holen(anfrage("/irgendeine-ansicht-offline-probe"));   // le réseau rend ici la page : on lit seulement le cache
    expect(schale).toBeTruthy();
  });
  it("réseau LENT (plus que l'échéance) : aucune coquille à l'échéance, la page arrive quand le réseau répond", async () => {
    vi.useFakeTimers();
    let antworten;
    const sw = coquille(() => new Promise((f) => { antworten = f; }));
    sw.setze("/index.html", SCHALE());
    for (const u of SEITEN) sw.setze(u, antwort({ koerper: "VIEILLE COPIE" }));
    let rendu = null;
    sw.holen(anfrage("/planspiel-fassung/")).then((r) => { rendu = r; });
    await vi.advanceTimersByTimeAsync(FRIST * 4);
    expect(rendu).toBe(null);   // ni la coquille, ni une vieille copie de la page (elle nommerait des fichiers d'une autre version)
    antworten(SEITE());
    await vi.advanceTimersByTimeAsync(1);
    expect(rendu && rendu.koerper).toBe("PAGE PLANSPIEL-FASSUNG");
  });
  it("une AUTRE page garde l'échéance d'hier : réseau lent → la coquille", async () => {
    vi.useFakeTimers();
    for (const u of ["/plan/kw45-2026", PASSAGE + "?code=0a1b2c3d", "/datenschutz"]) {
      const sw = coquille(() => new Promise(() => {}));
      sw.setze("/index.html", SCHALE());
      let rendu = null;
      sw.holen(anfrage(u)).then((r) => { rendu = r; });
      await vi.advanceTimersByTimeAsync(FRIST + 50);
      expect(rendu && rendu.koerper, u).toBe("COQUILLE DE L'APP");
    }
  });
  it("réseau TOMBÉ : la copie de la page d'abord (sans tenir compte de « ?von=laden »), la coquille seulement sans copie", async () => {
    let sw = coquille(async () => { throw new Error("offline"); });
    sw.setze("/index.html", SCHALE()); sw.setze("/planspiel-fassung/", SEITE());
    expect((await sw.holen(anfrage("/planspiel-fassung/?von=laden"))).koerper).toBe("PAGE PLANSPIEL-FASSUNG");
    sw = coquille(async () => { throw new Error("offline"); });
    sw.setze("/index.html", SCHALE());
    expect((await sw.holen(anfrage("/planspiel-fassung/"))).koerper).toBe("COQUILLE DE L'APP");
  });
  it("les fichiers de la page ne reçoivent jamais la coquille : réseau d'abord, hors ligne leur copie, sinon 504", async () => {
    for (const f of [...MIT_ABDRUCK, "/planspiel-fassung/version.json"]) {
      const typ = f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : f.endsWith(".json") ? "application/json" : "image/webp";
      let sw = coquille(async () => antwort({ typ, koerper: "FICHIER" }));
      sw.setze("/index.html", SCHALE());
      expect((await sw.holen(anfrage(f))).koerper, f).toBe("FICHIER");
      sw = coquille(async () => { throw new Error("offline"); });
      sw.setze("/index.html", SCHALE());
      const r = await sw.holen(anfrage(f));
      expect(r.status, f).toBe(504);
      sw = coquille(async () => { throw new Error("offline"); });
      sw.setze("/index.html", SCHALE()); sw.setze(f, antwort({ typ, koerper: "COPIE" }));
      expect((await sw.holen(anfrage(f))).koerper, f).toBe("COPIE");
    }
  });
  it("à chaque nouveau build (activation), les fichiers gardés de la page s'en vont : ils ne s'entassent pas de version en version", async () => {
    const sw = coquille(async () => SEITE());
    const bleibt = ["/index.html", "/assets/index-abc12345.js", "/logo.png", "/ocr/worker.min.js"];
    for (const f of bleibt) sw.setze(f, antwort({ koerper: "RESTE" }));
    for (const f of [...MIT_ABDRUCK, "/planspiel-fassung/", "/planspiel-fassung/?von=laden", "/planspiel-fassung/version.json"]) sw.setze(f, antwort({ koerper: "ALTE FASSUNG" }));
    await sw.aktivieren();
    for (const f of bleibt) expect(sw.hat(f), f).toBe(true);
    for (const f of [...MIT_ABDRUCK, "/planspiel-fassung/", "/planspiel-fassung/?von=laden", "/planspiel-fassung/version.json"]) expect(sw.hat(f), f).toBe(false);
  });
  it("un script de la page que le serveur rend en HTML (fichier disparu, repli SPA) n'est pas rangé", async () => {
    const f = "/planspiel-fassung/ps-00000000.js";
    const sw = coquille(async () => antwort({ typ: "text/html", koerper: "COQUILLE" }));
    await sw.holen(anfrage(f));
    await new Promise((x) => setTimeout(x, 0));
    expect(sw.hat(f)).toBe(false);
  });
});

describe("D · les en-têtes", () => {
  const H = lies("public/_headers");
  const regeln = () => { const r = {}; let k = null;
    for (const z of H.split("\n")) { if (!z.trim() || z.trim().startsWith("#")) continue; if (!/^\s/.test(z)) { k = z.trim(); r[k] = r[k] || {}; } else if (k) { const i = z.indexOf(":"); r[k][z.slice(0, i).trim()] = z.slice(i + 1).trim(); } }
    return r; };
  /** Le même appariement que Cloudflare : « * » = n'importe quoi, la règle est ancrée aux deux bouts. */
  const passt = (regel, pfad) => new RegExp("^" + regel.split("*").map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.*)") + "$").test(pfad);
  const fuer = (pfad) => Object.entries(regeln()).filter(([r]) => passt(r, pfad));
  it("les fichiers à empreinte : cache long ; la page et version.json : revalidés ; jamais deux Cache-Control", () => {
    const LANG = "public, max-age=31536000, immutable";
    const geliefert = fs.readdirSync(path.resolve(W, "public/planspiel-fassung")).filter((f) => !["index.html", "version.json", "direkt.html", "stadt.html"].includes(f)).map((f) => "/planspiel-fassung/" + f);
    expect(geliefert.length).toBeGreaterThan(0);
    for (const f of [...MIT_ABDRUCK, ...geliefert]) {   // une famille de fichiers NEUVE dans le dossier sans sa règle → rouge
      const cc = fuer(f).map(([, h]) => h["Cache-Control"]).filter(Boolean);
      expect(cc, f).toEqual([LANG]);
    }
    for (const f of ["/planspiel-fassung/", "/planspiel-fassung/index.html", "/planspiel-fassung/version.json"]) {
      const cc = fuer(f).map(([, h]) => h["Cache-Control"]).filter(Boolean);
      expect(cc, f).toEqual(["no-cache"]);
    }
    expect(fuer(PASSAGE).map(([, h]) => h["Cache-Control"]).filter(Boolean)).toEqual([]);
    for (const r of Object.keys(regeln())) expect((r.match(/\*/g) || []).length, r).toBeLessThanOrEqual(1);
  });
  it("le bloc de sécurité « /* » s'applique à la page, inchangé : aucun script en ligne, pas d'iframe", () => {
    const alle = regeln()["/*"];
    for (const f of ["/planspiel-fassung/", MIT_ABDRUCK[0], PASSAGE]) expect(fuer(f).map(([r]) => r)).toContain("/*");
    const csp = alle["Content-Security-Policy"];
    expect(csp).toMatch(/script-src 'self' 'wasm-unsafe-eval' 'sha256-[^']+' 'sha256-[^']+';/);
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-eval'/);
    expect(csp).toContain("worker-src 'self' blob:");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(alle["X-Frame-Options"]).toBe("DENY");
    // aucune règle de la page ne touche à la sécurité
    // (h96 : les deux pages du direct, direkt.html et stadt.html, vivent dans un cadre de l'app ; elles ont leur règle à elles, gardée par host.test.js.
    //  Aucune des deux ne touche à la page d'ici, à ses programmes ni au passage.)
    const DIREKT = ["/planspiel-fassung/direkt*", "/planspiel-fassung/stadt*"];
    for (const [r, h] of Object.entries(regeln())) if (r.startsWith("/planspiel-fassung") && !DIREKT.includes(r)) expect(Object.keys(h), r).toEqual(["Cache-Control"]);
    for (const f of [...SEITEN, PASSAGE, "/planspiel-fassung/version.json", ...MIT_ABDRUCK.filter((x) => /\.(js|css)$/.test(x))]) for (const r of DIREKT) expect(passt(r, f), `${r} ${f}`).toBe(false);
  });
});

describe("E · la page livrée dans public/planspiel-fassung/", () => {
  const DIR = path.resolve(W, "public/planspiel-fassung");
  const dateien = fs.readdirSync(DIR);
  it("index.html, version.json, les deux pages du direct, et des fichiers à empreinte seulement", () => {
    expect(dateien).toContain("index.html"); expect(dateien).toContain("version.json");
    for (const f of dateien.filter((x) => !["index.html", "version.json", "direkt.html", "stadt.html"].includes(x))) expect(f).toMatch(/^[a-z]+-[0-9a-f]{6,16}\.(js|css|webp|svg)$/);
    const v = JSON.parse(fs.readFileSync(path.join(DIR, "version.json"), "utf8"));
    expect(typeof v.version).toBe("string"); expect(v.code).toMatch(/^[0-9A-Za-z._-]{4,64}$/);
    expect(dateien).toContain(`ps-${v.code}.js`);
  });
  for (const seite of ["index.html", "direkt.html", "stadt.html"]) it(`${seite} : aucun script en ligne, aucun gestionnaire en ligne, aucune adresse étrangère ; chaque fichier nommé existe`, () => {
    const html = fs.readFileSync(path.join(DIR, seite), "utf8");
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) { expect(m[1]).toMatch(/\bsrc="\/planspiel-fassung\/[^"]+"/); expect(m[2].trim()).toBe(""); }
    expect(html).not.toMatch(/\son[a-z]+\s*=/i);
    expect(html).not.toMatch(/javascript:/i);
    expect(html).not.toMatch(/https?:\/\/(?!www\.w3\.org\/)/);
    for (const m of html.matchAll(/(?:src|href)="(\/planspiel-fassung\/[^"]+)"/g)) expect(fs.existsSync(path.join(W, "public", m[1])), m[1]).toBe(true);
    expect(html).toMatch(/<meta name="robots" content="noindex, nofollow">/);
  });
  it("le dépôt ne nomme aucune empreinte en dur hors du dossier (il est recopié à chaque version)", () => {
    const v = JSON.parse(fs.readFileSync(path.join(DIR, "version.json"), "utf8"));
    for (const p of ["src/router.jsx", "src/modules/planspielFassung/laden.js", "src/modules/planspielFassung/Laden.jsx", "src/modules/planspiel1215/host/PlanspielTor.jsx", "src/modules/planspiel1215/host/schalter.js", "src/lib/startAnsicht.js", "public/sw.js", "public/_headers", "supabase/migrations/20261223005900_planspiel_fassung_1223.sql"]) {
      expect(lies(p).includes(v.code), p).toBe(false);
    }
  });
});
