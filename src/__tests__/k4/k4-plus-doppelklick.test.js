// ============================================================
//  29.10.2026 · K4-PLUS (Leitstand K4 ; Koordinator #43 6493588420) —
//  DIE « + … »-KNÖPFE BEIM DOPPELKLICK. Gleiches Muster wie K4-BUERO-NAME
//  (« + Mitarbeiter » : zwei Klicks = zwei Fichen, gemessen im Browser).
//
//  Die Bank spielt die Gesten SO, WIE App.jsx SIE SCHREIBT : die Körper werden
//  aus der Quelle geschnitten und mit Doubles ausgeführt. Zwischen den zwei
//  Klicks rendert React neu (React 18 : ein diskretes Ereignis wird vor dem
//  nächsten abgearbeitet) — der zweite Klick sieht also den Zustand NACH dem
//  ersten. Kein DOM in dieser Bank.
//
//  Gemessene Ursache (vor dem Fix) :
//   ① « + Baustelle » (`addB`) : die Sperre `addLaeuft` wird im `finally`
//     derselben Funktion wieder gelöst — sie hält keinen zweiten Klick ;
//     zwei leere Kästen, zweimal `kasten_angelegt` im Verlauf.
//   ② Wochenmatrix « ＋ Baustelle » (`addForDay`) : gar keine Sperre ;
//     zwei Kästen am selben Tag.
//   ③ « + Material » : zwei leere Positionen im Kasten.
//   ④ « + Zuschlag-Regel » : zwei « Neuer Zuschlag » (zwei uid(), zwei
//     Lohnart-Nummern verbraucht, zwei Journal-Zeilen).
//  Fälle je Geste : (a) Doppelklick → EINE Anlage ; (b) zwei gewollte Klicks,
//  das erste Schreiben ist bestätigt und 1,5 s vorbei → zwei Anlagen ;
//  (c) zweiter Klick nach 1,5 s, das erste Schreiben ist NOCH OFFEN (langsames
//  Netz) → EINE Anlage ; (d) das Schreiben hängt → nach der Frist (20 s) ist
//  die Geste wieder frei (keine Dauersperre).
//  ⑤ Stammdaten-Listen (Pausenstufe, Funktion) : eine leere Zeile je Klick,
//  ohne id — Bewertung « kosmetisch » (siehe Kopf von ⑤) ; Dauer-Messung,
//  ohne Fix.
//
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../lib/woche.js";
import { markeSetzen } from "../../lib/tagMarken.js";
import { naechsteFreieLohnart, mitFestenLohnarten } from "../../lib/lohn.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const schnitt = (von, bis, ab = 0) => {
  const i = APP.indexOf(von, ab);
  const j = APP.indexOf(bis, i + von.length);
  if (i < 0 || j < 0) throw new Error(`Schnitt nicht gefunden: ${von} … ${bis}`);
  return APP.slice(i, j);
};
const klon = (x) => JSON.parse(JSON.stringify(x));
// Les ancres de découpe doivent exister (sinon la tranche ne prouverait rien) — 08.11.2026, ancre de fin recalée.
describe("K4-PLUS · les ancres de découpe existent", () => {
  it("addB et addForDay se découpent entre des ancres présentes dans App.jsx", () => {
    for (const [von, bis] of [["const addB=()=>{", "\n  // Wortlaut 375 : une marque du jour"], ["const addForDay=(d)=>{", "\n  // Wortlaut 25.07 (28) : la miniature demande confirmation"]]) {
      const i = APP.indexOf(von);
      expect(i, `ancre de début absente : ${von}`).toBeGreaterThanOrEqual(0);
      expect(APP.indexOf(bis, i + von.length), `ancre de fin absente : ${bis.trim()}`).toBeGreaterThanOrEqual(0);
    }
  });
});
// Das Schreiben (Woche bzw. Stammdaten) als offene Zusage, die die Bank bestätigt.
const schreibungen = () => { const offen = []; return { offen, neu: () => new Promise((r) => offen.push(r)), alleBestaetigen: () => offen.splice(0).forEach((r) => r(true)) }; };
const modul = async (p) => { try { return await import(p); } catch { return {}; } };

