// ============================================================
//  LOT J · 11.11.2026 — GELD-SICHT, côté client : COMPORTEMENT, pas regex.
//  Interrupteur AUS (absent) : chaque porte fait exactement ce qu'elle faisait.
//  Interrupteur EIN : le montant ne part plus vers le profil sans droit —
//  ce qui est ÉCRIT au magasin (la cloche, la pièce) est mesuré, pas l'écran.
//  Monde en mémoire (mode démo du magasin), données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { ALLE_PROFILE } from "../../lib/roles.js";
import { geldSichtAn, potenzialBetragFuer, dokuGeldSperre, DOKU_GELD_SPERRE_TEXT, VORSCHUSS_BETRAG_STANDARD } from "../../lib/geldSicht.js";
import { mieteGeldSicht, MIETE_GELD_ROLLEN } from "../../modules/material/miete.js";
import { vorschussBetragSichtbar } from "../../modules/antraege/logic.js";
import { anfragenWarteschlange } from "../../modules/mitteilungen/warteschlange.js";
import { entscheidungRepository } from "../../modules/statistik/entscheidungen.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { dokumentationRepository } from "../../modules/dokumentation/repository.js";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";

const schalter = (karte) => _readFromFuerBank(karte);
const zeilen = (liste) => setRechteZeilen(liste.map(([rolle, permission]) => ({ rolle, permission })));

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo(); schalter(null); setRechteZeilen(null);
});
afterEach(() => { schalter(null); setRechteZeilen(null); });

describe("l'interrupteur", () => {
  it("absent, autre valeur, carte vide : AUS ; « ein » : EIN, partie par partie", () => {
    for (const k of [null, {}, { "geld_sicht.vorschuss": "an" }, { "geld_sicht.vorschuss": true }, { "geld_sicht.material": "ein" }]) {
      schalter(k); expect(geldSichtAn("vorschuss"), JSON.stringify(k)).toBe(false);
    }
    schalter({ "geld_sicht.vorschuss": "ein" });
    expect(geldSichtAn("vorschuss")).toBe(true);
    expect(geldSichtAn("potenzial")).toBe(false);
  });
});

describe("material.miete_geld — un vrai droit, semé à parité", () => {
  it("sans table (avant la migration, ou table pas encore lue) : la liste d'avant, profil par profil", () => {
    for (const d of ALLE_PROFILE) expect(mieteGeldSicht(d), d).toBe(MIETE_GELD_ROLLEN.includes(d));
    for (const d of ["", null, undefined, "master ", "unbekannt", "mitarbeiter"]) expect(mieteGeldSicht(d), String(d)).toBe(false);
  });
  it("table lue SANS le droit (serveur avant la migration) : encore la liste d'avant", () => {
    zeilen([["teamleiter", "plan.select"]]);
    for (const d of ALLE_PROFILE) expect(mieteGeldSicht(d), d).toBe(MIETE_GELD_ROLLEN.includes(d));
  });
  it("table lue AVEC le droit : la table décide (le propriétaire le donne au Teamleiter, le retire à l'Einsatzleitung)", () => {
    zeilen([["administrator", "material.miete_geld"], ["teamleiter", "material.miete_geld"]]);
    expect(mieteGeldSicht("teamleiter")).toBe(true);
    expect(mieteGeldSicht("master")).toBe(true);
    expect(mieteGeldSicht("einsatzleiter")).toBe(false);
    expect(mieteGeldSicht("unbekannt"), "un profil inconnu ne lit rien").toBe(false);
  });
});

