// ============================================================
//  30.10.2026 · K4-L-FEHLERTEXTE · Audit G6 (37-2, 22 #2/#3, 21 F11, 25 #12)
//  Ein Lesefehler sieht nicht mehr aus wie « keine Einträge » :
//   ① `sGet` wirft weiterhin nie, meldet den Ausfall aber (lib/leseFehler.js),
//     eine gelungene Lesung löscht ihn wieder ; eine tote Sitzung zählt nicht.
//   ② der Ausfall speist das vorhandene Band « Quelle fehlt » (kvEigen) — nur
//     online — und nur, was dieses Modul gemeldet hat, wird dort gelöscht.
//   ③ `<LeerOderFehler>` zeigt dann den Fehler mit « Erneut laden » ; der Knopf
//     liest neu, und eine gelungene Lesung bringt den leeren Zustand zurück.
//   ④ die nachgerüsteten Schirme sind verdrahtet (App.jsx MA-Anträge/Nachrichten/
//     Plan, Datencenter, Dokumentationsarchiv, Projekte).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { leseFehlerFuer, leseFehlerListe, _leseFehlerVergessen, leseFehlerErneut } from "../../lib/leseFehler.js";
import { quelleFehltListe, quelleFehltMelden, quelleWiederDa } from "../../lib/kvEigen.js";
import { LeerOderFehler } from "../../components/LeseFehler.jsx";
import { quelle } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

let echt;
let antwort;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  try { localStorage.clear(); } catch { /* */ }
  _leseFehlerVergessen();
  setDemo(false);
  globalThis.window = globalThis.window || {};
  echt = globalThis.window.storage;
  antwort = null;
  globalThis.window.storage = {
    get: async (key) => { if (antwort instanceof Error) throw antwort; return antwort ? { key, value: JSON.stringify(antwort), version: 1 } : null; },
    set: async () => ({ ok: true }),
  };
});
afterEach(() => { globalThis.window.storage = echt; setDemo(true); _leseFehlerVergessen(); });

describe("G6 ① sGet meldet den Ausfall, ohne zu werfen", () => {
  it("Netzfehler : Rückfall wie bisher, aber der Fehler ist abfragbar ; Erfolg löscht ihn", async () => {
    antwort = Object.assign(new Error("Failed to fetch"), { name: "TypeError" });
    await expect(sGet("state:antraege", [])).resolves.toEqual([]);
    const f = leseFehlerFuer("state:antraege");
    expect(f && f.key).toBe("state:antraege");
    expect(f.roh).toBe("Failed to fetch");
    expect(leseFehlerFuer(["state:msgs"])).toBe(null);
    antwort = [{ id: 1 }];
    await expect(sGet("state:antraege", [])).resolves.toEqual([{ id: 1 }]);
    expect(leseFehlerFuer("state:antraege")).toBe(null);
  });
  it("Familie mit * : plan:week:* trifft eine gefallene Woche", async () => {
    antwort = Object.assign(new Error("Lesen hat nicht geantwortet"), { status: 408 });
    await sGet("plan:week:2026-10-26", null);
    expect(leseFehlerFuer("plan:week:*")).not.toBe(null);
  });
  it("tote Sitzung (401) bleibt bei der Sitzungswache, kein Lesefehler", async () => {
    antwort = Object.assign(new Error("JWT expired"), { status: 401 });
    await sGet("state:antraege", []);
    expect(leseFehlerListe()).toEqual([]);
  });
});

describe("G6 ② das Band « Quelle fehlt » hört mit", () => {
  it("online gemeldet, nach Erfolg wieder weg", async () => {
    antwort = new Error("Failed to fetch");
    await sGet("state:msgs", []);
    expect(quelleFehltListe()).toContain("state:msgs");
    antwort = [];
    await sGet("state:msgs", []);
    expect(quelleFehltListe()).not.toContain("state:msgs");
  });
  it("eine leere Projektion (kvEigen selbst) wird von einer gelungenen Lesung NICHT gelöscht", async () => {
    quelleFehltMelden("state:fuhrpark");
    antwort = [];
    await sGet("state:fuhrpark", []);
    expect(quelleFehltListe()).toContain("state:fuhrpark");
    quelleWiederDa("state:fuhrpark");
  });
});

