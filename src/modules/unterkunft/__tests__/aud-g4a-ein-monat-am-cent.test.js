// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT g4a — BANC DE RAPPROCHEMENT AU CENTIME.
//
//  Un mois complet de logement (novembre 2026), recalculé à la main, puis
//  lu par les trois autorités : l'Übersicht (aufteilungJeBaustelle, la
//  formule de son KPI), le plan d'échéances (state:unterkunft_zahlungen) et
//  la Statistik (sammler.kostenAusUnterkunft). Les constats couverts :
//    AUD-D12-001 · deux contrats sur le même mois (plan 2 loyers, Soll 1) ;
//    AUD-D12-009 · trois loyers ouverts au lieu de deux ;
//    AUD-D17-009 · maison vide : Leerstand à l'écran, chantier en Statistik ;
//    AUD-D12-002 · Zuordnung en double (168,75 € déplacés).
//
//  LA RÈGLE (une seule) : le coût d'un mois est le loyer mensuel de la maison
//  (`sollKostenMonat`) — et, décision propriétaire Q2 04.11, la SOMME des
//  contrats quand deux touchent le même mois (ce qui est versé : 196 €) ;
//  chaque Baustelle en reçoit la part de ses nuits-places (méthode
//  « naechte ») ; le reste est « Leerstand <Haus> · <Monat> », Gemeinkosten.
//
//  À LA MAIN — la Pension de la simulation, transposée en AUDIT- :
//    · 2 places, novembre = 30 jours → 60 nuits-places possibles ;
//    · Zuordnung SIM-C 11.11 → 13.11, 2 personnes : 2 × 3 = 6 nuits-places
//      (naechteImMonat compte les jours, bornes incluses) ;
//    · deux contrats à 98 € → deux échéances → 196,00 € versés = le Soll
//      du mois (décision propriétaire Q2 04.11 ; avant : 98,00 €, un loyer) ;
//    · SIM-C = 196 × 6/60 = 19,60 € ; Leerstand = 196 − 19,60 = 176,40 €.
//  Maison vide AUDIT-Leer, 98 € : Übersicht 98 € Leerstand ; la Statistik la
//  pose sur son chantier de rattachement (Wortlaut 45) — l'écart est NOMMÉ des
//  deux côtés, le montant ne bouge pas (règle unique : audit/vorschlag-g4a-leerstand).
//  Maison AUDIT-Doppel, 450 €, 4 places, Zuordnung 5 têtes 01.11 → 15.11
//  posée DEUX fois : 5 × 15 = 75 nuits-places sur 120 → 281,25 € au chantier,
//  168,75 € Leerstand (et non 450 € / 0 €).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { unterkunftRepository, unterkunftVertragRepository,
  unterkunftZuordnungRepository, unterkunftZahlungRepository, UNTERKUNFT_ZUORDNUNG_KEY } from "../repository.js";
import { sollKostenMonat, aufteilungJeBaustelle, rueckstandOhneFaelligkeit,
  vertragsUeberschneidungen, zuordnungDoppel, kapazitaetsBilanz, zahlungStatus,
  zahlungDifferenz, leerstandStatistikAbweichung } from "../logic.js";
import { kostenAusUnterkunft } from "../../statistik/sammler.js";

const AKTEUR = "AUDIT-G4A-VERWALTUNG";
const MONAT = "2026-11";
const cent = (x) => Math.round(x * 100);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: AKTEUR, rolle: "Verwaltung" });
});

