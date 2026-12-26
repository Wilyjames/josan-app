// ============================================================
//  LENTEUR 06.11 · RELECTURE T2 B-1 / T3 B-1bis — les fichiers des 14 écrans
//  faul se demandent au repos, une fois la session établie
//  (src/lib/faulVorladen.js, appelé par AuthGate sur la ligne du profil « ok »).
//  B-1bis : par fetch() (jamais import() : un import tombé émet
//  vite:preloadError → rechargement dur qui efface les caches) ; pas hors
//  ligne (attente de `online`), jamais en données économisées. Les URL sont
//  écrites au build (scripts/lib/faul-karte.mjs).
//  Navigateur : scripts/lenteur/faul-offline.mjs, scripts/lenteur/sonde-coupure.mjs.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { FAUL_ZIELE, faulUrls, faulVorladen, _faulVorladenVergessen, VERZOEGERUNG_MS, LANGSAM_MS } from "../../lib/faulVorladen.js";
import { zieleAus, faulUrlsAus, faulKarte, MARQUEUR } from "../../../scripts/lib/faul-karte.mjs";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const APP = lies("src/legacy/App.jsx");
const VOR = lies("src/lib/faulVorladen.js");
const GATE = lies("src/AuthGate.jsx");
const VITE = lies("vite.config.js");

// les 14 du point 1 (les 58 autres faul d'App sont antérieurs au lot)
const L1 = ["AssistentPanel", "DurchfuehrungBoard", "Zeiterfassung", "LageMitarbeiter", "KatalogSchirm", "DossierSchirm", "BueroPersonal",
  "ImportVorschau", "FahrzeugProtokollSheet", "SaatPanel", "GeoLauf", "AdressenErfassen", "VertragsWochenstunden", "LagerAbgleich"];
