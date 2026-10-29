// ============================================================
//  R355 · 28.10.2026 — Befunde der Ende-zu-Ende-Bank lohn (#25 6479394856,
//  scripts/r355/lohn-buero-e2e.mjs) :
//   ④ KRANK : eine im Büro-Personal angelegte Fiche trägt kein `vertrag`
//     (das Formular kennt das Feld nicht, lohn kann es nirgends setzen) ;
//     `krankBezahlt` verlangt « vollzeit » → Krank blieb unbezahlt, gegen den
//     Inhaber-Entscheid F0 (« Bezahlt werden Urlaub, Krank und Feiertag »).
//     Jetzt : im Büro-Lohn gilt eine Fiche OHNE Vertrag als Vollzeit ; ein
//     ausdrücklich gesetzter Vertrag (z. B. Teilzeit) bleibt die Regel.
//   ① FEHLALARM der Feldsperre (2e1ae93dc) : die App normalisiert `funktionen`
//     einer Baustellen-Fiche beim Speichern, der Server behält sie — kein
//     Gestus des Nutzers. Gemeldet werden nur die Felder, die das Büro-Personal
//     bearbeitet. Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { bueroLohnMonat, bueroKategorienJeMa } from "../../modules/lohn/buero.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen, fichenRechtVergessen, STAMMDATEN_KEY, LOHNSAETZE_KEY, aufFelderVerworfen } from "../../lib/lohnsaetze.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const OLGA = { id: "o1", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01" };
const SD = (ma = OLGA) => ({ mitarbeiter: [{ ...ma }], loehne: { o1: { std: 20 } }, zuschlaege: { feiertage: [] } });
const KRANK = [{ id: "k", typ: "krank", status: "genehmigt", name: "Olga Office", von: "2026-10-20", bis: "2026-10-20" }];
const lohn = (sd) => bueroLohnMonat([], sd, "2026-10", {}, bueroKategorienJeMa({ sd, monat: "2026-10", antraege: KRANK }));

describe("④ Krank im Büro-Lohn ohne Vertragsfeld", () => {
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
  it("Fiche ohne vertrag (wie das Büro-Personal sie anlegt) : Krank 8 h × 20 € bezahlt", () => {
    expect(lohn(SD()).o1).toMatchObject({ betrag: 160, abwesenheit: { stunden: 8 } });
  });
  it("ausdrücklich Teilzeit : Krank bezahlt (8 h ohne Vertragsstunden)", () => {   /* angepasst 28.10.2026 : war « unbezahlt » — Nachtrag Koordinator-1 #25 6480248442 : im Büro-Lohn Krank immer bezahlt, auch Teilzeit ; Bank r355-krank-teilzeit */
    expect(lohn(SD({ ...OLGA, vertrag: "teilzeit" })).o1).toMatchObject({ betrag: 160, abwesenheit: { stunden: 8 } });
  });
  it("ausdrücklich Vollzeit : bezahlt wie bisher", () => {
    expect(lohn(SD({ ...OLGA, vertrag: "vollzeit" })).o1.betrag).toBe(160);
  });
});

describe("① kein Fehlalarm : nur die Felder des Büro-Personals werden gemeldet", () => {
  const schreiber = async (k, v) => {
    if (k !== STAMMDATEN_KEY) { MEM[k] = JSON.parse(JSON.stringify(v)); return true; }
    const alt = MEM[k]; const neu = JSON.parse(JSON.stringify(v));
    neu.mitarbeiter = neu.mitarbeiter.map((m) => { const a = alt.mitarbeiter.find((x) => x.id === m.id); return a && a.einsatzbereich !== "buero" ? { ...a, einsatzbereich: m.einsatzbereich } : m; });
    MEM[k] = neu; return true;
  };
  let funde, weg;
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(false); lohnsaetzeVergessen(); fichenRechtVergessen(); funde = [];
    MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ id: "b1", name: "Bert", funktionen: ["300"], tel: "2" }] }; MEM[LOHNSAETZE_KEY] = { loehne: {} };
    setVerlaufAkteur({ name: "Muster", drole: "lohn" }); weg = aufFelderVerworfen((f) => funde.push(f)); });
  afterEach(() => { weg(); setVerlaufAkteur(null); lohnsaetzeVergessen(); });
  it("eine normalisierte `funktionen`-Liste, die der Server behält : keine Meldung", async () => {
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben({ ...sd0, mitarbeiter: sd0.mitarbeiter.map((m) => ({ ...m, funktionen: ["300 SA"] })) }, { schreiben: schreiber, drole: "lohn" });
    expect(funde).toEqual([]);
  });
  it("tel wird weiterhin gemeldet", async () => {
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben({ ...sd0, mitarbeiter: sd0.mitarbeiter.map((m) => ({ ...m, tel: "9" })) }, { schreiben: schreiber, drole: "lohn" });
    expect(funde).toEqual([[{ ref: "b1", name: "Bert", felder: ["tel"] }]]);
  });
});

// ⑦ (Ende-zu-Ende) : DATEV eines GESCHLOSSENEN Monats = DATEV vor dem Schließen. Die Photo trug die
// bezahlten Abwesenheitsstunden (F0) nicht — `bueroMitFoto` gab danach 27,5 h statt 81,5 h aus (Betrag gleich).
import { bueroSchnappschuss, bueroMitFoto, bueroDatevZeilen } from "../../modules/lohn/buero.js";
describe("⑦ die Photo trägt die Abwesenheitsstunden — DATEV geschlossen = DATEV offen", () => {
  it("Stundenlohn mit Urlaub : Stunden und Betrag aus der Photo gleich der Rechnung", () => {
    const sd = SD();
    const antraege = [{ id: "u", typ: "urlaub", status: "genehmigt", name: "Olga Office", von: "2026-10-12", bis: "2026-10-16" }];
    const eintraege = [{ id: "e1", maId: "o1", datum: "2026-10-05", stunden: 8, geprueft: true }];
    const r = bueroLohnMonat(eintraege, sd, "2026-10", {}, bueroKategorienJeMa({ sd, monat: "2026-10", eintraege, antraege }));
    const foto = bueroSchnappschuss(r, sd, "2026-10");
    expect(bueroDatevZeilen(bueroMitFoto(r, foto), sd, "2026-10")).toEqual(bueroDatevZeilen(r, sd, "2026-10"));
  });
  it("ohne Abwesenheit : die Photo-Zeile behält ihre bisherige Form (kein neues Feld)", () => {
    const sd = SD(); const r = bueroLohnMonat([{ id: "e1", maId: "o1", datum: "2026-10-05", stunden: 8, geprueft: true }], sd, "2026-10", {});
    expect(Object.keys(bueroSchnappschuss(r, sd, "2026-10").lohn.jeMitarbeiter[0]).sort()).toEqual(["betrag", "brutto", "fix", "maId", "name", "stunden"]);
  });
});