// Die Sperre des Fix (vor dem Fix gibt es sie nicht : dann lässt das Double alles durch).
async function sperreFuer() {
  const m = await modul("../../lib/doppelklick.js");
  if (m.doppelklickSperre) return m.doppelklickSperre();
  return { frei: () => true };
}

// ---------- ① ② Kasten anlegen (PlanEdit) ----------
async function planGesten() {
  const sperre = await sperreFuer();
  const stand = { week: { tag: "26.10-01.11.26", blocks: [emptyBlock()] }, spur: [], offen: [], schreib: schreibungen() };
  const mut = (fn) => { const w = klon(stand.week); fn(w); stand.week = w; };
  const addLaeuft = { current: false };
  const koerperB = schnitt("const addB=()=>{", "\n  // Wortlaut 375 : une marque du jour");
  // ancre recalée, la fin de découpe startResize n'existe plus (08.11.2026, poignée .wm-resize retirée)
  const koerperD = schnitt("const addForDay=(d)=>{", "\n  // Wortlaut 25.07 (28) : la miniature demande confirmation");
  // Ein « Render » : die Handler werden aus dem AKTUELLEN Zustand gebaut.
  const render = () => new Function("week", "mut", "emptyBlock", "markeSetzen", "nurLesen", "wocheSperrt", "monatSperrt", "addLaeuft",
    "kastenAngelegt", "openKasten", "doppelklick", "wocheFertig",
    `${koerperB};\n${koerperD};\nreturn { addB, addForDay };`)(
    stand.week, mut, emptyBlock, markeSetzen, false, () => false, () => false, addLaeuft,
    (idx) => stand.spur.push(["kasten_angelegt", idx]), (idx) => stand.offen.push(idx), sperre, () => stand.schreib.neu());
  return { stand, render };
}

// ---------- ③ + Material ----------
async function materialGeste() {
  const sperre = await sperreFuer();
  const stand = { week: { tag: "26.10-01.11.26", blocks: [{ ...emptyBlock(), mat: [] }] }, schreib: schreibungen() };
  const mut = (fn) => { const w = klon(stand.week); fn(w); stand.week = w; };
  const koerper = schnitt('data-anker="mat.position-neu" onClick={', '}>{tt("+ Material")}').slice('data-anker="mat.position-neu" onClick={'.length);
  const render = () => new Function("mut", "bi", "week", "doppelklick", "wocheFertig", `return (${koerper});`)(mut, 0, stand.week, sperre, () => stand.schreib.neu());
  return { stand, render };
}

// ---------- ④ + Zuschlag-Regel ----------
async function zuschlagGeste() {
  const sperre = await sperreFuer();
  const stand = { sd: { zuschlaege: { regeln: [], feiertage: [] } }, journal: [], schreib: schreibungen() };
  const koerper = schnitt("const add=()=>{const la=naechsteFreieLohnart(Z.regeln);", "\n  // 04.09.2026, règle (1)");
  let n = 0;
  const render = () => new Function("Z", "sd", "setStammdaten", "journal", "naechsteFreieLohnart", "mitFestenLohnarten", "uid", "doppelklick",
    `${koerper};\nreturn add;`)(stand.sd.zuschlaege, stand.sd, (neu) => { stand.sd = neu; return stand.schreib.neu(); }, (...a) => stand.journal.push(a),
    naechsteFreieLohnart, mitFestenLohnarten, () => "z" + (++n), sperre);
  return { stand, render };
}

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-10-29T10:00:00Z")); });
afterEach(() => { vi.useRealTimers(); });
const doppelklick = async (render, arg) => { render()(arg); await vi.advanceTimersByTimeAsync(120); render()(arg); };

