// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P08 : LOHN
//  (Wortlaut 83 — 50 scénarios clés : taux/pauses/majorations, le mois
//   automatique et ses conditions, le Nachweis (damier, Grundlohn nu,
//   Zusatz individuel, SZ/NZ/ÜZ, VMA), la chaîne AZK (n°46 : l'excédent
//   va au compte), Vertragsart & Steuerklasse (n°64 : Krank payé
//   UNIQUEMENT en Vollzeit), exports CSV/DATEV, gardes & synchro.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, allEinsaetze, setDurchfuehrung } from "../lib/woche.js";
import { dayDate } from "../lib/dates.js";
import { normSd, statusWirkung } from "../lib/lohn.js";
import {
  berechneLohnMonat, lohnEinsatz, zaehltMit, maVerlauf, csvMonat, csvDatev, csvVerlauf,
} from "../modules/lohn/logic.js";
import { nachweisMonat, NACHWEIS_SAETZE_STANDARD, kategorienAusDaten } from "../modules/lohn/nachweis.js";
import {
  VERTRAGSARTEN, vertragsart, istVollzeit, krankBezahlt, urlaubsAnspruchStandard,
  zuschlaegeErlaubt, STEUERKLASSEN, steuerklasseVon, azkMonat, azkKette,
} from "../lib/vertrag.js";
import { lohnRepository } from "../modules/lohn/repository.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { sKey } from "../modules/bestaetigung/logic.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const MONAT = "2026-08";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const CARLA = { id: "ma-carla", name: "Carla Weiss" };
const ALLE = [ANNA, BERND, CARLA];

