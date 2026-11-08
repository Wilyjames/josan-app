// ============================================================
//  r363.6 · K1-BAU-UKN2 — DELTA zu ROT K4-PRÜFER-48 (#43 6542285429).
//  Bank des SCHREIBWEGS « Sammel-Zuweisen » (mehrere Personen → ein Haus).
//
//  ① Die Warnung der Tür erreicht den, der drückt (S98 + S53, Regel 15) :
//    `auswirkungen` von `unterkunftZuordnen` werden je Person gesammelt und
//    nach der Schleife als « warn » gesagt — Haus vor Bett, wie
//    UnterkunftHaeuser.jsx. Dazu die Überbelegung : 4 Köpfe in ein Haus mit
//    2 freien Betten werden GESCHRIEBEN (Regel 15 : Warnung, nie Blockade)
//    und GESAGT. Vorher war « n zugewiesen ✓ » der einzige Toast.
//  ② Idempotenz : eine verlorene Antwort, derselbe Geste noch einmal → EINE
//    Belegung (der `clientRequestId` lebt im ref, bis die Tür antwortet).
//  ③ Das MA-Telefon wird nie gezeigt (nur ☎ des Hauses / Vermieters).
//  ④ Das Ziel des Hakens am Telefon (≤ 560 px) ist ≥ 44 px.
// ============================================================
/* global process */
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../lib/storage.js";
import { setActiveLang } from "../../i18n.js";
import { unterkunftRepository } from "../../modules/unterkunft/repository.js";
import { unterkunftZuordnen } from "../../lib/befehle.metier.js";
import { hausKonfliktSatz, bettKonfliktSatz } from "../../modules/unterkunft/logic.js";
import { ukBedarf, neueAnfragen, haeuserInDerNaehe, sammelZuweisen, sammelMeldungen } from "../../modules/unterkunft/ukBedarf.js";
import UnterkunftBedarf, { NeueAnfragen } from "../../modules/unterkunft/components/UnterkunftBedarf.jsx";
import { UK_BEDARF_CSS } from "../../styles/unterkunft-bedarf.js";

const AKTEUR = "P-UKN2-MANAGER";
const VON = "2026-10-26";
const BIS = "2026-10-30";
const quelle = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});
afterAll(() => setActiveLang("de"));

const person = (n, i) => ({ id: `Hbf Speyer\u0000${n}`, maId: `m${i + 1}`, name: n, von: VON, bis: BIS });
const VIER = ["P-UKN2-ANNA", "P-UKN2-BILAL", "P-UKN2-CARLO", "P-UKN2-DORA"].map(person);
let zaehler = 0;
const neuerRuf = () => `r-ukn2-${++zaehler}`;
const haus = (name, plaetze) => unterkunftRepository.anlegen({ name, typ: "Pension", plaetze,
  adresse: "P-UKN2-Bahnhofstr. 1, 67346 Speyer", baustelle: "Hbf Speyer" }, AKTEUR);
const belegungen = async (id) => ((await unterkunftRepository.liste()).find((x) => x.id === id) || {}).belegungen || [];