async function welt() {
  const pension = await unterkunftRepository.anlegen({ name: "AUDIT-Pension Bahnblick", typ: "Pension",
    adresse: "Bahnhofstraße 50, 67346 Speyer", baustelle: "AUDIT-SIM-C", plaetze: 2 }, AKTEUR);
  const v1 = await unterkunftVertragRepository.anlegen({ unterkunftId: pension.id, partner: "AUDIT-Pension",
    von: "2026-11-11", bis: "2026-11-12", betrag: 98 }, AKTEUR);
  const v2 = await unterkunftVertragRepository.anlegen({ unterkunftId: pension.id, partner: "AUDIT-Pension",
    von: "2026-11-12", bis: "2026-11-13", betrag: 98 }, AKTEUR);
  await unterkunftZuordnungRepository.anlegen({ unterkunftId: pension.id, baustelle: "AUDIT-SIM-C",
    von: "2026-11-11", bis: "2026-11-13", geplant: 2 }, AKTEUR);
  const leer = await unterkunftRepository.anlegen({ name: "AUDIT-Leer", typ: "Haus",
    adresse: "AUDIT-Str. 1, 68159 Mannheim", baustelle: "AUDIT-SIM-A", plaetze: 3,
    vertragsBeginn: "2026-11-01" }, AKTEUR);   // un mois de vie (n°100 ⑤bis : aucune dette inventée sans lui)
  await unterkunftVertragRepository.anlegen({ unterkunftId: leer.id, partner: "AUDIT-Vermieter",
    von: "2026-11-01", bis: "", betrag: 98 }, AKTEUR);
  return { pension, v1, v2, leer };
}

async function lesen() {
  const [unterkuenfte, vertraege, zuordnungen, zahlungen] = await Promise.all([
    unterkunftRepository.liste(), unterkunftVertragRepository.liste(),
    unterkunftZuordnungRepository.liste(), unterkunftZahlungRepository.liste()]);
  return { unterkuenfte, vertraege, zuordnungen, zahlungen };
}

/** Le KPI de l'Übersicht, formule pour formule (UnterkunftUebersicht.jsx `kosten`). */
const uebersicht = ({ vertraege, zuordnungen }, u) =>
  aufteilungJeBaustelle({ unterkunft: u, zuordnungen, monat: MONAT, vertraege });

const statistik = ({ unterkuenfte, vertraege, zuordnungen, zahlungen }, u) =>
  kostenAusUnterkunft({ unterkuenfte }, { bisMonat: MONAT, unterkunftZuordnungen: zuordnungen,
    unterkunftVertraege: vertraege, unterkunftZahlungen: zahlungen })
    .filter((p) => p.quelleId === u.id && p.datum.startsWith(MONAT));