function macheSd() {
  return normSd({
    mitarbeiter: ALLE.map((m) => ({ ...m, sprache: "de" })),
    loehne: Object.fromEntries(ALLE.map((m) => [m.id, { "150 SA": 20, "200 ARB": 18 }])),
    pausenregel: [{ h: 5, min: 30 }, { h: 9, min: 45 }],
  });
}
/** Jour, nuit, mercredi, dimanche — de quoi éprouver les majorations. */
function macheWoche() {
  const b = emptyBlock();
  b.addr = "Speyer";
  const plan = [
    { d: 0, uhr: "07:00-15:00" }, { d: 1, uhr: "22:00-06:00" },
    { d: 2, uhr: "07:00-15:00" }, { d: 6, uhr: "07:00-15:00" },
  ];
  for (const p of plan) {
    b.titles[p.d] = "Speyer Bf";
    b.days[p.d] = { ...b.days[p.d], uhrzeit: p.uhr, kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = ALLE.map((m, i) => ({
    perDay: Array(7).fill(null).map((_, d) => {
      const aktiv = plan.some((p) => p.d === d);
      return { funktion: aktiv ? (i === 0 ? "150 SA" : "200 ARB") : "",
        gemeldet: aktiv ? m.name : "", abgerechnet: "", auto: "" };
    }),
  }));
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
const alsEinsaetze = (week) =>
  allEinsaetze({ weeks: [week] }).map((e) => ({ ...e, date: dayDate(week.monday, e.tag) }));
const alleBestaetigt = (E) => new Map(E.map((e) => [e.id, { st: "bestaetigt" }]));

// --- côté Nachweis : le banc de nachweis.test.js (Lili, Teilzeit 80, 15 €) ---
const NW_MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const sdLili = normSd({
  mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "teilzeit_80" }],
  loehne: { m1: { std: 15 } },
});
const nwEinsatz = (over = {}) => ({
  name: "Lili Muster", monday: NW_MONTAG, tag: 0, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf", anr: "A-1",
  wirk: statusWirkung(""), uhrzeit: "07:00-15:00", ...over,
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
});

// ============================================================
//  A · TAUX, PAUSES, MAJORATIONS, PORTES (8)
// ============================================================
describe("A · taux, pauses, majorations, portes", () => {
  it("A1 · le taux vient de la FONCTION du jour (150 SA → 20 €)", () => {
    const E = alsEinsaetze(macheWoche());
    const l = lohnEinsatz(macheSd(), {}, E.find((e) => e.name === ANNA.name && e.tag === 0), null);
    expect(l.rate).toBe(20);
    expect(l.grund).toBe(150);
  });
  it("A2 · la règle de pause s'applique : 8 h brutes − 30 min = 450 min nettes", () => {
    const E = alsEinsaetze(macheWoche());
    expect(lohnEinsatz(macheSd(), {}, E.find((e) => e.name === ANNA.name && e.tag === 0), null).netMin).toBe(450);
  });
  it("A3 · la nuit majore", () => {
    const E = alsEinsaetze(macheWoche());
    expect(lohnEinsatz(macheSd(), {}, E.find((e) => e.name === ANNA.name && e.tag === 1), null).zuschlaege.sum).toBeGreaterThan(0);
  });
  it("A4 · le dimanche majore", () => {
    const E = alsEinsaetze(macheWoche());
    expect(lohnEinsatz(macheSd(), {}, E.find((e) => e.name === ANNA.name && e.tag === 6), null).zuschlaege.sum).toBeGreaterThan(0);
  });
  it("A5 · Ausfall BEZAHLT : le Grundlohn est dû, AUCUNE majoration (n°55)", () => {
    const week = macheWoche();
    week.blocks[0].days[6].status = "Ausfallschicht bezahlt";
    const E = alsEinsaetze(week);
    const l = lohnEinsatz(macheSd(), {}, E.find((e) => e.name === ANNA.name && e.tag === 6), null);
    expect(l.grund).toBeGreaterThan(0);
    expect(l.zuschlaege.sum).toBe(0);
  });
  it("A6 · non confirmé = pas payé (la porte de Bestätigung tient jusqu'au Lohn)", () => {
    const E = alsEinsaetze(macheWoche());
    const statusMap = new Map();
    for (const e of E) if (!(e.name === CARLA.name && e.tag === 2)) statusMap.set(e.id, { st: "bestaetigt" });
    expect(zaehltMit(E.find((e) => e.name === CARLA.name && e.tag === 2), {}, statusMap)).toBe(false);
  });
  it("A7 · « nicht durchgeführt » sort du calcul", async () => {
    const week = macheWoche();
    let E = alsEinsaetze(week);
    const e = E.find((x) => x.name === BERND.name && x.tag === 0);
    await durchfuehrungRepository.setzen({
      tag: TAG, name: BERND.name, maId: BERND.id, schichtKey: sKey(e),
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzplanung" });
    E = alsEinsaetze(week);
    expect(E.find((x) => x.name === BERND.name && x.tag === 0).wirk.zaehlt).toBe(false);
  });
  it("A8 · les heures IST (pointage réel) PRIMENT sur le planifié", () => {
    const E = alsEinsaetze(macheWoche());
    const annaMi = E.find((e) => e.name === ANNA.name && e.tag === 2);
    const l = lohnEinsatz(macheSd(), {}, annaMi, { st: "ok", von: "07:00", bis: "12:00" });
    expect(l.ist).toBe(true);
    expect(l.netMin).toBe(270);
  });
});

// ============================================================
//  B · LE MOIS AUTOMATIQUE & SES CONDITIONS (8)
// ============================================================
describe("B · le mois automatique & les conditions", () => {
  it("B1 · les conditions se règlent : arrondi + heures cibles", async () => {
    await lohnRepository.konfigSetzen({ rundung: "euro", zielStundenWoche: 38 });
    const konfig = await lohnRepository.konfig();
    expect(konfig.rundung).toBe("euro");
    expect(konfig.zielStundenWoche).toBe(38);
  });
  it("B2 · l'arrondi s'applique SANS détruire le montant exact", async () => {
    await lohnRepository.konfigSetzen({ rundung: "euro" });
    const E = alsEinsaetze(macheWoche());
    const res = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig: await lohnRepository.konfig(),
      ist: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    const z = res.rows.find((r) => r.name === ANNA.name);
    expect(Number.isInteger(z.bruttoGerundet)).toBe(true);
    expect(z.brutto).not.toBe(0);
  });
  it("B3 · la dette carburant ne se retient JAMAIS sur le salaire", async () => {
    const E = alsEinsaetze(macheWoche());
    const konfig = await lohnRepository.konfig();
    const vorher = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig, ist: {}, monat: MONAT, statusMap: alleBestaetigt(E) })
      .rows.find((r) => r.name === ANNA.name).brutto;
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 100, betragGeschaetzt: 50 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    const ks = await kraftstoffRepository.uebersicht(ANNA.id);
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: ks.anfragen[0].transaktion.id, dateiId: "f", belegBetrag: 38 });
    const nachher = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig, ist: {}, monat: MONAT, statusMap: alleBestaetigt(E) })
      .rows.find((r) => r.name === ANNA.name).brutto;
    expect(nachher).toBe(vorher);
  });
  it("B4 · le Verlauf d'un MA existe par JOUR, SEMAINE et MOIS", async () => {
    const E = alsEinsaetze(macheWoche());
    const konfig = await lohnRepository.konfig();
    for (const periode of ["tag", "woche", "monat"]) {
      const v = maVerlauf({ einsaetze: E, sd: macheSd(), konfig, ist: {}, name: ANNA.name, periode, statusMap: alleBestaetigt(E) });
      expect(v && (v.rows || v.zeilen || v).length, periode).toBeGreaterThan(0);
    }
  });
  it("B5 · aucun brut négatif — jamais", async () => {
    const E = alsEinsaetze(macheWoche());
    const res = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig: await lohnRepository.konfig(),
      ist: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    expect(res.rows.every((r) => r.brutto >= 0)).toBe(true);
  });
  it("B6 · l'export du mois est un CSV qui porte chaque MA", async () => {
    const E = alsEinsaetze(macheWoche());
    const res = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig: await lohnRepository.konfig(),
      ist: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    const csv = csvMonat(res, MONAT);
    for (const m of ALLE) expect(csv).toContain(m.name);
  });
  it("B7 · l'export DATEV existe pour le Steuerberater", async () => {
    const E = alsEinsaetze(macheWoche());
    const res = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig: await lohnRepository.konfig(),
      ist: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    const csv = csvDatev(res, macheSd());
    // n°102 : la Steuerklasse voyage vers le Steuerberater.
    expect(csv).toContain("Personalnummer;Name;Steuerklasse;Monat;Lohnart");
    expect(csv).toContain(ANNA.name);
  });
  it("B8 · l'export du Verlauf existe (jour/semaine/mois au choix)", async () => {
    const E = alsEinsaetze(macheWoche());
    const v = maVerlauf({ einsaetze: E, sd: macheSd(), konfig: await lohnRepository.konfig(),
      ist: {}, name: ANNA.name, periode: "monat", statusMap: alleBestaetigt(E) });
    const csv = csvVerlauf(v, ANNA.name);
    expect(typeof csv).toBe("string");
    expect(csv.length).toBeGreaterThan(0);
  });
});