describe("F4 — le montant d'un Vorschuss", () => {
  const vorher = (d) => d !== "einsatzleiter";   // la règle d'avant (G40) : tous sauf l'Einsatzleitung
  it("AUS : exactement la règle d'avant, pour chaque profil — même si la table porte déjà le droit neuf", () => {
    for (const d of ALLE_PROFILE) expect(vorschussBetragSichtbar(d), d).toBe(vorher(d));
    zeilen([["administrator", "antraege.vorschuss_betrag_sehen"]]);
    for (const d of ALLE_PROFILE) expect(vorschussBetragSichtbar(d), d).toBe(vorher(d));
  });
  it("EIN, avant la migration : la semence (Administrator, Geschäftsführung, Lohn)", () => {
    schalter({ "geld_sicht.vorschuss": "ein" });
    for (const d of ALLE_PROFILE) expect(vorschussBetragSichtbar(d), d).toBe(VORSCHUSS_BETRAG_STANDARD.includes(d));
  });
  it("EIN, après la migration : le droit décide ; l'Einsatzleitung jamais (G40), même avec le droit", () => {
    schalter({ "geld_sicht.vorschuss": "ein" });
    zeilen([["lohn", "antraege.vorschuss_betrag_sehen"], ["verwaltung", "antraege.vorschuss_betrag_sehen"], ["einsatzleiter", "antraege.vorschuss_betrag_sehen"]]);
    expect(vorschussBetragSichtbar("lohn")).toBe(true);
    expect(vorschussBetragSichtbar("verwaltung")).toBe(true);
    expect(vorschussBetragSichtbar("chefin")).toBe(false);
    expect(vorschussBetragSichtbar("teamleiter")).toBe(false);
    expect(vorschussBetragSichtbar("einsatzleiter")).toBe(false);
  });
  it("la file « wartet auf mich » ne porte le montant que pour qui le voit", () => {
    const welt = { sonstigeAntraege: [{ id: "v1", typ: "vorschuss", name: "Anna Muster", mitarbeiterId: "m-1", betrag: 431.5, grund: "Auto", status: "beantragt", createdAt: "2026-11-10T08:00:00Z" }] };
    const zeile = (d) => anfragenWarteschlange({ drole: d, ansichten: ["antr"], quellen: { sonstige: welt.sonstigeAntraege }, jetzt: new Date("2026-11-11T08:00:00Z") })
      .zeilen.find((z) => z.id === "sonstig:v1");
    const aus = zeile("chefin");
    expect(aus, "la Geschäftsführung décide le Vorschuss : la ligne est dans sa file").toBeTruthy();
    expect(aus.detail).toMatch(/431,50.*Auto/);
    schalter({ "geld_sicht.vorschuss": "ein" });
    zeilen([["lohn", "antraege.vorschuss_betrag_sehen"], ["geschaeftsfuehrung", "antraege.vorschuss_entscheiden"]]);
    const ein = zeile("chefin");
    expect(ein && ein.detail).toBe("Auto");
  });
});

describe("F1 — le Potenzial € dans la cloche « Entscheidung nötig »", () => {
  const VORSCHLAG = (o = {}) => ({ baustelle: "Mannheim Rbf", problem: "4 Fahrzeuge für 7 Mitarbeiter", massnahme: "2 Fahrgemeinschaften",
    verantwortlich: "Einsatzleitung", bereich: "sonstiges", potenzialKosten: 1150, frist: "2026-12-01", ...o });
  const glocke = async (drole) => (await notificationsRepository.list({ art: "dispo", drole })).find((n) => n.typ === "statistik_entscheidung");
  it("AUS : le montant part comme avant (Einsatzleitung, Verwaltung)", async () => {
    await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    await entscheidungRepository.vorschlagen(VORSCHLAG({ baustelle: "Kaiserslautern Hbf", bereich: "unterkunft" }), "St");
    expect((await glocke("einsatzleiter")).text).toMatch(/Potenzial .*1.?150.*\/Monat/);
    expect((await glocke("verwaltung")).text).toMatch(/Potenzial .*1.?150.*\/Monat/);
  });
  it("EIN : la cloche de l'Einsatzleitung et de la Verwaltung arrive SANS montant ; la décision garde le sien", async () => {
    schalter({ "geld_sicht.potenzial": "ein" });
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    await entscheidungRepository.vorschlagen(VORSCHLAG({ baustelle: "Kaiserslautern Hbf", bereich: "unterkunft" }), "St");
    for (const d of ["einsatzleiter", "verwaltung"]) {
      const g = await glocke(d);
      expect(g, d + " reçoit toujours la cloche").toBeTruthy();
      expect(g.text, d).toBe("4 Fahrzeuge für 7 Mitarbeiter — Vorschlag: 2 Fahrgemeinschaften");
      expect(JSON.stringify(g), d).not.toMatch(/1.?150/);
    }
    expect(e.potenzialKosten).toBe(1150);
  });
  const journal = async () => (await verlaufListe()).find((x) => x.aktion === "entscheidung_vorgeschlagen");
  it("le journal de la maison : AUS il garde le Potenzial comme avant ; EIN il ne porte plus aucun montant", async () => {
    await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    expect((await journal()).details).toEqual({ baustelle: "Mannheim Rbf", massnahme: "2 Fahrgemeinschaften", potenzial: 1150 });
    Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo();
    schalter({ "geld_sicht.potenzial": "ein" });
    await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    const j = await journal();
    expect(j.details).toEqual({ baustelle: "Mannheim Rbf", massnahme: "2 Fahrgemeinschaften" });
    expect(JSON.stringify(j)).not.toMatch(/1.?150/);
  });
  it("EIN : un profil qui ouvre la Rentabilität (Geschäftsführung) reçoit le montant ; la table décide", async () => {
    schalter({ "geld_sicht.potenzial": "ein" });
    expect(potenzialBetragFuer("chefin")).toBe(true);
    expect(potenzialBetragFuer("einsatzleiter")).toBe(false);
    await entscheidungRepository.vorschlagen(VORSCHLAG({ bereich: "lohn" }), "St");
    expect((await glocke("chefin")).text).toMatch(/Potenzial .*1.?150/);
    zeilen([["einsatzleiter", "ansicht.rentab"]]);
    expect(potenzialBetragFuer("einsatzleiter")).toBe(true);
    expect(potenzialBetragFuer("chefin")).toBe(false);
  });
});