describe("UKN2 ① · Sammel-Zuweisen : die Warnung der Tür erreicht den, der drückt", () => {
  it("4 Köpfe in ein Haus mit 2 Betten : alle geschrieben (Regel 15), Erfolg UND warn-Toast mit dem Satz", async () => {
    const u = await haus("P-UKN2-PENSION", 2);
    const erg = await sammelZuweisen({ haus: { id: u.id, name: u.name, freiMin: 2 }, unterkunft: u, wahl: VIER, rufe: {},
      zuordnen: unterkunftZuordnen, akteur: AKTEUR, drole: "unterkunft", neuerRuf });
    expect(erg.gut, "Regel 15 : Warnung, nie Blockade — alle vier stehen drin").toBe(4);
    expect(await belegungen(u.id)).toHaveLength(4);
    expect(erg.erledigt).toEqual(VIER.map((p) => p.id));
    expect(erg.ueber).toBe(2);
    const m = sammelMeldungen({ id: u.id, name: u.name, freiMin: 2 }, erg);
    expect(m[0]).toEqual([`🏠 P-UKN2-PENSION: 4 zugewiesen ✓`, "ok"]);
    const warn = m.filter(([, typ]) => typ === "warn");
    expect(warn, "der Überbelegungs-Satz kommt als warn").toHaveLength(1);
    expect(warn[0][0]).toBe("⚠ P-UKN2-PENSION: überbelegt · 26.10.2026–30.10.2026: 4 Köpfe auf 2 Betten — 2 ohne Bett");
    expect(m.some(([, typ]) => typ === "err")).toBe(false);
  });

  it("dieselbe Person schläft dieselben Nächte schon anderswo : hausKonfliktSatz der echten Tür, als warn, vor der Überbelegung", async () => {
    const ost = await haus("P-UKN2-HAUS-OST", 3);
    await unterkunftRepository.belegen(ost.id, { maId: "m3", name: "P-UKN2-CARLO", von: VON, bis: "2026-10-27", bett: "" }, AKTEUR);
    const u = await haus("P-UKN2-PENSION", 2);
    const erg = await sammelZuweisen({ haus: { id: u.id, name: u.name, freiMin: 2 }, unterkunft: u, wahl: VIER, rufe: {},
      zuordnen: unterkunftZuordnen, akteur: AKTEUR, drole: "unterkunft", neuerRuf });
    expect(erg.gut).toBe(4);
    expect(erg.warnungen.map((w) => [w.name, w.art])).toEqual([["P-UKN2-CARLO", "haus"]]);
    expect(erg.warnungen[0].satz).toContain("P-UKN2-HAUS-OST");
    expect(erg.warnungen[0].satz).toContain("zweimal Miete für denselben Kopf");
    const m = sammelMeldungen({ id: u.id, name: u.name, freiMin: 2 }, erg);
    expect(m.map(([, t]) => t)).toEqual(["ok", "warn", "warn"]);
    expect(m[1][0]).toBe(`P-UKN2-CARLO: ${erg.warnungen[0].satz}`);
    expect(m[2][0]).toMatch(/überbelegt/);
  });

  it("Haus vor Bett, je Person ; Teilerfolg : Erfolg, warn und err kommen alle", async () => {
    const kH = [{ haus: "Haus X", von: VON, bis: BIS, wer: "A" }];
    const kB = [{ wer: "P-ALT", von: VON, bis: BIS }];
    const tuer = async ({ belegung }) => {
      if (belegung.name === "P-UKN2-DORA") throw new Error("Mitarbeiter fehlt");
      if (belegung.name === "P-UKN2-ANNA") return { auswirkungen: [{ was: "kosten" },
        { was: "bett_doppelt", bett: "B1", konflikte: kB }, { was: "haus_doppelt", konflikte: kH }] };
      if (belegung.name === "P-UKN2-BILAL") return { auswirkungen: [{ was: "bett_doppelt", bett: "B2", konflikte: kB }] };
      return { auswirkungen: [{ was: "kosten" }] };
    };
    const erg = await sammelZuweisen({ haus: { id: "u9", name: "H9" }, wahl: VIER, rufe: {}, zuordnen: tuer, akteur: AKTEUR, drole: "unterkunft", neuerRuf });
    expect(erg.gut).toBe(3);
    expect(erg.warnungen).toEqual([
      { name: "P-UKN2-ANNA", art: "haus", satz: hausKonfliktSatz(kH) },
      { name: "P-UKN2-BILAL", art: "bett", satz: bettKonfliktSatz("B2", kB) }]);
    expect(erg.erledigt).not.toContain(VIER[3].id);
    const m = sammelMeldungen({ id: "u9", name: "H9" }, erg);
    expect(m.map(([, t]) => t)).toEqual(["ok", "warn", "err"]);
    expect(m[1][0]).toBe(`P-UKN2-ANNA: ${hausKonfliktSatz(kH)} · P-UKN2-BILAL: ${bettKonfliktSatz("B2", kB)}`);
    expect(m[2][0]).toBe("P-UKN2-DORA: Mitarbeiter fehlt");
  });

  it("der Schirm gibt die Meldungen aus — mit ihrem Typ, nicht nur « zugewiesen ✓ »", () => {
    const src = quelle("src/modules/unterkunft/components/UnterkunftBedarf.jsx");
    const z = src.slice(src.indexOf("const zuweisen = async"), src.indexOf("const filter = ["));
    expect(z).toMatch(/await sammelZuweisen\(\{ haus, wahl, rufe: rufe\.current, zuordnen: unterkunftZuordnen,/);
    expect(z, "das Haus VOR dem Geste, für die Nächte").toMatch(/unterkunft: unterkuenfte\.find\(\(u\) => u && u\.id === haus\.id\) \|\| null, zuordnungen \}\);/);
    expect(z).toMatch(/for \(const \[text, typ\] of sammelMeldungen\(haus, erg\)\) toast\(text, typ\);/);
    expect(z, "kein eigener Erfolgstoast neben den Meldungen").not.toMatch(/toast\(`/);
  });
});

// ---------------- A1 (K1-PRÜFER-R19 #43 6542746581) : je Nacht, nicht je Gruppe ----------------
//  Der Schirm reicht das Haus VOR dem Geste und `freiMin` (Zeitraum der Gruppe) ;
//  gewarnt wird nur, wo in EINER Nacht « schon da » + « neu » > Betten.
const wieSchirm = async (u, wahl, gruppe = [VON, BIS]) => {
  const roh = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
  const [h] = haeuserInDerNaehe({ baustelle: "Hbf Speyer", von: gruppe[0], bis: gruppe[1], unterkuenfte: [roh] });
  const erg = await sammelZuweisen({ haus: h, unterkunft: roh, zuordnungen: [], wahl, rufe: {},
    zuordnen: unterkunftZuordnen, akteur: AKTEUR, drole: "unterkunft", neuerRuf });
  return { h, erg, m: sammelMeldungen(h, erg) };
};

describe("UKN2 A1 · die Überbelegung wird je Nacht gerechnet", () => {
  it("P1 : 1 Bett, A schläft 26.–27.10., B 29.–30.10. — getrennte Nächte, KEINE Warnung", async () => {
    const u = await haus("P-UKN2-H1", 1);
    const wahl = [{ ...VIER[0], von: VON, bis: "2026-10-27" }, { ...VIER[1], von: "2026-10-29", bis: BIS }];
    const { h, erg, m } = await wieSchirm(u, wahl);
    expect(h.freiMin).toBe(1);
    expect(erg.gut).toBe(2);
    expect(erg.ueber).toBe(0);
    expect(m).toEqual([["🏠 P-UKN2-H1: 2 zugewiesen ✓", "ok"]]);
  });

  it("P2 : Haus nur am Fr voll, angekreuzt eine Person Mo–Di — dort ist ein Bett frei, KEINE Warnung", async () => {
    const u = await haus("P-UKN2-H2", 1);
    await unterkunftRepository.belegen(u.id, { maId: "mx", name: "P-UKN2-FREITAG", von: BIS, bis: BIS, bett: "" }, AKTEUR);
    const { h, erg, m } = await wieSchirm(u, [{ ...VIER[0], von: VON, bis: "2026-10-27" }]);
    expect(h.freiMin, "über die Gruppe Mo–Fr gerechnet ist 0 frei").toBe(0);
    expect(erg.ueber).toBe(0);
    expect(m.map(([, t]) => t)).toEqual(["ok"]);
  });

  it("echte Überbelegung bleibt Warnung, und der Satz nennt NUR die Nächte, in denen es nicht reicht", async () => {
    const u = await haus("P-UKN2-H3", 2);
    await unterkunftRepository.belegen(u.id, { maId: "mx", name: "P-UKN2-SCHON-DA", von: "2026-10-29", bis: BIS, bett: "" }, AKTEUR);
    const { erg, m } = await wieSchirm(u, [VIER[0], VIER[1]]);
    expect(erg.gut).toBe(2);
    expect(erg.ueber).toBe(1);
    expect(m.map(([, t]) => t)).toEqual(["ok", "warn"]);
    expect(m[1][0]).toBe("⚠ P-UKN2-H3: überbelegt · 29.10.2026–30.10.2026: 3 Köpfe auf 2 Betten — 1 ohne Bett");
  });

  it("eine einzelne Nacht steht mit einem Datum, ein Bett im Singular", async () => {
    const u = await haus("P-UKN2-H4", 1);
    const { m } = await wieSchirm(u, [{ ...VIER[0], von: "2026-10-28", bis: "2026-10-28" }, { ...VIER[1], von: "2026-10-28", bis: "2026-10-28" }], ["2026-10-28", "2026-10-28"]);
    expect(m[1]).toEqual(["⚠ P-UKN2-H4: überbelegt · 28.10.2026: 2 Köpfe auf 1 Bett — 1 ohne Bett", "warn"]);
  });
});

describe("UKN2 ② · Idempotenz des Schreibwegs", () => {
  it("Antwort verloren, derselbe Geste noch einmal : EINE Belegung (gleicher clientRequestId)", async () => {
    const u = await haus("P-UKN2-PENSION", 4);
    let verloren = 1;
    const wackel = async (arg) => {
      const r = await unterkunftZuordnen(arg);
      if (verloren-- > 0) throw new Error("Netz weg");
      return r;
    };
    const rufe = {};
    const wahl = [VIER[0]];
    const a = await sammelZuweisen({ haus: { id: u.id, name: u.name }, wahl, rufe, zuordnen: wackel, akteur: AKTEUR, drole: "unterkunft", neuerRuf });
    expect(a.gut).toBe(0);
    expect(Object.keys(rufe), "die Geste behält ihren Schlüssel, solange die Tür nicht geantwortet hat").toHaveLength(1);
    const b = await sammelZuweisen({ haus: { id: u.id, name: u.name }, wahl, rufe, zuordnen: wackel, akteur: AKTEUR, drole: "unterkunft", neuerRuf });
    expect(b.gut).toBe(1);
    const liste = await belegungen(u.id);
    expect(liste, "eine Belegung, nicht zwei").toHaveLength(1);
    expect(Object.keys(rufe), "nach der Antwort ist die Geste fertig").toHaveLength(0);
  });

  it("der Schlüssel lebt im ref des Schirms ; ein laufender Ruf sperrt den zweiten Klick", () => {
    const src = quelle("src/modules/unterkunft/components/UnterkunftBedarf.jsx");
    expect(src).toMatch(/const rufe = useRef\(\{\}\);/);
    expect(src).toMatch(/rufe: rufe\.current/);
    expect(src).toMatch(/if \(!wahl\.length \|\| laeuft\) return;/);
    expect(src).toMatch(/disabled=\{!wahl\.length \|\| laeuft\}/);
  });
});

// ---------------- ③ das MA-Telefon ----------------
const leer = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const WEEKS = [{ tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(), blocks: [{ addr: "", mat: [],
  titles: ["Hbf Speyer", "Hbf Speyer", "", "", "", "", ""], days: Array(7).fill({ ...leer, uhrzeit: "07:00-15:00" }),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d < 2 ? { funktion: "100 SI", gemeldet: "P-UKN2-BILAL" } : { funktion: "", gemeldet: "" })) }] }] }];
const GEHEIM = "0170 9999 GEHEIM";
const MA = [{ id: "m2", name: "P-UKN2-BILAL", start: "Fernstr. 3, 10115 Berlin", tel: GEHEIM, telefon: GEHEIM, handy: GEHEIM, mobil: GEHEIM, email: "geheim@ma.invalid" }];
const UK = [{ id: "u1", name: "Haus Rhein", adresse: "Rheinstr. 5, 67346 Speyer", baustelle: "Hbf Speyer", plaetze: 2, telefon: "0000 HAUS", belegungen: [] }];
const ADR = { "Hbf Speyer": "Bahnhofplatz 1, 67346 Speyer" };
const speicher = { getItem: (k) => (k.startsWith("app:modulnav:") ? JSON.stringify({ kw: "2026-W44", filter: {}, gruppe: "baustelle" }) : null), setItem: () => {} };

describe("UKN2 ③ · das MA-Telefon wird nie gezeigt", () => {
  it("weder in der Lage noch im Schirm, für kein Profil — das ☎ des Hauses bleibt", () => {
    const lage = ukBedarf({ kw: { jahr: 2026, kw: 44 }, weeks: WEEKS, unterkuenfte: UK, mitarbeiter: MA, baustellenAdr: ADR });
    expect(lage.personen.map((p) => p.name)).toEqual(["P-UKN2-BILAL"]);
    expect(JSON.stringify(lage)).not.toContain("GEHEIM");
    const an = neueAnfragen({ ab: { jahr: 2026, kw: 44 }, wochen: 1, weeks: WEEKS, unterkuenfte: UK, mitarbeiter: MA, baustellenAdr: ADR });
    expect(an).toHaveLength(1);
    expect(JSON.stringify(an)).not.toContain("GEHEIM");
    for (const drole of ["verwaltung", "unterkunft", "teamleiter", "fahrgemeinschaft", "mitarbeiter"]) {
      const h = renderToStaticMarkup(createElement(UnterkunftBedarf, { unterkuenfte: UK, weeks: WEEKS, mitarbeiter: MA, baustellenAdr: ADR, speicher, drole }));
      expect(h, drole).toMatch(/data-person="P-UKN2-BILAL"/);
      expect(h, drole).not.toContain("GEHEIM");
      expect(h, drole).not.toContain("geheim@ma.invalid");
      expect(h, drole + " : das Haus-☎ bleibt sichtbar").toContain("☎ 0000 HAUS");
    }
    // `NeueAnfragen` zählt ab der LAUFENDEN KW (diese + 3) : die Uhr steht auf
    // Mo 26.10.2026 (KW 44 der WEEKS), sonst fällt die Woche mit der Zeit heraus.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 26, 10, 0, 0));
    let n;
    try {
      n = renderToStaticMarkup(createElement(NeueAnfragen, { weeks: WEEKS, unterkuenfte: UK, mitarbeiter: MA, baustellenAdr: ADR, onOeffnen: () => {} }));
    } finally { vi.useRealTimers(); }
    expect(n).toContain("P-UKN2-BILAL");
    expect(n).not.toContain("GEHEIM");
  });
});

// ---------------- ④ das Ziel des Hakens ----------------
const px = (v) => { const m = String(v || "").match(/(\d+(?:\.\d+)?)px\)?\s*$/); return m ? +m[1] : 0; };
const regel = (css, sel) => { const m = css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.-]/g, "\\$&")}\\{([^}]*)\\}`)); return m ? m[1] : ""; };
const wert = (r, prop) => { const m = r.match(new RegExp(`(?:^|;)\\s*${prop}:([^;]+)`)); return m ? m[1].trim() : ""; };

describe("UKN2 ④ · der Haken ist am Telefon ein Ziel von ≥ 44 px", () => {
  it("≤ 560 px : .ukb-wahl ist mindestens 44 × 44", () => {
    const i = UK_BEDARF_CSS.indexOf("@media (max-width:560px){");
    expect(i).toBeGreaterThan(0);
    const telefon = UK_BEDARF_CSS.slice(i);
    const r = regel(telefon, ".ukb-wahl");
    expect(r, "eine eigene Telefon-Regel für .ukb-wahl").not.toBe("");
    const breite = Math.max(px(wert(r, "width")), px(wert(r, "min-width")));
    const hoehe = Math.max(px(wert(r, "height")), px(wert(r, "min-height")));
    expect(breite).toBeGreaterThanOrEqual(44);
    expect(hoehe).toBeGreaterThanOrEqual(44);
  });

  it("das Ziel ist das Label um den Haken : ein Tipp irgendwo darauf kreuzt an", () => {
    const h = renderToStaticMarkup(createElement(UnterkunftBedarf, { unterkuenfte: UK, weeks: WEEKS, mitarbeiter: MA, baustellenAdr: ADR, speicher, drole: "verwaltung" }));
    expect(h).toMatch(/<label class="ukb-wahl"[^>]*><input type="checkbox" class="ukb-wahl-box"/);
  });
});