// ============================================================
//  C · LE NACHWEIS (10)
// ============================================================
describe("C · le Nachweis (damier, Grundlohn nu, Zusatz, VMA)", () => {
  it("C1 · l'en-tête : nom, mois, contrat (Stand-Arbeitsvertrag)", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili, einsaetze: [nwEinsatz()] });
    expect(n.kopf.mitarbeiter).toBe("Lili Muster");
    expect(n.kopf.monat).toBe("2026-08");
    expect(n.kopf.standArbeitsvertrag).toContain("Teilzeit 80");
  });
  it("C2 · la ligne du jour : datée, code fonction, 7,5 h nettes, 0,5 h de pause", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili, einsaetze: [nwEinsatz()] });
    const z = n.zeilen[0];
    expect(z.datum).toBe("2026-08-10");
    expect(z.als).toBe("100 SI");
    expect(z.std).toBe(7.5);
    expect(z.pause).toBe(0.5);
  });
  it("C3 · hors mois, autre MA, storniert, non confirmé : DEHORS", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili, einsaetze: [
      nwEinsatz(),
      nwEinsatz({ monday: new Date("2026-07-06T00:00:00.000Z").toISOString() }),
      nwEinsatz({ name: "Autre" }),
      nwEinsatz({ tag: 1, wirk: statusWirkung("Storniert") }),
      nwEinsatz({ tag: 2, wirk: { zaehlt: false, lohn: false, zuschl: false, fuel: false, label: "Nicht bestätigt" } }),
    ] });
    expect(n.zeilen).toHaveLength(1);
  });
  it("C4 · le damier compte par CODE + catégories — et lignes = damier (contrôle)", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili,
      einsaetze: [nwEinsatz(), nwEinsatz({ tag: 1, funktion: "250 BE" })],
      kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }] });
    expect(n.zaehler.funktionen["100"]).toBe(7.5);
    expect(n.zaehler.funktionen["250"]).toBe(7.5);
    expect(n.zaehler.kategorien.krank).toBe(8);
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
  });
  it("C5 · VOLLZEIT : le Grundlohn nu paie TOUTES les heures, Krank compris (n°64)", () => {
    const sdVoll = normSd({
      mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 15 } }, funktionsZusaetze: { "250": 1 } });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdVoll,
      einsaetze: [nwEinsatz(), nwEinsatz({ tag: 1, funktion: "250 BE" })],
      kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }] });
    expect(n.lohnkosten.grundlohn.stunden).toBe(23); // 7,5 + 7,5 + 8
  });
  it("C6 · le Zusatz de fonction est INDIVIDUEL par code (250 BE +1 €)", () => {
    const sdVoll = normSd({
      mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 15 } }, funktionsZusaetze: { "250": 1 } });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdVoll,
      einsaetze: [nwEinsatz(), nwEinsatz({ tag: 1, funktion: "250 BE" })] });
    expect(n.lohnkosten.gesamt).toBeGreaterThan(n.lohnkosten.grundlohn.stunden * 15);
  });
  it("C7 · un DIMANCHE : les heures tombent en SZ, payées 50 %", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili, einsaetze: [nwEinsatz({ tag: 6 })] });
    expect(n.zeilen[0].sz).toBe(7.5);
    expect(n.lohnkosten.zuschlaege.sz.summe).toBe(56.25);
  });
  it("C8 · ÜZ au régime AZK (n°46) : la ligne reste à zéro — l'excédent va au compte", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili, einsaetze: [nwEinsatz()] });
    expect(n.lohnkosten.zuschlaege.uez.stunden).toBe(0);
    expect(n.lohnkosten.zuschlaege.uez.summe).toBe(0);
    expect(NACHWEIS_SAETZE_STANDARD).toEqual({ uez: 25, nz: 25, sz: 50, fz: 100 });
  });
  it("C9 · contrat « ohne Zuschläge » : les heures se VOIENT, l'argent ne suit pas", () => {
    const sdOz = normSd({ mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "teilzeit_80_oz" }],
      loehne: { m1: { std: 15 } } });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdOz, einsaetze: [nwEinsatz({ tag: 6 })] });
    expect(n.zeilen[0].sz).toBe(7.5);
    expect(n.lohnkosten.zuschlaege.sz.summe).toBe(0);
  });
  it("C10 · le VMA s'ouvre dès 8 h nettes — jamais sur une catégorie", () => {
    const lang = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili,
      einsaetze: [nwEinsatz({ von: "06:00", bis: "18:00", net: 660, uhrzeit: "06:00-18:00" })] });
    expect(lang.zeilen[0].vma).toBe(14);
    const urlaub = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili,
      kategorien: [{ datum: "2026-08-12", kuerzel: "Urlaub", stunden: 8 }] });
    expect(urlaub.zeilen[0].vma).toBe(0);
  });
});

