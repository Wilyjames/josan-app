// mod-statistik 7..10 (11.11.2026) — QUATRE LECTURES DU COCKPIT « WIRTSCHAFT », MESURÉES.
// Les fonctions sont celles que WirtschaftCockpit.jsx appelle (wirtschaft.js, alarmGlocken.js). Monde inventé.
import { describe, it, expect } from "vitest";
import { erloesOffenJeBaustelle, hatEchteVerwaltungInPeriode, wirtschaftRegelnFormFehler, wirtschaftRegelnAusForm,
  erloesStufenJeBaustelle, verwaltungsPauschale } from "../../modules/statistik/wirtschaft.js";
import { alarmLotWennGelesen, alarmGlockenVormerken, alarmGlockenGeste, _alarmGlockenVergessen } from "../../modules/statistik/alarmGlocken.js";

describe("mod-statistik 7 · Forderungen ouvertes : le tableau lit les parts de la facture, comme le détail", () => {
  const ZEILEN = [{ baustelle: "BAU-ECHT" }, { baustelle: "BAU-ZWEI" }, { baustelle: "Sammel Kunde Nord" }];
  it("facture rattachée à BAU-ECHT mais libellée autrement : 1.000 € sur BAU-ECHT, rien sur le libellé", () => {
    const f = [{ nr: "RE-1", baustelle: "Sammel Kunde Nord", offen: 1000, anteile: { "BAU-ECHT": 1 } }];
    expect(erloesOffenJeBaustelle(f, ZEILEN)).toEqual({ "bau-echt": 1000 });   // ROUGE avant : { "sammel kunde nord": 1000 }
  });
  it("facture partagée 60/40 : chaque Baustelle sa part ; facture non rattachée (anteile null) : sur aucune", () => {
    const f = [{ nr: "RE-2", baustelle: "BAU-ECHT", offen: 500, anteile: { "BAU-ECHT": 0.6, "BAU-ZWEI": 0.4 } },
      { nr: "RE-3", baustelle: "BAU-ZWEI", offen: 999, anteile: null }];
    expect(erloesOffenJeBaustelle(f, ZEILEN)).toEqual({ "bau-echt": 300, "bau-zwei": 200 });
  });
  it("registre ancien sans `anteile` : le texte fait foi, comme avant", () => {
    expect(erloesOffenJeBaustelle([{ baustelle: " bau-zwei ", offen: 70 }, { baustelle: "BAU-ZWEI", offen: 30 }], ZEILEN)).toEqual({ "bau-zwei": 100 });
  });
  it("même somme que le détail de la ligne (`erloesStufenJeBaustelle`), si le moteur la rend", () => {
    const f = [{ nr: "RE-1", baustelle: "Sammel Kunde Nord", offen: 1000, anteile: { "BAU-ECHT": 1 } }];
    const stufen = erloesStufenJeBaustelle({ geld: { forderungen: f, rechnungen: [], all: [], erloes: {} }, baustelle: "BAU-ECHT", periode: "jahr", anker: new Date(2026, 9, 15) });
    const text = JSON.stringify(stufen);
    if (text.includes("1000")) expect(erloesOffenJeBaustelle(f, ZEILEN)["bau-echt"]).toBe(1000);
  });
});

describe("mod-statistik 8 · Verwaltungspauschale : seuls les Verwaltungskosten DE LA PÉRIODE la font taire", () => {
  const ALT = [{ id: "v1", kategorie: "verwaltung", betrag: 80, datum: "2025-01-10" }];
  const OKT = new Date(2026, 9, 15);
  it("un coût de janvier 2025 n'éteint pas la Pauschale d'octobre 2026", () => {
    expect(hatEchteVerwaltungInPeriode(ALT, "monat", OKT)).toBe(false);     // ROUGE avant : la liste entière → true
    const p = verwaltungsPauschale({ zeilen: [{ baustelle: "BAU-A", erloes: 1000, anzahl: 4 }],
      regeln: { verwaltungMethode: "prozent_erloes", verwaltungWert: 5 }, monat: "2026-10", monate: 1,
      hatEchteVerwaltung: hatEchteVerwaltungInPeriode(ALT, "monat", OKT) });
    expect(p.length).toBe(1);
    expect(p[0].betrag).toBeGreaterThan(0);
  });
  it("un coût d'octobre 2026, lui, la fait taire — au mois, au trimestre et à l'année, pas la semaine d'avant", () => {
    const k = [{ id: "v2", kategorie: "verwaltung", betrag: 80, datum: "2026-10-20" }];
    expect(hatEchteVerwaltungInPeriode(k, "monat", OKT)).toBe(true);
    expect(hatEchteVerwaltungInPeriode(k, "quartal", OKT)).toBe(true);
    expect(hatEchteVerwaltungInPeriode(k, "jahr", OKT)).toBe(true);
    expect(hatEchteVerwaltungInPeriode(k, "woche", new Date(2026, 9, 6))).toBe(false);
  });
  it("un coût mensuel saisi en 2025 court encore en octobre 2026 ; une Pauschale déjà posée ne compte pas", () => {
    expect(hatEchteVerwaltungInPeriode([{ id: "v3", kategorie: "verwaltung", betrag: 50, datum: "2025-03-01", rhythmus: "monatlich" }], "monat", OKT)).toBe(true);
    expect(hatEchteVerwaltungInPeriode([{ id: "v4", kategorie: "verwaltung", betrag: 50, datum: "2026-10-01", pauschalisiert: true }], "monat", OKT)).toBe(false);
    expect(hatEchteVerwaltungInPeriode([{ id: "v5", kategorie: "leasing", betrag: 50, datum: "2026-10-01" }], "monat", OKT)).toBe(false);
    expect(hatEchteVerwaltungInPeriode(null, "monat", OKT)).toBe(false);
  });
});