describe("K4-PLUS ① « + Baustelle » (addB)", () => {
  it("(a) Doppelklick → EIN neuer Kasten, EINE Spur", async () => {
    const { stand, render } = await planGesten();
    await doppelklick(() => render().addB);
    expect(stand.week.blocks).toHaveLength(2);
    expect(stand.spur).toHaveLength(1);
  });
  it("(b) zwei gewollte Klicks mit 1,5 s Abstand → zwei Kästen", async () => {
    const { stand, render } = await planGesten();
    render().addB(); await vi.advanceTimersByTimeAsync(10); stand.schreib.alleBestaetigen(); await vi.advanceTimersByTimeAsync(1500); render().addB();
    expect(stand.week.blocks).toHaveLength(3);
  });
});

describe("K4-PLUS ② Wochenmatrix « ＋ Baustelle » (addForDay)", () => {
  it("(a) Doppelklick am selben Tag → EIN Kasten", async () => {
    const { stand, render } = await planGesten();
    await doppelklick(() => render().addForDay, 2);
    expect(stand.week.blocks).toHaveLength(2);
    expect(stand.spur).toHaveLength(1);
  });
  it("(b) zwei Tage nacheinander geklickt (je ein Klick) → zwei Kästen", async () => {
    const { stand, render } = await planGesten();
    render().addForDay(1); await vi.advanceTimersByTimeAsync(120); render().addForDay(3);
    expect(stand.week.blocks).toHaveLength(3);
  });
  it("(b) derselbe Tag mit 1,5 s Abstand → zwei Kästen", async () => {
    const { stand, render } = await planGesten();
    render().addForDay(2); await vi.advanceTimersByTimeAsync(10); stand.schreib.alleBestaetigen(); await vi.advanceTimersByTimeAsync(1500); render().addForDay(2);
    expect(stand.week.blocks).toHaveLength(3);
  });
});

describe("K4-PLUS ③ « + Material »", () => {
  it("(a) Doppelklick → EINE neue Position", async () => {
    const { stand, render } = await materialGeste();
    await doppelklick(render);
    expect(stand.week.blocks[0].mat).toHaveLength(1);
  });
  it("(b) mit 1,5 s Abstand → zwei Positionen", async () => {
    const { stand, render } = await materialGeste();
    render()(); await vi.advanceTimersByTimeAsync(10); stand.schreib.alleBestaetigen(); await vi.advanceTimersByTimeAsync(1500); render()();
    expect(stand.week.blocks[0].mat).toHaveLength(2);
  });
});

describe("K4-PLUS ④ « + Zuschlag-Regel »", () => {
  it("(a) Doppelklick → EINE « Neuer Zuschlag », EINE Journal-Zeile", async () => {
    const { stand, render } = await zuschlagGeste();
    await doppelklick(render);
    expect(stand.sd.zuschlaege.regeln.map((r) => r.name)).toEqual(["Neuer Zuschlag"]);
    expect(stand.journal).toHaveLength(1);
  });
  it("(b) mit 1,5 s Abstand → zwei Regeln", async () => {
    const { stand, render } = await zuschlagGeste();
    render()(); await vi.advanceTimersByTimeAsync(10); stand.schreib.alleBestaetigen(); await vi.advanceTimersByTimeAsync(1500); render()();
    expect(stand.sd.zuschlaege.regeln).toHaveLength(2);
  });
});

// ---------- (c) langsames Netz, (d) Frist — je Geste ----------
const GESTEN = [
  ["① addB", planGesten, (g) => g.render().addB(), (st) => st.week.blocks.length - 1],
  ["② addForDay", planGesten, (g) => g.render().addForDay(2), (st) => st.week.blocks.length - 1],
  ["③ + Material", materialGeste, (g) => g.render()(), (st) => st.week.blocks[0].mat.length],
  ["④ + Zuschlag-Regel", zuschlagGeste, (g) => g.render()(), (st) => st.sd.zuschlaege.regeln.length],
];
describe("K4-PLUS (c)/(d) · die Sperre hält, solange das erste Schreiben läuft — mit Obergrenze", () => {
  for (const [name, bauen, klick, zahl] of GESTEN) {
    it(`${name} (c) zweiter Klick nach 1,5 s, erstes Schreiben noch offen → EINE Anlage`, async () => {
      const g = await bauen();
      klick(g); await vi.advanceTimersByTimeAsync(1500); klick(g);
      expect(zahl(g.stand)).toBe(1);
    });
    it(`${name} (d) das Schreiben hängt → nach 20 s ist die Geste wieder frei`, async () => {
      const g = await bauen();
      klick(g); await vi.advanceTimersByTimeAsync(21000); klick(g);
      expect(zahl(g.stand)).toBe(2);
    });
  }
});