// ============================================================
//  D · LA CHAÎNE AZK (8)
// ============================================================
describe("D · la chaîne AZK — NEU = Vormonat + Aufbau − Abbau", () => {
  it("D1 · au-delà du contrat : l'excédent QUITTE le mois payé (Aufbau)", () => {
    const r = azkMonat({ soll: 80, ist: 92, vormonat: 10 });
    expect(r.aufbau).toBe(12);
    expect(r.neu).toBe(22);
  });
  it("D2 · sous le contrat : le manque REVIENT du compte (Abbau)", () => {
    const r = azkMonat({ soll: 80, ist: 65, vormonat: 22 });
    expect(r.abbau).toBe(15);
    expect(r.neu).toBe(7);
  });
  it("D3 · le compte peut passer NÉGATIF — signalé, jamais maquillé", () => {
    const r = azkMonat({ soll: 168, ist: 100, vormonat: 20 });
    expect(r.neu).toBe(-48);
    expect(r.unterdeckung).toBe(true);
  });
  it("D4 · mois exactement au contrat : rien ne bouge", () => {
    expect(azkMonat({ soll: 80, ist: 80, vormonat: 5 }).neu).toBe(5);
  });
  it("D5 · la CHAÎNE : le NEU d'un mois EST le Vormonat du suivant", () => {
    const kette = azkKette([{ soll: 80, ist: 92 }, { soll: 80, ist: 70 }, { soll: 80, ist: 81 }], 0);
    expect(kette.map((m) => m.neu)).toEqual([12, 2, 3]);
    expect(kette[1].vormonat).toBe(12);
  });
  it("D6 · Teilzeit 80 avec Krank : non PAYÉ (n°64) mais DOCUMENTÉ dans l'AZK-Ist (n°104)", () => {
    // CORRIGÉ le 06.08 (JOSAN-P1-014). Attendait ist=15 : les 8 h de Krank
    // sortaient du compte temps parce qu'elles ne sont pas payées en Teilzeit.
    // Le n°104 le refuse et nomme l'AZK-Ist : « une catégorie non payée reste
    // DOCUMENTÉE (lignes, damier, AZK-Ist) — seul l'argent ne suit pas ».
    // Autrement le salarié est puni deux fois : ni payé, ni crédité.
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili,
      einsaetze: [nwEinsatz(), nwEinsatz({ tag: 1, funktion: "250 BE" })],
      kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }], azkVormonat: 10 });
    expect(n.azk.soll).toBe(80);
    expect(n.azk.ist, "15 h d'Einsätze + 8 h de Krank documentées").toBe(23);
    expect(n.azk.neu, "10 − (80 − 23)").toBe(-47);
    expect(n.kontrollen.azkKette).toBe(true);
  });
  it("D7 · sans contrat réglé : PAS d'AZK inventé sans Grundlohn ; avec Grundlohn, la Standard-Referenz", () => {
    // 31.10.2026 · fix/azk-grundlohn-szenario-rot — attente PÉRIMÉE depuis K1-LOHN-AZK-CSS (a4245ae2c,
    // dans c7fc95667, GRÜN K4-PRÜFER-24 #43 6539325449) : Auftrag 30.10 (#43 6532799236, « „Kein Vertrag“
    // rechnet sichtbar mit der Standard-Referenz »), RENDU #43 6533773727. Le silence ne vaut plus que SANS
    // Grundlohn (comme nachweis.test « sans contrat réglé ») ; avec Grundlohn, Soll = Standard-Referenz
    // = 8 h (Tagesreferenz, sans règle ÜZ) × 5 jours × 52 ÷ 12 = 173,33 h (azkStandardReferenz).
    const sdOhne = normSd({ mitarbeiter: [{ id: "m1", name: "Lili Muster" }], loehne: {} });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdOhne, einsaetze: [nwEinsatz()], azkVormonat: 4 });
    expect(n.azk.ohneVertrag).toBe(true);
    expect(n.azk.neu, "sans Grundlohn : le solde traverse, immobile").toBe(4);
    const sdGrund = normSd({ mitarbeiter: [{ id: "m1", name: "Lili Muster" }], loehne: { m1: { std: 15 } } });
    const m = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdGrund, einsaetze: [nwEinsatz()], azkVormonat: 4 });
    expect(m.azk.ohneVertrag, "avec Grundlohn : Standard-Referenz").toBeFalsy();
    expect(m.azk).toMatchObject({ soll: 173.33, ist: 7.5, sollQuelle: "standard-referenz" });
    expect(m.azk.neu, "4 + 7,5 − 173,33").toBe(-161.83);
    expect(m.kontrollen.azkKette).toBe(true);
  });
  it("D8 · VOLLZEIT : le Krank REMPLIT le Soll (payé, donc compté)", () => {
    const sdVoll = normSd({ mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 15 } } });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdVoll,
      einsaetze: [nwEinsatz()], kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }] });
    expect(n.azk.ist).toBe(15.5); // 7,5 + 8
  });
});