describe("F2 — un Geld-Buch vers un destinataire sans montants", () => {
  const SPANNE = periodeSpanne({ art: "tag", datum: "2026-11-10" });
  const DATEI = { name: "Josan_Dokumentation_Statistik.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" };
  const senden = (o) => dokumentationRepository.senden({ spanne: SPANNE, datei: DATEI, akteur: "Stat Istik", variante: "", ...o });
  it("AUS : le Wirtschaftsbuch part chez le Teamleiter comme avant (cloche + pièce)", async () => {
    expect(dokuGeldSperre({ abteilungId: "statistik", an: "teamleiter", variante: "" })).toBe(null);
    const r = await senden({ abteilungId: "statistik", an: "teamleiter", drole: "statistiker" });
    expect(await sGet("file:" + r.dateiId, null)).toBeTruthy();
    expect((await notificationsRepository.list({ art: "dispo", drole: "teamleiter" })).some((n) => n.typ === "dokumentation" && (n.dateien || []).includes(r.dateiId))).toBe(true);
  });
  it("EIN : il ne part plus — refus dit en toutes lettres, AUCUNE pièce déposée, AUCUNE cloche", async () => {
    schalter({ "geld_sicht.doku": "ein" });
    await expect(senden({ abteilungId: "statistik", an: "teamleiter", drole: "statistiker" })).rejects.toThrow(DOKU_GELD_SPERRE_TEXT);
    expect(Object.keys(MEM).filter((k) => k.startsWith("file:") || k.startsWith("demo:file:"))).toEqual([]);
    expect((await notificationsRepository.list({ art: "dispo", drole: "teamleiter" })).filter((n) => n.typ === "dokumentation")).toEqual([]);
  });
  it("EIN : Geschäftsführung et Administrator le reçoivent ; le Lohnbuch « ohne Beträge » va toujours au Teamleiter ; un livre sans montants aussi", async () => {
    schalter({ "geld_sicht.doku": "ein" });
    for (const an of ["chefin", "master"]) expect((await senden({ abteilungId: "statistik", an, drole: "statistiker" })).an.id).toBe(an);
    expect(dokuGeldSperre({ abteilungId: "lohn", an: "teamleiter", variante: "ohneBetraege" })).toBe(null);
    expect(dokuGeldSperre({ abteilungId: "lohn", an: "teamleiter", variante: "" })).toBe(DOKU_GELD_SPERRE_TEXT);
    expect((await senden({ abteilungId: "material", an: "teamleiter", drole: "material" })).an.id).toBe("teamleiter");
  });
});