describe("G6 ③ der leere Zustand wird zur Fehlerform mit « Erneut laden »", () => {
  it("Fehler → Hinweis + Knopf « Erneut laden » statt « Noch keine Anträge. »", async () => {
    antwort = new Error("Failed to fetch");
    await sGet("state:antraege", []);
    const html = renderToStaticMarkup(<LeerOderFehler quelle={["state:antraege"]}>Noch keine Anträge.</LeerOderFehler>);
    expect(html).toMatch(/role="alert"/);
    expect(html).toMatch(/Konnte nicht geladen werden/);
    expect(html).toMatch(/<button[^>]*>Erneut laden<\/button>/);
    expect(html).not.toMatch(/Noch keine Anträge/);
  });
  it("ohne Fehler bleibt der leere Zustand, wie er war", () => {
    expect(renderToStaticMarkup(<LeerOderFehler quelle="state:antraege">Noch keine Anträge.</LeerOderFehler>))
      .toBe('<div class="empty">Noch keine Anträge.</div>');
  });
  it("leseFehlerErneut meldet, ob der Fehler bleibt", async () => {
    antwort = new Error("Failed to fetch");
    await sGet("state:buero", []);
    expect(await leseFehlerErneut(["state:buero"])).toBe(true);
    antwort = [];
    expect(await leseFehlerErneut(["state:buero"])).toBe(false);
  });
});

describe("G6 ④ die Schirme sind verdrahtet", () => {
  const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  it("App.jsx : Empty kennt `quelle`, MA-Anträge/Nachrichten/Plan tragen ihre Quelle, « Erneut laden » relit par refresh", () => {
    const app = quelle();
    // RÉÉCRIT ET DÉCLARÉ (FAUTE T28-2, 12.11, M2.chef-uniques-a) : Empty prend aussi `schalterQuelle` (lue sous ui:fehlerzustand) ;
    // `quelle` reste le premier mot et l'emporte toujours.
    expect(app).toMatch(/function Empty\(\{children,quelle:q=null,schalterQuelle=null,onErneut=null\}\)/);
    expect(app).toContain("const quelle=q||(schalterQuelle&&fehlerzustandAn()?schalterQuelle:null);");
    expect(app).toMatch(/<Empty quelle=\{\["state:antraege","state:sonstige_antraege"\]\}>\{tt\("Noch keine Anträge\."\)\}/);
    expect(app).toMatch(/<Empty quelle="state:msgs">\{tt\("Noch keine Mitteilungen mit der Disposition\."\)\}/);
    expect((app.match(/<Empty quelle="plan:week:\*">/g) || []).length).toBe(2);
    expect(app).toMatch(/leseFehlerRelesenSetzen\(keys=>refresh\(\{keys\}\)\)/);
  });
  it("Datencenter : Lesefehler und fehlende Quellen über der Liste, nicht « Noch keine Dokumente »", () => {
    const v = lies("../../modules/datencenter/components/DatencenterView.jsx");
    expect(v).toMatch(/dz\.quellenFehler \|\| dz\.statusFehler/);
    expect(v).toMatch(/\(dz\.fehlendeQuellen \|\| \[\]\)\.length > 0/);
    expect(v).toMatch(/!dz\.laedt && !dz\.quellenFehler && !zeilen\.length/);
    const h = lies("../../modules/datencenter/hooks.js");
    expect(h).toMatch(/quellenFehler: !!quellenQ\.isError/);
    expect(h).toMatch(/statusFehler: !!statusQ\.isError/);
  });
  it("Dokumentationsarchiv und Projekte : der Fehler ist kein leeres Archiv / keine leere Liste", () => {
    const d = lies("../../modules/dokumentation/components/DokumentationBereich.jsx");
    // rev-dokumentation 3 (11.11.2026) : la lecture tombée garde son drapeau ; seule la DERNIÈRE lecture (l'Abteilung choisie) l'écrit.
    expect(d).toMatch(/\.catch\(\(\) => \{ if \(!lauf\.archiv\.gilt\(meinLauf\)\) return; setArchiv\(\[\]\); setArchivFehler\(true\); \}\)/);
    expect(d).toMatch(/archivFehler \? <LeseFehlerHinweis/);
    const p = lies("../../modules/projekte/components/ProjekteBereich.jsx");
    expect(p).toMatch(/q\.isError \? <LeseFehlerHinweis/);
  });
});