// ============================================================
//  E · VERTRAG & STEUERKLASSE (8)
// ============================================================
describe("E · Vertragsart & Lohnsteuerklasse (Bloc 12, n°64)", () => {
  it("E1 · le catalogue des contrats existe — Vollzeit et Teilzeit, avec/sans Zuschläge", () => {
    expect(VERTRAGSARTEN.length).toBeGreaterThan(2);
    expect(vertragsart("vollzeit_168").zuschlaege).toBe(true);
    expect(istVollzeit({ vertrag: "vollzeit_168" })).toBe(true);
    expect(istVollzeit({ vertrag: "teilzeit_80" })).toBe(false);
  });
  it("E2 · n°64 MOT À MOT : le Krank n'est payé qu'en VOLLZEIT", () => {
    expect(krankBezahlt({ vertrag: "vollzeit_168" })).toBe(true);
    expect(krankBezahlt({ vertrag: "teilzeit_80" })).toBe(false);
  });
  it("E3 · l'Urlaub standard DÉRIVE du contrat (Vollzeit > Teilzeit)", () => {
    const voll = urlaubsAnspruchStandard({ vertrag: "vollzeit_168" });
    const teil = urlaubsAnspruchStandard({ vertrag: "teilzeit_80" });
    expect(voll).toBeGreaterThan(teil);
    expect(teil).toBeGreaterThan(0);
  });
  it("E4 · les contrats « _oz » n'autorisent pas les Zuschläge — sans contrat, rien ne change", () => {
    expect(zuschlaegeErlaubt({ vertrag: "teilzeit_80_oz" })).toBe(false);
    expect(zuschlaegeErlaubt({ vertrag: "vollzeit_168" })).toBe(true);
    expect(zuschlaegeErlaubt(null)).toBe(true);
  });
  // n°282 : le réglage a été supprimé par le propriétaire (Wortlaut 154). Ce scénario
  // vérifie désormais l'unique règle : l'excédent va au compte, toujours.
  it("E5 · l'Überzeit ne se règle plus : l'excédent va au compte, toujours", () => {
    expect(azkMonat({ soll: 80, ist: 95, vormonat: 0 }).aufbau).toBe(15);
    expect(azkMonat({ soll: 80, ist: 95, vormonat: 0 }).neu).toBe(15);
  });
  it("E6 · Lohnsteuerklasse : 1 à 6, rien d'autre", () => {
    expect(STEUERKLASSEN).toEqual([1, 2, 3, 4, 5, 6]);
    expect(steuerklasseVon({ steuerklasse: 3 })).toBe(3);
    expect(steuerklasseVon({ steuerklasse: 9 })).toBeNull();
  });
  it("E7 · les catégories NAISSENT des données : Urlaub genehmigt devient des jours", () => {
    const kat = kategorienAusDaten({
      monat: "2026-08", ma: { id: "m1", name: "Lili Muster", vertrag: "vollzeit_168" },
      antraege: [{ typ: "urlaub", status: "genehmigt", name: "Lili Muster", mitarbeiterId: "m1",
        von: "2026-08-12", bis: "2026-08-13" }],
    });
    expect(kat.filter((k) => /urlaub/i.test(k.kuerzel))).toHaveLength(2);
  });
  it("E8 · une Schulung devient UP au Nachweis (n°71)", () => {
    const kat = kategorienAusDaten({
      monat: "2026-08", ma: { id: "m1", name: "Lili Muster", vertrag: "vollzeit_168" },
      schulungen: [{ mitarbeiterId: "m1", thema: "SiPo", von: "2026-08-17", bis: "2026-08-17", datum: "2026-08-17" }],
    });
    expect(kat.some((k) => /up/i.test(k.kuerzel))).toBe(true);
  });
});