// ---------- ⑤ Stammdaten-Listen : Bewertung, kein Fix ----------
//  Eine leere Zeile wirkt nicht : eine Funktion erst mit Code und Kürzel
//  (Hinweis am Schirm), eine Pausenstufe 0 h → 0 min zieht nichts ab. Zwei
//  leere Zeilen sind also kosmetisch (sichtbar, mit × entfernbar), kein Lohn-
//  oder Planfehler. Die Bank hält diese Bewertung fest.
describe("K4-PLUS ⑤ Stammdaten-Listen — Doppelklick legt zwei leere Zeilen an (kosmetisch, gemessen)", () => {
  const inline = (label) => {
    const ende = APP.indexOf(`}>＋ {tt("${label}")}`);
    const anfang = APP.lastIndexOf("onClick={", ende) + "onClick={".length;
    return APP.slice(anfang, ende);
  };
  for (const [label, feld] of [["Stufe hinzufügen", "pausenregel"], ["Funktion hinzufügen", "funktionen"]]) {
    it(`« ＋ ${label} » : zwei Klicks → zwei leere Zeilen, beide ohne Wirkung`, () => {
      let sd = { [feld]: feld === "pausenregel" ? [{ h: 6, min: 30 }] : [] };
      const render = () => new Function("sd", "setStammdaten", "pauseJournal", "setPausenregel", `return (${inline(label)});`)(
        sd, (n) => { sd = n; }, () => {}, () => {});
      render()(); render()();
      const neu = sd[feld].slice(feld === "pausenregel" ? 1 : 0);
      expect(neu).toHaveLength(2);
      for (const z of neu) expect(feld === "pausenregel" ? z.min : (z.code || "") + (z.kuerzel || "")).toBeFalsy();
    });
  }
});

// ---------- ⑥ die Zusage « Woche geschrieben » ist echt ----------
describe("K4-PLUS ⑥ · `schreibFile.fertig` hält, bis die Woche wirklich geschrieben ist — und App reicht sie durch", () => {
  it("fertig() bleibt offen über Ruhe (400 ms) UND Schreibung, und löst danach — auch nach einem Fehler", async () => {
    const { schreibFile } = await import("../../lib/schreibfile.js");
    let antwort; const fehler = [];
    const f = schreibFile({ schreiben: () => new Promise((r, nein) => { antwort = { r, nein }; }), verzoegerung: 400, aufFehler: (e) => fehler.push(e) });
    f.plane("W1", { blocks: [1] });
    let fertig = false; f.fertig("W1").then(() => { fertig = true; });
    await vi.advanceTimersByTimeAsync(1500);
    expect(fertig, "Schreibung noch offen").toBe(false);
    antwort.nein(new Error("Netz"));
    await vi.advanceTimersByTimeAsync(10);
    expect(fertig, "nach dem Fehler frei").toBe(true);
    expect(fehler).toHaveLength(1);
  });
  it("App : die Zusage geht an PlanEdit und MaterialView, `setStammdaten` gibt die seine zurück", () => {
    expect(APP).toMatch(/const wocheFertig=\(tag\)=>saveT\.current&&saveT\.current\.fertig\?saveT\.current\.fertig\(tag\)/);
    expect(APP).toContain("setDemoMode,updateWeek,wocheFertig,\n");
    expect(APP).toContain("function PlanEdit({data,week,wi,updateWeek,wocheFertig=null,");
    expect(APP).toContain("function MaterialView({data,week,updateWeek,wocheFertig=null,");
    expect(APP).toContain("return stammdatenFolge.plane(geordnet);};");
  });
});