describe("AUD-D12-001 · deux contrats, un mois — une règle, chiffrée partout", () => {
  it("décision propriétaire Q2 04.11 : le Soll du mois est ce qui est versé — 2 × 98 = 196,00 €", async () => {
    const { pension } = await welt();
    const w = await lesen();
    const u = w.unterkuenfte.find((x) => x.id === pension.id);
    expect(sollKostenMonat(u, w.vertraege, MONAT)).toBe(196);
  });

  it("un seul contrat dans le mois : un loyer, inchangé (98,00 €)", async () => {
    const { pension, v2 } = await welt();
    const w = await lesen();
    const u = w.unterkuenfte.find((x) => x.id === pension.id);
    expect(sollKostenMonat(u, w.vertraege.filter((v) => v.id !== v2.id), MONAT)).toBe(98);
  });

  it("à la main = Übersicht = Statistik : SIM-C 19,60 € · Leerstand 176,40 € · total 196,00 € (Q2)", async () => {
    const { pension } = await welt();
    const w = await lesen();
    const u = w.unterkuenfte.find((x) => x.id === pension.id);
    const ue = uebersicht(w, u);
    expect(cent(ue.betragMonat)).toBe(19600);
    expect(ue.teile.map((t) => [t.baustelle, cent(t.betrag)])).toEqual([["AUDIT-SIM-C", 1960]]);
    expect(cent(ue.leerstand.betrag)).toBe(17640);
    const st = statistik(w, u);
    const simC = st.filter((p) => p.baustelle === "AUDIT-SIM-C");
    const leer = st.filter((p) => p.leerstand);
    expect(simC.map((p) => cent(p.betrag))).toEqual([1960]);
    expect(leer.map((p) => [p.bezeichnung, cent(p.betrag), p.wirkung])).toEqual(
      [["Leerstand AUDIT-Pension Bahnblick · 2026-11", 17640, "nicht_umlegen"]]);
    expect(cent(st.reduce((s, p) => s + p.betrag, 0))).toBe(cent(ue.betragMonat));
  });

  it("le plan pose deux échéances (196,00 € versés) = le Soll : plus d'écart à nommer (Q2)", async () => {
    const { pension, v1, v2 } = await welt();
    await unterkunftZahlungRepository.planErzeugen(v1.id, MONAT, AKTEUR);
    await unterkunftZahlungRepository.planErzeugen(v2.id, MONAT, AKTEUR);
    for (const z of await unterkunftZahlungRepository.liste())
      await unterkunftZahlungRepository.erfassen(z.id, { betrag: 98, bezahltAm: "2026-11-13" }, AKTEUR);
    const w = await lesen();
    const eigene = w.zahlungen.filter((z) => z.unterkunftId === pension.id && z.monat === MONAT);
    expect(eigene.map((z) => cent(z.betragIst))).toEqual([9800, 9800]);
    // Décision propriétaire Q2 04.11 : plan = versé = Soll → l'alarme « Zwei Verträge » se tait.
    expect(vertragsUeberschneidungen(w.unterkuenfte, w.vertraege, w.zahlungen, MONAT)).toEqual([]);
    const u = w.unterkuenfte.find((x) => x.id === pension.id);
    expect(cent(statistik(w, u).reduce((s, p) => s + p.betrag, 0))).toBe(19600);
    // Une échéance réécrite à la main (plan ≠ Soll) reste NOMMÉE.
    const fremd = w.zahlungen.map((z, i) => (i === 0 && z.unterkunftId === pension.id ? { ...z, betragSoll: 120 } : z));
    expect(vertragsUeberschneidungen(w.unterkuenfte, w.vertraege, fremd, MONAT)
      .map((x) => [x.unterkunftId, cent(x.zahlplan), cent(x.gezaehlt)])).toEqual([[pension.id, 21800, 19600]]);
  });

  it("le second bail dit à sa création qu'il chevauche le premier", async () => {
    const { v2, v1 } = await welt();
    expect((v2.ueberschneidung || []).map((v) => v.id)).toEqual([v1.id]);
    expect(v1.ueberschneidung || []).toEqual([]);
  });
});

describe("AUD-D12-009 · une dette, une ligne : deux échéances = deux lignes, 196,00 €", () => {
  it("la ligne « Miete offen » de la maison ne redouble pas les mois tenus par une échéance", async () => {
    const { pension, v1, v2 } = await welt();
    await unterkunftZahlungRepository.planErzeugen(v1.id, MONAT, AKTEUR);
    await unterkunftZahlungRepository.planErzeugen(v2.id, MONAT, AKTEUR);
    const w = await lesen();
    const u = w.unterkuenfte.find((x) => x.id === pension.id);
    const offeneFaelligkeiten = w.zahlungen.filter((z) => z.unterkunftId === pension.id
      && ["Fällig", "Überfällig", "Teilbezahlt", "In Klärung"].includes(zahlungStatus(z, "2026-11-20")));
    const hausZeile = rueckstandOhneFaelligkeit(u, MONAT, w.zahlungen, w.vertraege);
    const lignes = offeneFaelligkeiten.length + hausZeile.zeilen.filter((z) => z.status !== "bezahlt").length;
    expect(lignes).toBe(2);
    const offen = offeneFaelligkeiten.reduce((s, z) => s + zahlungDifferenz(z), 0) + hausZeile.summeOffen;
    expect(cent(offen)).toBe(19600);
  });

  it("une maison SANS plan garde sa ligne « Miete offen »", async () => {
    const { leer } = await welt();
    const w = await lesen();
    const u = w.unterkuenfte.find((x) => x.id === leer.id);
    expect(cent(rueckstandOhneFaelligkeit(u, MONAT, w.zahlungen, w.vertraege).summeOffen)).toBe(9800);
  });
});