// ============================================================
//  F · COHÉRENCE, GARDES & SYNCHRO (8)
// ============================================================
describe("F · cohérence, gardes & synchro (n°85)", () => {
  it("F1 · TEILZEIT : le Krank ne paie pas — le Grundlohn n'en porte pas les heures (n°64)", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili,
      einsaetze: [nwEinsatz(), nwEinsatz({ tag: 1, funktion: "250 BE" })],
      kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }] });
    expect(n.lohnkosten.grundlohn.stunden).toBe(15); // sans les 8 h de Krank
  });
  it("F2 · VOLLZEIT : l'Urlaub paie au Grundlohn nu", () => {
    const sdVoll = normSd({ mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 15 } } });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdVoll,
      einsaetze: [nwEinsatz()], kategorien: [{ datum: "2026-08-12", kuerzel: "Urlaub", stunden: 8 }] });
    expect(n.lohnkosten.grundlohn.stunden).toBe(15.5);
  });
  it("F3 · le contrôle lignes = damier tient sur tous les cas mélangés", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdLili,
      einsaetze: [nwEinsatz(), nwEinsatz({ tag: 6 })],
      kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 },
        { datum: "2026-08-14", kuerzel: "Urlaub", stunden: 8 }] });
    expect(n.kontrollen.zeilenGleichZaehler).toBe(true);
  });
  it("F4 · la somme du mois = la somme de ses lignes (aucune fuite)", async () => {
    const E = alsEinsaetze(macheWoche());
    const res = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig: await lohnRepository.konfig(),
      ist: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    const summe = res.rows.reduce((s, r) => s + r.brutto, 0);
    expect(Math.abs(summe - res.summe.brutto)).toBeLessThan(0.01);
  });
  it("F5 · SYNCHRO : deux réglages au même instant — l'état final est cohérent, rien ne casse", async () => {
    await Promise.all([
      lohnRepository.konfigSetzen({ rundung: "euro" }),
      lohnRepository.konfigSetzen({ zielStundenWoche: 40 }),
    ]);
    const konfig = await lohnRepository.konfig();
    expect(konfig.rundung).toBe("euro");
    expect(konfig.zielStundenWoche).toBe(40);
  });
  it("F6 · la recherche globale a sa base : chaque MA a sa ligne du mois", async () => {
    const E = alsEinsaetze(macheWoche());
    const res = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig: await lohnRepository.konfig(),
      ist: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    for (const m of ALLE) expect(res.rows.some((r) => r.name === m.name), m.name).toBe(true);
  });
  it("F7 · un MA sans le moindre Einsatz du mois ne reçoit RIEN (pas de ligne fantôme payée)", async () => {
    const E = alsEinsaetze(macheWoche()).filter((e) => e.name !== CARLA.name);
    const res = berechneLohnMonat({ einsaetze: E, sd: macheSd(), konfig: await lohnRepository.konfig(),
      ist: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    const carla = res.rows.find((r) => r.name === CARLA.name);
    expect(!carla || carla.brutto === 0).toBe(true);
  });
  it("F8 · le damier d'un mois VIDE est vide — zéro partout, aucun crash", () => {
    const n = nachweisMonat({ monat: "2026-09", name: "Lili Muster", sd: sdLili, einsaetze: [] });
    expect(n.zeilen).toHaveLength(0);
    expect(n.lohnkosten.gesamt).toBe(0);
  });
});