describe("mod-statistik 9 · pas de cloche tant que décisions et règles ne sont pas lues", () => {
  const LOT = [{ id: "stat-alarm:statistiker:rot_ohne_entscheidung:bau-sued", an: "dispo:statistiker", text: "[2026-10] ist rot — und ohne offene Entscheidung (Regel 13)" }];
  it("décisions ou règles pas encore lues (undefined) : aucun avis mis de côté", () => {
    _alarmGlockenVergessen();
    const repo = { lots: [], sendeAlle: async (l) => { repo.lots.push(l); return l; } };
    expect(alarmLotWennGelesen(LOT, undefined, { margeGruen: 12 })).toEqual([]);   // ROUGE avant : le lot partait
    expect(alarmLotWennGelesen(LOT, [], undefined)).toEqual([]);
    alarmGlockenVormerken(alarmLotWennGelesen(LOT, undefined, undefined), repo);
    expect(alarmGlockenGeste()).toBe(0);                                             // le geste n'envoie rien
  });
  it("tout lu (même une liste VIDE de décisions) : le lot tel quel, et le geste l'envoie", async () => {
    _alarmGlockenVergessen();
    const repo = { lots: [], sendeAlle: async (l) => { repo.lots.push(l); return l; } };
    expect(alarmLotWennGelesen(LOT, [], { margeGruen: 12 })).toBe(LOT);
    alarmGlockenVormerken(alarmLotWennGelesen(LOT, [], {}), repo);
    expect(alarmGlockenGeste()).toBe(1);
    await new Promise((r) => setTimeout(r, 0));
    expect(repo.lots).toEqual([LOT]);
  });
});

describe("mod-statistik 10 · règles : un champ vidé n'enregistre plus 0", () => {
  const FORM = { margeGruen: 12, margeOrange: 5, qualitaetMin: 80, verwaltungMethode: "keine", verwaltungWert: 0 };
  it("témoin : le formulaire tel qu'ouvert passe ; 0 saisi reste permis", () => {
    expect(wirtschaftRegelnFormFehler(FORM)).toBeNull();
    expect(wirtschaftRegelnFormFehler({ ...FORM, margeOrange: "0" })).toBeNull();
  });
  it("« Orange ab Marge », « Qualitäts-Schwelle », « Verwaltungs-Wert » vidés : refus qui nomme le champ", () => {
    expect(wirtschaftRegelnFormFehler({ ...FORM, margeOrange: "" })).toMatchObject({ feld: "margeOrange", wort: "Orange ab Marge (%)" });   // ROUGE avant : 0 enregistré
    expect(wirtschaftRegelnFormFehler({ ...FORM, qualitaetMin: "" })).toMatchObject({ feld: "qualitaetMin" });
    expect(wirtschaftRegelnFormFehler({ ...FORM, verwaltungWert: "  " })).toMatchObject({ feld: "verwaltungWert" });
    expect(wirtschaftRegelnFormFehler({ ...FORM, margeGruen: "zwölf" })).toMatchObject({ feld: "margeGruen" });
  });
  it("la virgule allemande est un nombre ; l'ordre orange < vert reste jugé", () => {
    expect(wirtschaftRegelnFormFehler({ ...FORM, margeGruen: "12,5", margeOrange: "4,5" })).toBeNull();
    expect(wirtschaftRegelnAusForm({ ...FORM, margeGruen: "12,5", margeOrange: "4,5" })).toMatchObject({ margeGruen: 12.5, margeOrange: 4.5, qualitaetMin: 80, verwaltungWert: 0, verwaltungMethode: "keine" });
    expect(wirtschaftRegelnFormFehler({ ...FORM, margeGruen: "5", margeOrange: "12" })).toMatchObject({ ordnung: true });
  });
});
