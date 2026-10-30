// ============================================================
//  COCKPIT-TEST K4 · KAPITEL 16 « Material, Lager und Verbrauch »
//  (Koordinator #43 6524718187, Phase A — lokal, reine Funktionen).
//  Jeder Punkt K16.n der Beschreibung hat hier seine Bank. Grün = Wache.
//  Ein ROT-Punkt steht als `it.fails` (Testzweig rot heißt « gefunden »).
//  Katalog : docs/COCKPIT-TEST/K4-K16-KATALOG.md
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import {
  MATERIAL_STAMMDATEN, materialVerlauf, materialPlanStatus, artikelStand, lagerInventar, inventarRadar,
  inventarKennzahlen, offeneRueckgaben, verfolgungKennzahlen, meinMaterial, scanTreffer, matArtikelCode,
  mengeZahl, materialEngpass, stornoMaterial, nachbestellRadar, materialBestand, materialPlanMonatStopp,
} from "../../modules/material/logic.js";
import { bewegungenLesen, planBedarf, schichtBilanz, istWert, IST_UNBEKANNT, ZUSTAND } from "../../modules/material/bewegung.js";
import { offeneMeldungen, nichtErhaltenFehler, materialNichtErhaltenQuelle } from "../../modules/material/nichterhalten.js";

const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const KAT = MATERIAL_STAMMDATEN;
const art = (id, bestand, extra = {}) => ({ ...KAT.find((a) => a.id === id), bestand, ...extra });
const NOW = new Date("2026-10-28T10:00:00");
const tage = (n, status = "") => Array.from({ length: 7 }, (_, d) => (d < n ? { uhrzeit: "07:00-15:00", status } : {}));
const kasten = (titel, mat, n = 3, status = "") => ({ titles: [titel, "", "", "", "", "", ""], days: tage(n, status), pers: [], mat });
const woche = (monday, ...blocks) => ({ tag: "KW", monday, blocks });
const SH2 = art("std-sh2-scheibe", 10, { preis: 12.5, mindest: 4 });
const EG = art("std-erdungsgarnitur", 3, { preis: 80, mindest: 5 });
const aus = (id, artikelId, menge, baustelle, empfaenger, ts) => ({ id, artikelId, typ: "ausgabe", menge, baustelle, empfaenger, wer: "Lager", ts });
const rueck = (id, artikelId, menge, baustelle, wer, ts) => ({ id, artikelId, typ: "rueckgabe", menge, baustelle, wer, ts });