describe("AUD-D17-009 · maison vide : l'écart Übersicht ↔ Statistik est DIT, sans changer le montant", () => {
  it("Übersicht 98,00 € Leerstand ; Statistik 98,00 € sur AUDIT-SIM-A, marquée ; l'Übersicht nomme l'écart", async () => {
    const { leer } = await welt();
    const w = await lesen();
    const u = w.unterkuenfte.find((x) => x.id === leer.id);
    const ue = uebersicht(w, u);
    expect(cent(ue.leerstand.betrag)).toBe(9800);
    const st = statistik(w, u);
    expect(st.map((p) => [p.baustelle, cent(p.betrag), p.leerstandLautUebersicht])).toEqual(
      [["AUDIT-SIM-A", 9800, true]]);
    expect(leerstandStatistikAbweichung(w.unterkuenfte, w.zuordnungen, w.vertraege, MONAT)
      .map((x) => [x.name, cent(x.betrag), x.statistikBaustelle])).toEqual([["AUDIT-Leer", 9800, "AUDIT-SIM-A"]]);
    // La Pension (occupée par une Zuordnung) n'est pas un écart.
    const pension = w.unterkuenfte.find((x) => x.name === "AUDIT-Pension Bahnblick");
    expect(statistik(w, pension).every((p) => !p.leerstandLautUebersicht)).toBe(true);
  });
});

describe("AUD-D12-002 · la même Zuordnung, deux fois", () => {
  async function doppelHaus() {
    const u = await unterkunftRepository.anlegen({ name: "AUDIT-Doppel", typ: "Haus",
      adresse: "AUDIT-Str. 2, 68159 Mannheim", baustelle: "", plaetze: 4 }, AKTEUR);
    await unterkunftVertragRepository.anlegen({ unterkunftId: u.id, partner: "AUDIT-V",
      von: "2026-11-01", bis: "", betrag: 450 }, AKTEUR);
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id, baustelle: "AUDIT-FSG Mannheim Bf",
      von: "2026-11-01", bis: "2026-11-15", geplant: 5 }, AKTEUR);
    return { u, z };
  }

  it("la seconde copie est refusée, l'existante nommée", async () => {
    const { u } = await doppelHaus();
    await expect(unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id, baustelle: "AUDIT-FSG Mannheim Bf",
      von: "2026-11-01", bis: "2026-11-15", geplant: 5 }, AKTEUR)).rejects.toThrow(/besteht bereits/);
    expect((await unterkunftZuordnungRepository.liste()).length).toBe(1);
  });

  it("une copie déjà en base (posée avant la garde) ne compte qu'une fois : 168,75 € Leerstand", async () => {
    const { u, z } = await doppelHaus();
    const s = await sGet(UNTERKUNFT_ZUORDNUNG_KEY, {});
    await sSet(UNTERKUNFT_ZUORDNUNG_KEY, { zuordnungen: [...s.zuordnungen, { ...z, id: "AUDIT-kopie" }] });
    const w = await lesen();
    const haus = w.unterkuenfte.find((x) => x.id === u.id);
    expect(zuordnungDoppel(w.zuordnungen).map((d) => d.doppel.id)).toEqual(["AUDIT-kopie"]);
    expect(kapazitaetsBilanz(haus, w.zuordnungen, "2026-11-05").geplant).toBe(5);
    const ue = uebersicht(w, haus);
    expect(cent(ue.leerstand.betrag)).toBe(16875);
    expect(ue.teile.map((t) => cent(t.betrag))).toEqual([28125]);
    const st = statistik(w, haus);
    expect(st.map((p) => cent(p.betrag)).sort((a, b) => a - b)).toEqual([16875, 28125]);
  });
});