// audit2 démarrage 1 (10.11.2026) : l'écran Team de la Disposition quitte le démarrage ; il entre dans la MÊME liste (préchargé au repos, donc ouvert hors ligne)
const A2 = ["TeamChat"];
const appZiele = [...APP.matchAll(/const (\w+)=faul\(\(\)=>import\("\.\.\/(modules\/[^"]+)"\)\);/g)].filter((m) => L1.includes(m[1]) || A2.includes(m[1])).map((m) => m[2]).sort();
const appZieleL1 = [...APP.matchAll(/const (\w+)=faul\(\(\)=>import\("\.\.\/(modules\/[^"]+)"\)\);/g)].filter((m) => L1.includes(m[1])).map((m) => m[2]);

beforeEach(() => _faulVorladenVergessen());
const sofort = () => { const box = {}; box.nach = (f, o) => { box.fn = f; box.opt = o; return () => { box.abgesagt = true; }; }; return box; };

describe("lenteur B-1 / B-1bis · préchargement des écrans faul", () => {
  it("la liste = exactement les 14 écrans faul du point 1 + l'écran Team d'audit2 démarrage, chemins d'App.jsx ; le plugin lit la même", () => {
    expect(appZieleL1.length).toBe(14);
    expect(appZiele.length).toBe(15);
    expect(FAUL_ZIELE.slice(0, 14).slice().sort()).toEqual(appZieleL1.slice().sort());            // les 14 du point 1 restent, en tête
    expect(FAUL_ZIELE.slice(14)).toEqual(["modules/dispoteam/components/TeamChat.jsx"]);
    expect(APP).not.toMatch(/import TeamChat from /);                                              // plus d'import statique : sinon l'écran reviendrait au démarrage
    expect(APP).toContain('const TeamChat=faul(()=>import("../modules/dispoteam/components/TeamChat.jsx"));');
    // ses feuilles restent dans la feuille du démarrage, dans l'ordre d'avant : chargées avec l'écran, elles passeraient APRÈS <style id="josan-app-stil"> et la cascade de Team changerait
    expect(APP).toContain(["dispoteam/komm/kommRahmen.css", "dispoteam/komm/kommAudio.css", "dispoteam/komm/kommAnhang.css", "chat/components/geburtstagKarte.css", "dispoteam/komm/kommRubriken.css", "dispoteam/komm/kommZiele.css", "dispoteam/komm/blasenMenue.css"].map((c) => ` import "../modules/${c}";`).join(""));
    expect([...FAUL_ZIELE].sort()).toEqual(appZiele);
    expect(zieleAus(VOR).sort()).toEqual(appZiele);
  });
  it("aucun import() dans faulVorladen.js (B-1bis : un import tombé déclenche vite:preloadError)", () => {
    expect(VOR.replace(/\/\/.*$/gm, "")).not.toMatch(/\bimport\s*\(/);
    expect(VOR).toContain(`"${MARQUEUR}"`);
  });
  it("AuthGate le lance sur la ligne du profil « ok » ; la ligne maSchlankNachProfil reste figée (r355) ; chargé à la demande", () => {
    const z = GATE.split("\n").find((l) => l.includes('if (erg.zustand === "ok") maSchlankNachProfil(data && data.role);'));
    expect(z).toMatch(/maSchlankNachProfil\(data && data\.role\); if \(erg\.zustand === "ok"\) faulVorladen\(\);/);
    expect(GATE.split("\n").find((l) => l.startsWith("const maSchlankNachProfil"))).not.toMatch(/faulVorladen/);
    expect(GATE).not.toMatch(/import \{[^}]*\bfaulVorladen\b[^}]*\} from/);
    expect(GATE).toMatch(/const faulVorladen = \(\) => \{ import\("\.\/lib\/faulVorladen\.js"\)\.then\(\(m\) => m\.faulVorladen\(\), \(\) => \{\}\); \};/);
  });
  it("au repos, après le délai : chaque URL demandée par fetch, une seule fois par chargement", () => {
    const geholt = []; const b = sofort();
    faulVorladen({ nach: b.nach, urls: ["/assets/a.js", "/assets/b.js"], holen: (u) => { geholt.push(u); return Promise.resolve({}); }, nav: { onLine: true } });
    expect(geholt).toEqual([]);
    expect(b.opt.verzoegerung).toBe(VERZOEGERUNG_MS);
    expect(VERZOEGERUNG_MS).toBeGreaterThan(0);
    b.fn();
    expect(geholt).toEqual(["/assets/a.js", "/assets/b.js"]);
    let zweiter = false;
    faulVorladen({ nach: () => { zweiter = true; return () => {}; }, urls: ["/x"], holen: () => {}, nav: { onLine: true } });
    expect(zweiter).toBe(false);
  });
  it("hors ligne au moment du repos : rien n'est demandé ; au retour du réseau (online), la demande repart", () => {
    const geholt = []; const plan = []; const nav = { onLine: false }; const ecoute = {};
    const nach = (f, o) => { plan.push([f, o]); return () => {}; };
    const fenster = { addEventListener: (t, f) => { ecoute[t] = f; }, removeEventListener: (t) => { delete ecoute[t]; } };
    faulVorladen({ nach, urls: ["/assets/a.js"], holen: (u) => { geholt.push(u); return Promise.resolve(); }, nav, fenster });
    plan[0][0]();
    expect(geholt).toEqual([]);
    expect(typeof ecoute.online).toBe("function");
    nav.onLine = true; ecoute.online();
    expect(plan.length).toBe(2);                         // le retour du réseau replanifie au repos (pas tout de suite)
    expect(plan[1][1].verzoegerung).toBe(VERZOEGERUNG_MS);
    expect(geholt).toEqual([]);
    plan[1][0]();
    expect(geholt).toEqual(["/assets/a.js"]);
  });
  it("données économisées (connection.saveData) : jamais", () => {
    const geholt = []; let geplant = false;
    faulVorladen({ nach: () => { geplant = true; return () => {}; }, urls: ["/assets/a.js"], holen: (u) => geholt.push(u), nav: { onLine: true, connection: { saveData: true } } });
    expect(geplant).toBe(false); expect(geholt).toEqual([]);
  });
  it("une demande qui échoue (rejet ou exception) n'empêche pas les autres", async () => {
    const ok = []; const b = sofort();
    faulVorladen({ nach: b.nach, urls: ["/1", "/2", "/3"], nav: { onLine: true },
      holen: (u) => { if (u === "/1") return Promise.reject(new Error("x")); if (u === "/2") throw new Error("y"); ok.push(u); return Promise.resolve(); } });
    expect(() => b.fn()).not.toThrow();
    await Promise.resolve();
    expect(ok).toEqual(["/3"]);
  });
  it("25.12 : une seule demande à la fois, chaque réponse lue jusqu'au bout, une panne n'arrête pas la suite (sinon les liaisons restent prises et l'app ne se recharge plus)", async () => {
    const b = sofort(), alt = globalThis.fetch, antworten = []; let offen = 0, meist = 0;
    globalThis.fetch = async (u, o) => {
      expect(o.priority).toBe("low"); if (u === "/2") throw new TypeError("Failed to fetch");
      offen += 1; meist = Math.max(meist, offen); const r = new Response("x".repeat(1000)), lesen = r.arrayBuffer.bind(r);
      r.arrayBuffer = async () => { const x = await lesen(); offen -= 1; return x; }; antworten.push([u, r]); return r;
    };
    try {
      faulVorladen({ nach: b.nach, urls: ["/1", "/2", "/3", "/4"], nav: { onLine: true } }); b.fn();
      for (let i = 0; i < 50 && antworten.length < 3; i++) await new Promise((r) => setTimeout(r, 5));
      await new Promise((r) => setTimeout(r, 20));
      expect(antworten.map((x) => x[0])).toEqual(["/1", "/3", "/4"]); expect(antworten.every((x) => x[1].bodyUsed)).toBe(true); expect(meist).toBe(1); expect(offen).toBe(0);
    } finally { globalThis.fetch = alt; }
  });
  it("26.12 : réseau lent : le fichier qui dépasse LANGSAM_MS est lâché et plus rien ne part ; « 2g » : pas de départ", async () => {
    const alt = globalThis.fetch, rufe = []; vi.useFakeTimers();
    globalThis.fetch = (u, o) => { rufe.push(u); return new Promise((ok, nein) => { if (u === "/1") ok(new Response("x")); else o.signal.addEventListener("abort", () => nein(new DOMException("weg", "AbortError"))); }); };
    try {
      let b = sofort(); faulVorladen({ nach: b.nach, urls: ["/1", "/gross", "/3"], nav: { onLine: true } }); b.fn();
      await vi.advanceTimersByTimeAsync(LANGSAM_MS - 10); expect(rufe).toEqual(["/1", "/gross"]);
      await vi.advanceTimersByTimeAsync(60000); expect(rufe).toEqual(["/1", "/gross"]);
      _faulVorladenVergessen(); rufe.length = 0; vi.stubGlobal("navigator", { connection: { effectiveType: "2g" } });
      b = sofort(); faulVorladen({ nach: b.nach, urls: ["/1"], nav: { onLine: true } }); b.fn(); await vi.advanceTimersByTimeAsync(100); expect(rufe).toEqual([]);
    } finally { globalThis.fetch = alt; vi.unstubAllGlobals(); vi.useRealTimers(); }
  });
  it("faulUrls : le marqueur (dev) ne donne aucune URL ; un JSON de build donne la liste", () => {
    expect(faulUrls()).toEqual([]);
    expect(faulUrls(JSON.stringify(["/assets/a.js", 3, "x"]))).toEqual(["/assets/a.js"]);
  });
});

describe("lenteur B-1bis · plugin faul-karte", () => {
  const chunks = [
    { fileName: "assets/App-1.js", moduleIds: ["/r/src/legacy/App.jsx"], imports: ["assets/geteilt-1.js"], code: "" },
    { fileName: "assets/Z-1.js", moduleIds: ["/r/src/modules/z/Z.jsx"], imports: ["assets/geteilt-spaet-1.js", "assets/geteilt-1.js"], viteMetadata: { importedCss: new Set(["assets/Z-1.css"]) }, code: "" },
    { fileName: "assets/geteilt-spaet-1.js", moduleIds: ["/r/src/modules/y/Y.jsx"], imports: ["assets/vendor-1.js"], code: "" },
    { fileName: "assets/geteilt-1.js", moduleIds: [], imports: [], code: "" },
    { fileName: "assets/vendor-1.js", moduleIds: [], imports: [], code: "" },
  ];
  it("chunk qui CONTIENT chaque écran + fermeture des imports statiques + CSS, sans doublon", () => {
    const r = faulUrlsAus(chunks, ["modules/z/Z.jsx", "modules/y/Y.jsx"]);
    expect(r.fehlt).toEqual([]);
    expect(r.urls.sort()).toEqual(["/assets/Z-1.css", "/assets/Z-1.js", "/assets/geteilt-1.js", "/assets/geteilt-spaet-1.js", "/assets/vendor-1.js"]);
  });
  it("un écran sans chunk est signalé", () => {
    expect(faulUrlsAus(chunks, ["modules/q/Q.jsx"]).fehlt).toEqual(["modules/q/Q.jsx"]);
  });
  it("generateBundle écrit la liste à la place du marqueur (un seul porteur) ; erreur sinon", () => {
    const quelle = path.join(ROOT, "src/lib/faulVorladen.js");
    const p = faulKarte({ quelle });
    const porteur = { type: "chunk", fileName: "assets/faulVorladen-1.js", moduleIds: [], imports: [], code: `const r="${MARQUEUR}";` };
    const bundle = { a: porteur };
    for (const z of FAUL_ZIELE) bundle[z] = { type: "chunk", fileName: "assets/" + z.split("/").pop() + ".js", moduleIds: ["/r/src/" + z], imports: [], code: "" };
    const fehler = []; p.generateBundle.call({ error: (m) => { fehler.push(m); throw new Error(m); } }, {}, bundle);
    expect(fehler).toEqual([]);
    const liste = JSON.parse(JSON.parse(porteur.code.slice("const r=".length, -1)));
    expect(liste.length).toBe(15);
    porteur.code = "const r=1;";                           // marqueur absent : erreur, jamais une liste perdue en silence
    expect(() => p.generateBundle.call({ error: (m) => { throw new Error(m); } }, {}, bundle)).toThrow(/marqueur/);
    delete bundle[FAUL_ZIELE[0]];
    porteur.code = `const r="${MARQUEUR}";`;
    expect(() => p.generateBundle.call({ error: (m) => { throw new Error(m); } }, {}, bundle)).toThrow(/sans chunk/);
  });
  it("vite.config.js branche le plugin (la liste figée par r355-css-kommentare reste)", () => {
    expect(VITE).toMatch(/plugins: \[(?:bancOhneProd\(\), )?react\(\), cssKommentarePlugin\(\)\]\.concat\((?:registerProjektionPlugin\(\), )?PLAN\.plugin, assetGrenze\(MAX_ASSETS\), faulKarte\(\)\),/);   // 20.12 (K-CORR-PREEX-A) : paieBouchonVite() en tête depuis d65c47d3b2 (n°52, K-SERVEUR-BOUCHON) ; 21.12 (C2-ROUGES-SUITE) : retiré par a008fbceed9 (garde de paie retirée, ordre du Chef)
  });
});

describe("Z1 25.12 · ce que l'appareil garde déjà n'est pas redemandé", () => {
  const lauf = async (caches) => {
    const alt = { c: Object.getOwnPropertyDescriptor(globalThis, "caches"), f: globalThis.fetch }, geholt = [];
    Object.defineProperty(globalThis, "caches", { configurable: true, value: caches }); globalThis.fetch = async (u) => { geholt.push(u); return {}; };
    try { faulVorladen({ nach: (f) => { f(); return () => {}; }, urls: ["/assets/a.js", "/assets/b.js"], nav: { onLine: true }, fenster: null }); await new Promise((r) => setTimeout(r, 5)); } finally { globalThis.fetch = alt.f; if (alt.c) Object.defineProperty(globalThis, "caches", alt.c); else delete globalThis.caches; }
    return geholt;
  };
  it("dans le cache : pas de demande ; absent, ou cache illisible : la demande, comme avant", async () => {
    expect(await lauf({ match: async (u) => (u === "/assets/a.js" ? {} : undefined) })).toEqual(["/assets/b.js"]); _faulVorladenVergessen();
    expect(await lauf({ match: async () => { throw new Error("zu"); } })).toEqual(["/assets/a.js", "/assets/b.js"]); _faulVorladenVergessen();
    expect(await lauf(undefined)).toEqual(["/assets/a.js", "/assets/b.js"]);
  });
});
