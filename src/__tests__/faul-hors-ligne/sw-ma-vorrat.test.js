// ============================================================
//  FAUL-HORS-LIGNE 06.11 (LAUF 4) — LE VORRAT DU MA DANS LE SW, SUR LE CODE LIVRÉ.
//  Lit le VRAI public/sw.js et le VRAI scripts/lib/ma-vorrat.mjs.
//  Contraintes B-1bis : rien ne part hors ligne ni en saveData ; un échec ne
//  retire rien du cache ; aucun import() ; le build refuse une liste vide.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { maVorratListe, maVorrat, MA_FAUL, MARKE } from "../../../scripts/lib/ma-vorrat.mjs";

const SW = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");
const stueck = (re, was) => { const m = SW.match(re); if (!m) throw new Error(was + " introuvable dans public/sw.js"); return m[0]; };

function ladeVorrat({ fetchImpl, start = [], vorrat = [], buero = [] }) {
  const code = [
    stueck(/async function sauber\([\s\S]*?\n\}/, "sauber"),
    stueck(/function vorratErlaubt\([\s\S]*?\n\}/, "vorratErlaubt"),
    stueck(/async function maVorratLaden\([\s\S]*?\n\}/, "maVorratLaden"),
    stueck(/let vorratLauf = [^\n]*\n/, "vorratLauf"),
    stueck(/async function vorratListe\([^\n]*/, "vorratListe"),   // 25.12.2026 : quelle liste, selon l'appareil
    stueck(/function vorratAnstossen\([\s\S]*?\n\}/, "vorratAnstossen"),
  ].join("\n");
  const inhalt = new Map(start.map((u) => [u, "alt"]));
  const geloescht = [];
  const cache = {
    keys: async () => [...inhalt.keys()].map((url) => ({ url })),
    match: async (u) => (inhalt.has(u) ? { ok: true } : undefined),
    put: async (u) => { inhalt.set(u, "neu"); },
    delete: async (u) => { geloescht.push(u); inhalt.delete(u); return true; },
  };
  const caches = { open: async () => cache, delete: async (n) => { geloescht.push("cache:" + n); return true; }, keys: async () => [] };
  const fetch = vi.fn(fetchImpl);
  const konsole = { warn: vi.fn() };
  const konst = ["VORRAT_FRIST_MS", "VORRAT_BUDGET_MS", "VORRAT_VERZUG_MS", "VORRAT_PAUSE_MS"].map((n) => stueck(new RegExp("const " + n + " = \\d+;"), n)).join("\n");
  const f = new Function("caches", "fetch", "console", "self", `const CACHE = "josan-cockpit-v2"; const MA_VORRAT = ${JSON.stringify(vorrat)}, BUERO_VORRAT = ${JSON.stringify(buero)}; const assetHolen = (...a) => fetch(...a);   /* START-DIFFERENZ 24.12.2026 : hier zählt nur, was geholt wird */ ${konst} ${code}; return { maVorratLaden, vorratErlaubt, vorratAnstossen, vorratListe, VORRAT_BUDGET_MS };`);
  return { ...f(caches, fetch, konsole, { navigator: { onLine: true } }), fetch, inhalt, geloescht, konsole };
}
const ok = () => Promise.resolve({ ok: true, status: 200, redirected: false });
const LISTE = ["/assets/A.js", "/assets/B.js", "/assets/C.css"];

describe("maVorratLaden — public/sw.js", () => {
  it("en ligne : pose chaque fichier au cache", async () => {
    const w = ladeVorrat({ fetchImpl: ok });
    const r = await w.maVorratLaden(LISTE, { onLine: true });
    expect(r.geholt).toBe(3);
    expect([...w.inhalt.keys()].sort()).toEqual([...LISTE].sort());
  });
  it("25.12.2026 : le téléphone d'un salarié ne garde pas les morceaux du bureau ; un appareil de bureau, si", async () => {
    const B = ["/assets/geteilt-app-spaet-x.js"], alt = "https://app.example/assets/geteilt-app-spaet-ALT12345.js", spaet = "https://app.example/assets/geteilt-spaet-ALT12345.js", leiste = "https://app.example/assets/DispoTeamLeiste-ALT12345.js";
    expect(await ladeVorrat({ fetchImpl: ok, vorrat: LISTE, buero: B }).vorratListe()).toEqual(LISTE);
    expect(await ladeVorrat({ fetchImpl: ok, vorrat: LISTE, buero: B, start: [alt, spaet] }).vorratListe()).toEqual(LISTE);   // d'anciennes réserves les donnaient à tous : ils ne disent rien
    expect(await ladeVorrat({ fetchImpl: ok, vorrat: LISTE, buero: B, start: [alt, leiste] }).vorratListe()).toEqual([...LISTE, ...B]);
    const w = ladeVorrat({ fetchImpl: ok, vorrat: LISTE, buero: B, start: [leiste] }); await w.vorratAnstossen({ waitUntil() {} }, { nav: { onLine: true }, verzugMs: 0 });
    expect(w.inhalt.has(B[0])).toBe(true);
  });
  it("hors ligne : AUCUN fetch", async () => {
    const w = ladeVorrat({ fetchImpl: ok });
    await w.maVorratLaden(LISTE, { onLine: false });
    expect(w.fetch).not.toHaveBeenCalled();
  });
  it("saveData : AUCUN fetch", async () => {
    const w = ladeVorrat({ fetchImpl: ok });
    await w.maVorratLaden(LISTE, { onLine: true, connection: { saveData: true } });
    expect(w.fetch).not.toHaveBeenCalled();
  });
  it("le réseau tombe en route : on cesse de demander, rien n'est effacé", async () => {
    const nav = { onLine: true };
    const w = ladeVorrat({ fetchImpl: () => { nav.onLine = false; return Promise.reject(new TypeError("Failed to fetch")); }, start: ["/assets/ALT.js"] });
    const r = await w.maVorratLaden(LISTE, nav);
    expect(w.fetch).toHaveBeenCalledTimes(1);
    expect(r.fehlt.length).toBe(3);
    expect(w.geloescht).toEqual([]);
    expect(w.inhalt.has("/assets/ALT.js")).toBe(true);
    expect(w.konsole.warn).toHaveBeenCalled();
  });
  it("réponses 404/504 : nommées, jamais posées, rien d'effacé", async () => {
    const w = ladeVorrat({ fetchImpl: () => Promise.resolve({ ok: false, status: 504 }) });
    const r = await w.maVorratLaden(LISTE, { onLine: true });
    expect(r.geholt).toBe(0);
    expect(r.fehlt.every((x) => x.includes("504"))).toBe(true);
    expect(w.inhalt.size).toBe(0);
    expect(w.geloescht).toEqual([]);
  });
  it("un fichier déjà au cache n'est pas retéléchargé", async () => {
    const w = ladeVorrat({ fetchImpl: ok, start: ["/assets/A.js"] });
    await w.maVorratLaden(LISTE, { onLine: true });
    expect(w.fetch.mock.calls.map((c) => c[0])).toEqual(["/assets/B.js", "/assets/C.css"]);
  });
  it("m-2 : un budget pour TOUT le vorrat — au-delà, les fichiers restants sont nommés, rien n'est retiré", async () => {
    let t = 0;
    const w = ladeVorrat({ fetchImpl: () => { t += 40000; return ok(); } });
    expect(w.VORRAT_BUDGET_MS).toBeLessThanOrEqual(60000);
    const r = await w.maVorratLaden(["/a.js", "/b.js", "/c.js", "/d.js"], { onLine: true }, { budgetMs: 60000, uhr: () => t });
    expect(w.fetch).toHaveBeenCalledTimes(2);
    expect(r.fehlt).toEqual(["/c.js (Budget)", "/d.js (Budget)"]);
    expect(w.geloescht).toEqual([]);
  });
  it("m-2 : en lie-fi (rien ne répond), chaque fetch est coupé au plus tard à la fin du budget", async () => {
    const haengt = (_u, o) => new Promise((_r, nein) => o.signal.addEventListener("abort", () => nein(new Error("abort"))));
    const w = ladeVorrat({ fetchImpl: haengt });
    const t0 = Date.now();
    const r = await w.maVorratLaden(["/a.js", "/b.js"], { onLine: true }, { budgetMs: 80, fristMs: 60000 });
    expect(Date.now() - t0).toBeLessThan(2000);
    expect(r.fehlt.length).toBe(2);
  });
  it("m-1 / m-3 : vorratAnstossen — un vorrat qui lève ne rejette jamais, waitUntil le garde, un seul passage", async () => {
    const w = ladeVorrat({ fetchImpl: ok, vorrat: ["/assets/A.js"] });
    const e = { waitUntil: vi.fn() };
    const p = w.vorratAnstossen(e, { nav: { onLine: true }, verzugMs: 0, laden: () => Promise.reject(new Error("kaputt")) });
    expect(e.waitUntil).toHaveBeenCalledWith(p);
    expect(w.vorratAnstossen({ waitUntil() {} }, { nav: { onLine: true }, verzugMs: 0 })).toBeNull();   // déjà en cours
    await expect(p).resolves.toBeUndefined();
  });
  it("m-3 : vorratAnstossen — rien hors ligne ni en saveData ; fini une fois complet ; pause après un échec", async () => {
    const w = ladeVorrat({ fetchImpl: ok, vorrat: ["/assets/A.js"] });
    const laden = vi.fn(async () => ({ geholt: 0, fehlt: ["/assets/A.js (Netz)"] }));
    expect(w.vorratAnstossen({ waitUntil() {} }, { nav: { onLine: false }, verzugMs: 0, laden })).toBeNull();
    expect(w.vorratAnstossen({ waitUntil() {} }, { nav: { onLine: true, connection: { saveData: true } }, verzugMs: 0, laden })).toBeNull();
    expect(laden).not.toHaveBeenCalled();
    let t = 1000;
    await w.vorratAnstossen({ waitUntil() {} }, { nav: { onLine: true }, verzugMs: 0, laden, uhr: () => t });
    expect(w.vorratAnstossen({ waitUntil() {} }, { nav: { onLine: true }, verzugMs: 0, laden, uhr: () => t + 1000 })).toBeNull();   // pause
    t += 120000;
    await w.vorratAnstossen({ waitUntil() {} }, { nav: { onLine: true }, verzugMs: 0, uhr: () => t });   // le vrai maVorratLaden : complet
    expect(w.inhalt.has("/assets/A.js")).toBe(true);
    expect(w.vorratAnstossen({ waitUntil() {} }, { nav: { onLine: true }, verzugMs: 0, uhr: () => t + 999999 })).toBeNull();   // fini
    expect(w.geloescht).toEqual([]);
  });
  it("n-2 : le vorrat attend VORRAT_VERZUG_MS avant de partir — le démarrage de la page passe d'abord", async () => {
    vi.useFakeTimers();
    try {
      const w = ladeVorrat({ fetchImpl: ok, vorrat: ["/assets/A.js"] });
      const laden = vi.fn(async () => ({ geholt: 1, fehlt: [] }));
      const p = w.vorratAnstossen({ waitUntil() {} }, { nav: { onLine: true }, laden });
      await vi.advanceTimersByTimeAsync(7900);
      expect(laden).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(200);
      expect(laden).toHaveBeenCalledTimes(1);
      await p;
    } finally { vi.useRealTimers(); }
  });
  it("m-3 : install ne porte plus le vorrat (skipWaiting n'attend pas) ; fetch le déclenche ; aucun import()", () => {
    const inst = stueck(/addEventListener\("install"[\s\S]*?\n\}\);/, "install");
    expect(inst).not.toMatch(/maVorratLaden\(|vorratAnstossen\(/);
    const fe = stueck(/addEventListener\("fetch"[\s\S]*?\n\}\);/, "fetch");
    expect(fe).toMatch(/try \{ vorratAnstossen\(e\); \} catch/);
    expect(SW.replace(/\/\/.*$/gm, "")).not.toMatch(/\bimport\(/);   // le code, pas les commentaires
    expect(SW).toContain("const MA_VORRAT = " + MARKE + ";");
  });
});

describe("maVorratListe / plugin — scripts/lib/ma-vorrat.mjs", () => {
  const ch = (fileName, moduleIds, imports = [], css = []) => ({ type: "chunk", fileName, moduleIds, imports, viteMetadata: { importedCss: new Set(css) } });
  it("le chunk qui CONTIENT l'écran, la fermeture de ses imports, ses CSS", () => {
    const chunks = [
      ch("assets/geteilt-x.js", ["/r/src/modules/ma/MeineUnterschriften.jsx", "/r/src/x.js"], ["assets/vendor-y.js"], ["assets/stil.css"]),
      ch("assets/vendor-y.js", ["/r/node_modules/react/index.js"]),
      ch("assets/fremd.js", ["/r/src/fremd.jsx"]),
    ];
    const r = maVorratListe(chunks, ["src/modules/ma/MeineUnterschriften.jsx"]);
    expect(r.ohne).toEqual([]);
    expect(r.liste).toEqual(["/assets/geteilt-x.js", "/assets/stil.css", "/assets/vendor-y.js"]);
  });
  it("un écran sans chunk est signalé (le build échoue)", () => {
    const r = maVorratListe([ch("assets/a.js", ["/r/src/a.jsx"])], MA_FAUL);
    expect(r.ohne.length).toBe(25);
    // restes 2 B (10.11.2026) : la liste EXACTE — les 13 écrans du 06.11, plus l'onglet Team du MA (TeamMaB1), jamais précaché jusque-là.
    expect(MA_FAUL).toEqual(["src/modules/audit/components/MaNkErklaerungen.jsx", "src/modules/notation/components/MaStellungnahme.jsx",
      "src/modules/kraftstoff/components/KraftstoffBereich.jsx", "src/modules/ln/components/SakraLnBereich.jsx", "src/components/MaDokument.jsx",
      "src/components/SakraMappe.jsx", "src/modules/chat/components/MaChatSchichten.jsx", "src/modules/audit/components/MaAbweichungMelden.jsx",
      "src/modules/assistent/components/AssistentFrage.jsx", "src/modules/ma/MeineUnterschriften.jsx", "src/modules/antraege/components/MaSonstigeAntraege.jsx",
      "src/modules/anschlaege/components/MaAnschlaege.jsx", "src/modules/material/components/MaterialMaBereich.jsx", "src/modules/maTeamB1/TeamMaB1.jsx",
      // M1.ba-10 (11.11.2026) : les six écrans faul que le MA rend depuis (onglets Tank et Material mesurés en panne hors ligne) — banc ba10-ma-vorrat-vollstaendig
      "src/modules/maB3/KraftstoffEinstieg.jsx", "src/modules/maB3/MaterialMaEinstieg.jsx", "src/modules/chat/maKanaele/MaTeamKanaele.jsx",
      "src/modules/chat/components/AlleMitarbeiterKanal.jsx", "src/modules/ma-profil/ProfilMaquette.jsx", "src/modules/smart/components/LageMitarbeiter.jsx",
      // MA-TELEFON (23.12.2026) : le protocole de véhicule et les preuves de groupe, rendus par le MA et absents du vorrat
      "src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx", "src/modules/chat/components/TeamGruppen.jsx", "src/modules/zeitbefund/components/Zeiterfassung.jsx",
      "src/modules/assistent/components/JaWarten1224.jsx",   // 24.12.2026 (Z1) : rendu par le MA, absent du vorrat
      // 24.12.2026 (team:wily_faden_1224) : « Frag Wily », le chat de Team ; c'est Team qui le charge (wilyTeam1224/imTeam.js), pas App.jsx
      "src/modules/wilyTeam1224/WilyFaden.jsx"]);
    // chaque écran de la liste existe, et App.jsx le charge bien par `faul(() => import(…))` (un écran statique n'aurait pas de chunk à lui)
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8"), imTeam = fs.readFileSync("src/modules/wilyTeam1224/imTeam.js", "utf8");
    for (const q of MA_FAUL) {
      expect(fs.existsSync(q), q).toBe(true);
      if (q === "src/modules/wilyTeam1224/WilyFaden.jsx") { expect(imTeam).toContain('faul(() => import("./WilyFaden.jsx"))'); continue; }
      expect(app.includes(`faul(()=>import("../${q.slice(4)}"))`) || app.includes(`faul(() => import("../${q.slice(4)}"))`) || app.includes(`faul(()=>import("../${q.slice(4)}").then(`) || app.includes(`faul(()=>import("../${q.slice(4)}"),{still:true})`), q).toBe(true);
    }
    const p = maVorrat(["src/nirgends.jsx"]);
    const ctx = { error: (m) => { throw new Error(m); } };
    expect(() => p.generateBundle.call(ctx, {}, { a: ch("assets/a.js", ["/r/src/a.jsx"]) })).toThrow(/sans chunk/);
  });
  it("writeBundle remplace le marqueur, et échoue s'il manque", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ma-vorrat-"));
    const ctx = { error: (m) => { throw new Error(m); } };
    const p = maVorrat(["src/a.jsx"]);
    p.generateBundle.call(ctx, {}, { a: ch("assets/a.js", ["/r/src/a.jsx"]) });
    fs.writeFileSync(path.join(dir, "sw.js"), "const MA_VORRAT = " + MARKE + ";");
    p.writeBundle.call(ctx, { dir });
    expect(fs.readFileSync(path.join(dir, "sw.js"), "utf8")).toBe('const MA_VORRAT = ["/assets/a.js"];');
    expect(() => p.writeBundle.call(ctx, { dir })).toThrow(/marqueur/);
  });
});