describe("K16 · Der Bedarf entsteht an der Schicht", () => {
  const plan = [woche("2026-10-26",
    kasten("Bf T", [{ tag: 0, name: "Sh2 Scheiben", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk", status: "", standort: "Gleis 3" },
      { tag: 2, name: "Erdungsgarnitur", menge: "2", status: "", standort: "" }]))];

  it("K16.1 je Baustelle und Tag sichtbar, welches Material an welchem Tag gebraucht wird", () => {
    const v = materialVerlauf(plan);
    expect(v.map((x) => [x.baustelle, x.dateIso, x.name])).toEqual([
      ["Bf T", "2026-10-28", "Erdungsgarnitur"], ["Bf T", "2026-10-26", "Sh2 Scheiben"]]);
  });

  it("K16.2 eine Position trägt Artikel, Menge, Ort und Bearbeitungsstand", () => {
    const [, sh2] = materialVerlauf(plan, { inventar: [SH2] });
    expect(sh2).toMatchObject({ artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk", standort: "Gleis 3" });
    expect(typeof sh2.status).toBe("string");
    expect(sh2.status.length).toBeGreaterThan(0);
    expect(APP).toMatch(/const addMat=\(bi,d\)=>mutMat\(w=>\{w\.blocks\[bi\]\.mat\.push\(\{tag:d,artikelId:"",name:"",menge:"",status:"",standort:""\}\)/);
  });

  it("K16.3 Ergänzungen: im Kasten kommt am Tag eine Position dazu, solange der Monat offen ist", async () => {
    expect(APP).toMatch(/data-anker="wochenplan\.material\.hinzufuegen" onClick=\{\(\)=>addMat/);
    const ref = { wi: 0, bi: 0, mi: 0 };
    expect(await materialPlanMonatStopp(plan, ref, async () => false)).toBe("");
    expect(await materialPlanMonatStopp(plan, ref, async () => true)).toBeTruthy();
  });
});

describe("K16 · Bewegungen statt Vermutungen", () => {
  it("K16.4 Ausgabe und Rücknahme werden gebucht und ändern den Stand", () => {
    const b = [aus("a1", SH2.id, 4, "Bf T", "Mitarbeiter A", "2026-10-26T07:00:00Z")];
    expect(artikelStand(SH2, b)).toMatchObject({ bestand: 10, draussen: 4, imLager: 6 });
    b.push(rueck("r1", SH2.id, 4, "Bf T", "Mitarbeiter A", "2026-10-27T16:00:00Z"));
    expect(artikelStand(SH2, b)).toMatchObject({ draussen: 0, imLager: 10 });
  });

  it("K16.5 der Mitarbeiter sieht seinen übernommenen Bestand (offene Rückgabe)", () => {
    const b = [aus("a1", SH2.id, 4, "Bf T", "Mitarbeiter A", "2026-10-26T07:00:00Z"),
      rueck("r1", SH2.id, 1, "Bf T", "Mitarbeiter A", "2026-10-27T16:00:00Z")];
    const mein = meinMaterial([SH2], b, "Mitarbeiter A");
    expect(mein).toHaveLength(1);
    expect(mein[0]).toMatchObject({ artikelId: SH2.id, menge: 3 });
    expect(meinMaterial([SH2], b, "Mitarbeiter B")).toEqual([]);
  });

  it("K16.6 „nicht erhalten“ wird eine offene Klärung, bis eine Übergabe es erledigt", () => {
    const m = { artikelId: SH2.id, artikel: "Sh2 Scheiben", person: "Mitarbeiter A", baustelle: "Bf T", datum: "2026-10-26", gemeldetAm: "2026-10-26T08:00:00Z" };
    expect(nichtErhaltenFehler(m)).toBeNull();
    expect(offeneMeldungen([m], [])).toHaveLength(1);
    expect(materialNichtErhaltenQuelle([m], [])).toHaveLength(1);
    const nach = [aus("a2", SH2.id, 6, "Bf T", "Mitarbeiter A", "2026-10-26T09:00:00Z")];
    expect(offeneMeldungen([m], nach)).toEqual([]);
    // nicht gelesen ≠ leer
    expect(offeneMeldungen(null, [])).toBeNull();
  });

  it("K16.7 QR/Scan: der Etikett-Code führt zum Artikel (auch mit Einheitsnummer)", () => {
    const code = matArtikelCode(SH2);
    expect(scanTreffer(code, [SH2, EG]).ids).toEqual(new Set([SH2.id]));
    expect(scanTreffer(code + "-007", [SH2, EG]).einheitNr).toBe(7);
    expect(scanTreffer("M-UNBEKANNT", [SH2, EG]).artikel).toEqual([]);
  });

  it("K16.8 fehlende Mengen sind keine Nullwerte", () => {
    expect(mengeZahl("")).toBeNull();
    expect(mengeZahl(null)).toBeNull();
    expect(nachbestellRadar([{ name: "X", menge: "" }], { X: "5" })).toEqual([]);
    const { bewegungen } = bewegungenLesen([{ typ: "verbrauch", artikelId: SH2.id, menge: "", schicht: { baustelle: "Bf T", tag: "2026-10-26" } }]);
    const bil = schichtBilanz({ bewegungen, schicht: { baustelle: "Bf T", tag: "2026-10-26" } });
    expect(bil.zeilen[0].bestaetigterVerbrauch).toBeNull();
    expect(istWert(bil.zeilen[0]).wert).toBeNull();
    expect(IST_UNBEKANNT).toBe("unbekannt / zu bestätigen");
  });
});

describe("K16 · Begriffe: Reserviert, Ausgegeben, Zurückgegeben, Verbraucht", () => {
  const schicht = { baustelle: "Bf T", tag: "2026-10-26" };
  const bedarf = planBedarf([{ artikelId: SH2.id, name: "Sh2 Scheiben", menge: "6", einheit: "Stk", tag: "2026-10-26" }]);

  it("K16.9 Reserviert ist Bedarf, kein Beweis einer Übergabe", () => {
    const bil = schichtBilanz({ bedarf, bewegungen: [], schicht });
    expect(bil.zeilen[0]).toMatchObject({ reserviert: 6, ausgegeben: 0, zustand: ZUSTAND.RESERVIERT });
    expect(materialPlanStatus({ name: "Sh2 Scheiben", artikelId: SH2.id }, "Bf T", [SH2], [], []).status).toBe("Ausgabe geplant");
  });

  it("K16.10 Ausgegeben ist eine erfasste Bewegung — und kein Verbrauch", () => {
    const { bewegungen } = bewegungenLesen([{ typ: "ausgabe", artikelId: SH2.id, menge: "6", schicht }]);
    const z = schichtBilanz({ bedarf, bewegungen, schicht }).zeilen[0];
    expect(z).toMatchObject({ ausgegeben: 6, benutzt: 0, bestaetigterVerbrauch: null, zustand: ZUSTAND.AUSGEGEBEN });
  });

  it("K16.11 Zurückgegeben nur durch Rückbewegung, nicht weil der Einsatz vorbei ist", () => {
    const weeks = [woche("2026-10-12", kasten("Bf Z", [{ tag: 0, name: "Sh2 Scheiben", artikelId: SH2.id, menge: "4" }], 2))];
    const b = [aus("a1", SH2.id, 4, "Bf Z", "Mitarbeiter A", "2026-10-12T07:00:00Z")];
    const [o] = offeneRueckgaben([SH2], b, weeks, NOW, []);
    expect(o).toMatchObject({ baustelle: "Bf Z", menge: 4, einsatzVorbei: true, ueberfaellig: true });
    expect(artikelStand(SH2, b).draussen).toBe(4);
  });

  it("K16.12 Verbraucht ist ausdrücklich gebuchter Verbrauch mit Artikel und Menge", () => {
    const { bewegungen } = bewegungenLesen([
      { typ: "ausgabe", artikelId: SH2.id, menge: "6", schicht },
      { typ: "verbrauch", artikelId: SH2.id, menge: "2", einheit: "Stk", schicht }]);
    const z = schichtBilanz({ bedarf, bewegungen, schicht }).zeilen[0];
    expect(z.bestaetigterVerbrauch).toBe(2);
    expect(istWert(z)).toMatchObject({ wert: "2 Stk", bestaetigt: true });
  });
});

describe("K16 · Bestand und Radare", () => {
  const b = [aus("a1", SH2.id, 7, "Bf T", "Mitarbeiter A", "2026-10-26T07:00:00Z"), aus("a2", EG.id, 1, "Bf T", "Mitarbeiter A", "2026-10-26T07:00:00Z")];

  it("K16.13 das Inventar zeigt die Lagerlage (Bestand, draußen, verfügbar)", () => {
    const inv = lagerInventar([SH2, EG], [], { bewegungen: b });
    const sh2 = inv.find((a) => a.id === SH2.id);
    expect(sh2).toMatchObject({ bestand: 10, draussen: 7, verfuegbar: 3 });
  });

  it("K16.14 der Nachbestell-Radar weist auf knappe Mengen hin", () => {
    const inv = lagerInventar([SH2, EG], [], { bewegungen: b });
    const radar = inventarRadar(inv);
    expect(radar.map((a) => a.id).sort()).toEqual([EG.id, SH2.id].sort());
    expect(radar.find((a) => a.id === EG.id).fehlt).toBe(3);
    expect(inventarKennzahlen(inv).unterMindest).toBe(2);
  });

  it("K16.15a der Rückgabe-Radar zeigt, was noch draußen ist", () => {
    const offen = offeneRueckgaben([SH2, EG], b, [], NOW, []);
    expect(offen.map((o) => [o.artikelId, o.baustelle, o.menge]).sort()).toEqual([[EG.id, "Bf T", 1], [SH2.id, "Bf T", 7]].sort());
    expect(verfolgungKennzahlen([SH2, EG], b, [], NOW, [])).toMatchObject({ artikelDraussen: 2, mengeDraussen: 8 });
  });

  // ROT auf Prod: Die Beschreibung sagt « … und welchen Wert diese Bestände haben ». Der Schirm
  // « Bestand & Radar » (App.jsx:15505, gezeigt in :15827) rechnet den Wert als Summe EINES Stückpreises je
  // Artikel, nicht Menge × Preis. Fix in fix/k3-material-mittel @ 8fa75ad33 (radarWertDraussen, 11-M1).
  it.fails("K16.15b ROT — der Wert des Draußen-Bestands ist Menge × Preis", () => {
    const PROD = "const radarW=inventar.reduce((s,a)=>s+(radar.some(r=>r.artikelId===a.id)?a.preis:0),0);";
    expect(APP.includes(PROD)).toBe(true);   // die Prod-Formel, wörtlich
    const radar = offeneRueckgaben([SH2, EG], b, [], NOW, []);
    const inventar = [SH2, EG];
    const radarW = inventar.reduce((s, a) => s + (radar.some((r) => r.artikelId === a.id) ? a.preis : 0), 0);
    expect(radarW).toBe(7 * 12.5 + 1 * 80);   // Prod: 92,5 statt 167,5
  });

  it("K16.16 die Materiallage einer Schicht stellt Reservierung und Bewegungen gegenüber", () => {
    const schicht = { baustelle: "Bf T", tag: "2026-10-26" };
    const bedarf = planBedarf([{ artikelId: SH2.id, name: "Sh2 Scheiben", menge: "6", tag: "2026-10-26" }]);
    const { bewegungen } = bewegungenLesen([{ typ: "ausgabe", artikelId: SH2.id, menge: "4", schicht },
      { typ: "rueckgabe", artikelId: SH2.id, menge: "1", schicht }]);
    const z = schichtBilanz({ bedarf, bewegungen, schicht }).zeilen[0];
    expect(z).toMatchObject({ reserviert: 6, ausgegeben: 4, zurueck: 1, offen: 3 });
  });
});

describe("K16 · Was eine Stornierung bedeutet", () => {
  const schicht = { baustelle: "Bf T", tag: "2026-10-26" };
  const bedarf = planBedarf([{ artikelId: SH2.id, name: "Sh2 Scheiben", menge: "6", tag: "2026-10-26" }]);

  it("K16.17 eine stornierte Schicht hebt die Reservierung auf (Bilanz, Plan, Engpass)", () => {
    const z = schichtBilanz({ bedarf, bewegungen: [], schicht, storniert: true }).zeilen[0];
    expect(z).toMatchObject({ reserviert: null, geplant: null, widerrufen: { menge: 6, grund: "Schicht storniert" } });
    const offenPlan = [woche("2026-11-02", kasten("Bf T", [{ tag: 0, name: "Sh2 Scheiben", artikelId: SH2.id, menge: "20" }], 1))];
    const stornoPlan = [woche("2026-11-02", kasten("Bf T", [{ tag: 0, name: "Sh2 Scheiben", artikelId: SH2.id, menge: "20" }], 1, "Storniert"))];
    expect(materialEngpass([SH2], [], offenPlan, { now: NOW, alle: true }).length).toBe(1);
    expect(materialEngpass([SH2], [], stornoPlan, { now: NOW, alle: true })).toEqual([]);
    expect(stornoMaterial(materialVerlauf(stornoPlan))).toHaveLength(1);
  });

  it("K16.18 bereits gebuchte Bewegungen bleiben bei Storno bestehen", () => {
    const { bewegungen } = bewegungenLesen([{ typ: "ausgabe", artikelId: SH2.id, menge: "4", schicht }]);
    const z = schichtBilanz({ bedarf, bewegungen, schicht, storniert: true }).zeilen[0];
    expect(z).toMatchObject({ ausgegeben: 4, offen: 4, zustand: ZUSTAND.AUSGEGEBEN });
  });

  it("K16.19 Verbrauch wird nicht aus einer Mengendifferenz geschätzt", () => {
    const { bewegungen } = bewegungenLesen([{ typ: "ausgabe", artikelId: SH2.id, menge: "10", schicht },
      { typ: "rueckgabe", artikelId: SH2.id, menge: "4", schicht }]);
    const z = schichtBilanz({ bedarf, bewegungen, schicht }).zeilen[0];
    expect(z.bestaetigterVerbrauch).toBeNull();
    expect(istWert(z).wert).toBeNull();
    expect(materialBestand).toBeTypeOf("function");
  });
});
