// ============================================================
//  AUDIT — LOHN de bout en bout (Wortlaut : « le profil du lohn doit être
//  optimisé … le but c'est qu'il ait toutes les bases nécessaires pour que le
//  calcul des lohn se fasse automatiquement »).
//
//  C'est la chaîne où une erreur se paie en euros réels, sur la fiche de paie
//  d'une personne. On la rejoue donc entièrement :
//    Schicht planifié → confirmé (ou non) → effectué (ou non) → heures →
//    majorations → carburant retenu → total du mois → export.
//
//  Deux règles décidées par le propriétaire encadrent tout :
//   · « s'il ne confirme pas, RIEN ne se calcule à son nom » — une Schicht non
//     confirmée ne doit produire aucun euro ;
//   · une Schicht constatée NON effectuée ne doit rien produire non plus,
//     même si elle avait été confirmée.
//  Ces deux règles sont indépendantes : il faut les DEUX pour être payé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { emptyBlock, allEinsaetze, setDurchfuehrung, setBestaetigungsTor, istBestandGeschuetzt } from "../lib/woche.js";
import { dayDate } from "../lib/dates.js";
import { normSd } from "../lib/lohn.js";
import {
  berechneLohnMonat, lohnEinsatz, zaehltMit, normLohnKonfig, maVerlauf,
  csvMonat, csvDatev, periodenKey,
} from "../modules/lohn/logic.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const MA = { id: "ma-anna", name: "Anna Muster" };
const MONAT = "2026-07";

/** Stammdaten minimales mais RÉELLES : un MA, une fonction, un taux. */
function macheSd() {
  return normSd({
    mitarbeiter: [{ id: MA.id, name: MA.name, sprache: "de" }],
    loehne: { [MA.id]: { "150 SA": 20 } },  // 20 €/h
    pausenregel: [{ h: 5, min: 30 }, { h: 9, min: 45 }],
  });
}

/** Une semaine : lundi 07:00-15:00 (jour), mardi 22:00-06:00 (nuit). */
function macheWoche({ zweiterTag = true } = {}) {
  const b = emptyBlock();
  b.addr = "Speyer";
  const tage = zweiterTag ? [0, 1] : [0];
  for (const d of tage) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d], uhrzeit: d === 0 ? "07:00-15:00" : "22:00-06:00",
      kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: tage.includes(d) ? "150 SA" : "", gemeldet: tage.includes(d) ? MA.name : "",
    abgerechnet: "", auto: "",
  })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const alsEinsaetze = (week) =>
  allEinsaetze({ weeks: [week] }).map((e) => ({ ...e, date: dayDate(week.monday, e.tag) }));

/** statusMap « tout confirmé » (ce que produit la Bestätigung verte). */
const alleBestaetigt = (einsaetze) =>
  new Map(einsaetze.map((e) => [e.id, { st: "bestaetigt" }]));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setDurchfuehrung({});
});

// ============================================================
//  A) La base : des heures deviennent un montant
// ============================================================
describe("A) du Schicht à l'euro", () => {
  it("① une Schicht confirmée de 8 h produit un Grundlohn correct (pause déduite)", () => {
    const week = macheWoche({ zweiterTag: false });
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const l = lohnEinsatz(sd, {}, E[0], null);
    // 07:00-15:00 = 8 h brutes − 30 min de pause = 7,5 h × 20 € = 150 €
    expect(l.netMin).toBe(450);
    expect(l.rate).toBe(20);
    expect(l.grund).toBe(150);
  });

  it("② la nuit déclenche la majoration — elle n'est PAS oubliée", () => {
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const nacht = E.find((e) => e.tag === 1);
    const l = lohnEinsatz(sd, {}, nacht, null);
    expect(l.zuschlaege.sum, "22:00-06:00 muss den Nachtzuschlag auslösen").toBeGreaterThan(0);
    expect(l.brutto).toBeGreaterThan(l.grund);
  });

  it("③ sans taux enregistré, aucun montant n'est inventé", () => {
    const week = macheWoche({ zweiterTag: false });
    const E = alsEinsaetze(week);
    const sd = normSd({ mitarbeiter: [{ id: MA.id, name: MA.name }], loehne: {} });
    const l = lohnEinsatz(sd, {}, E[0], null);
    expect(l.rate).toBe(0);
    expect(l.brutto).toBe(0);
  });
});

// ============================================================
//  B) La règle décidée : pas de confirmation = pas d'euro
// ============================================================
describe("B) « s'il ne confirme pas, RIEN ne se calcule à son nom »", () => {
  it("④ non confirmée → la Schicht ne compte pas", () => {
    const week = macheWoche({ zweiterTag: false });
    const E = alsEinsaetze(week);
    const leer = new Map(); // personne n'a confirmé
    expect(zaehltMit(E[0], {}, leer)).toBe(false);
  });

  it("⑤ confirmée → elle compte", () => {
    const week = macheWoche({ zweiterTag: false });
    const E = alsEinsaetze(week);
    expect(zaehltMit(E[0], {}, alleBestaetigt(E))).toBe(true);
  });

  it("⑥ le gating peut être levé explicitement, jamais par accident", () => {
    const week = macheWoche({ zweiterTag: false });
    const E = alsEinsaetze(week);
    const leer = new Map();
    expect(zaehltMit(E[0], { nurBestaetigt: false }, leer)).toBe(true);
    // une valeur absente ou floue NE désactive PAS la règle
    expect(normLohnKonfig({}).nurBestaetigt).toBe(true);
    expect(normLohnKonfig({ nurBestaetigt: undefined }).nurBestaetigt).toBe(true);
  });

  it("⑦ un Ausfall BEZAHLT reste payé même sans confirmation (Schicht annulée)", () => {
    const week = macheWoche({ zweiterTag: false });
    week.blocks[0].days[0].status = "Ausfallschicht bezahlt";
    const E = alsEinsaetze(week);
    expect(zaehltMit(E[0], {}, new Map()),
      "eine bezahlte Ausfallschicht ist nicht mehr bestätigbar — sie muss trotzdem zählen").toBe(true);
  });

  it("⑧ un Ausfall NON payé ne produit rien", () => {
    const week = macheWoche({ zweiterTag: false });
    week.blocks[0].days[0].status = "Ausfallschicht unbezahlt";
    const E = alsEinsaetze(week);
    expect(zaehltMit(E[0], {}, alleBestaetigt(E))).toBe(false);
  });

  it("⑨ un Ausfall bezahlt n'a pas de majoration par défaut (règle §2.7)", () => {
    const week = macheWoche();
    week.blocks[0].days[1].status = "Ausfallschicht bezahlt"; // la nuit
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const nacht = E.find((e) => e.tag === 1);
    expect(lohnEinsatz(sd, {}, nacht, null).zuschlaege.sum).toBe(0);
    // …sauf si on l'active explicitement
    expect(lohnEinsatz(sd, { ausfallBezahltZuschlaege: true }, nacht, null).zuschlaege.sum)
      .toBeGreaterThan(0);
  });
});

// ============================================================
//  C) Le constat de l'Einsatzplaner coupe la paie
// ============================================================
describe("C) « nicht durchgeführt » ne se paie pas — même confirmé", () => {
  it("⑩ confirmée MAIS non effectuée → aucun euro", async () => {
    const week = macheWoche({ zweiterTag: false });
    await durchfuehrungRepository.setzen({
      tag: TAG, name: MA.name, maId: MA.id, schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzplanung",
    });
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const res = berechneLohnMonat({
      einsaetze: E, sd, konfig: {}, monat: MONAT, statusMap: alleBestaetigt(E),
    });
    const zeile = res.rows.find((z) => z.name === MA.name);
    expect(zeile, "der Mitarbeiter darf für diese Schicht nicht auftauchen").toBeFalsy();
  });

  it("⑪ retirer le constat REMET le salaire (une erreur ne coûte pas un mois)", async () => {
    const week = macheWoche({ zweiterTag: false });
    const args = { tag: TAG, name: MA.name, maId: MA.id, schichtKey: "b0:t0:p0",
      akteur: "Einsatzplanung", grundId: "nicht_erschienen" };
    await durchfuehrungRepository.setzen({ ...args, status: "nicht_durchgefuehrt" });
    await durchfuehrungRepository.setzen({ ...args, status: "offen" });

    const E = alsEinsaetze(week);
    const sd = macheSd();
    const res = berechneLohnMonat({
      einsaetze: E, sd, konfig: {}, monat: MONAT, statusMap: alleBestaetigt(E),
    });
    expect(res.rows.find((z) => z.name === MA.name).brutto).toBe(150);
  });
});

// ============================================================
//  D) Le mois : agrégation, arrondi, cohérence
// ============================================================
describe("D) le total du mois", () => {
  it("⑫ les Schichten du mois s'additionnent par Mitarbeiter", () => {
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const res = berechneLohnMonat({
      einsaetze: E, sd, konfig: {}, monat: MONAT, statusMap: alleBestaetigt(E),
    });
    const z = res.rows.find((x) => x.name === MA.name);
    expect(z.count).toBe(2);
    expect(z.brutto).toBeGreaterThan(150); // jour + nuit majorée
  });

  it("⑬ un autre mois n'entre pas dans le total", () => {
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const res = berechneLohnMonat({
      einsaetze: E, sd, konfig: {}, monat: "2026-08", statusMap: alleBestaetigt(E),
    });
    expect(res.rows).toHaveLength(0);
  });

  it("⑭ l'arrondi paramétré s'applique au Brutto", () => {
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const roh = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    const ger = berechneLohnMonat({ einsaetze: E, sd, konfig: { rundung: "euro" }, monat: MONAT, statusMap: alleBestaetigt(E) });
    expect(Number.isInteger(ger.rows[0].bruttoGerundet)).toBe(true);
    expect(Math.abs(ger.rows[0].bruttoGerundet - roh.rows[0].brutto)).toBeLessThan(1);
    // le montant EXACT reste disponible : l'arrondi ne détruit jamais le calcul
    expect(ger.rows[0].brutto).toBe(roh.rows[0].brutto);
  });

  it("⑮ les heures IST (pointage) l'emportent sur les heures planifiées", () => {
    const week = macheWoche({ zweiterTag: false });
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const ist = { [E[0].id]: { st: "ok", von: "07:00", bis: "12:00" } }; // 5 h → 4,5 h nettes
    const l = lohnEinsatz(sd, {}, E[0], ist[E[0].id]);
    expect(l.ist).toBe(true);
    expect(l.netMin).toBe(270);
    expect(l.grund).toBe(90);
  });
});

// ============================================================
//  E) Le Verlauf et les exports pour le Steuerberater
// ============================================================
describe("E) Verlauf et exports", () => {
  it("⑯ le Verlauf d'un Mitarbeiter se filtre par période", () => {
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const v = maVerlauf({ einsaetze: E, sd, konfig: {}, name: MA.name, periode: "monat",
      statusMap: alleBestaetigt(E) });
    expect(v.rows.length).toBeGreaterThan(0);
    expect(v.rows[0].key).toBe(periodenKey(E[0].date, "monat"));
    expect(v.summe.n, "die Summe muss beide Schichten enthalten").toBe(2);

    // par jour : deux lignes distinctes (lundi et mardi)
    const proTag = maVerlauf({ einsaetze: E, sd, konfig: {}, name: MA.name, periode: "tag",
      statusMap: alleBestaetigt(E) });
    expect(proTag.rows.length).toBe(2);
  });

  it("⑰ l'export mensuel contient une ligne par Mitarbeiter, avec en-tête", () => {
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const res = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    const csv = csvMonat(res);
    const zeilen = csv.trim().split("\n");
    expect(zeilen.length).toBeGreaterThanOrEqual(2);
    expect(csv).toContain(MA.name);
  });

  it("⑱ l'export DATEV produit des lignes exploitables par le Steuerberater", () => {
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const sd = macheSd();
    const res = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT, statusMap: alleBestaetigt(E) });
    const csv = csvDatev(res, sd);
    expect(csv.trim().split("\n").length).toBeGreaterThanOrEqual(2);
    expect(csv).toContain(MA.name);
  });

  it("⑲ un mois sans Schicht produit un export vide mais VALIDE (pas de plantage)", () => {
    const sd = macheSd();
    const res = berechneLohnMonat({ einsaetze: [], sd, konfig: {}, monat: MONAT, statusMap: new Map() });
    expect(res.rows).toHaveLength(0);
    expect(() => csvMonat(res)).not.toThrow();
    expect(() => csvDatev(res, sd)).not.toThrow();
  });
});

// ============================================================
//  F) La retenue carburant — le lien avec le compte du Mitarbeiter
// ============================================================
describe("F) Aufrechnung : la dette carburant et le salaire", () => {
  it("⑳ une dette carburant existe et reste lisible pour la paie", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Speyer", km: 100, betragGeschaetzt: 50,
    });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff",
    });
    const u = await kraftstoffRepository.uebersicht(MA.id);
    const tx = (u.anfragen.find((x) => x.id === a.id) || {}).transaktion;
    await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.id, dateiId: "f", belegBetrag: 38,
    });
    const nach = await kraftstoffRepository.uebersicht(MA.id);
    expect(nach.saldo, "die Schuld muss für die Lohnverrechnung sichtbar sein").toBe(-12);
  });

  it("㉑ la compensation n'a lieu QUE si elle a été freigeschaltet", async () => {
    // dette de 12 €
    const a1 = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Speyer", km: 100, betragGeschaetzt: 50,
    });
    await kraftstoffRepository.annehmen({ anfrageId: a1.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "K" });
    let u = await kraftstoffRepository.uebersicht(MA.id);
    await kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: u.anfragen[0].transaktion.id, dateiId: "f", belegBetrag: 38,
    });

    // demande suivante SANS Freischaltung → rien n'est retenu
    const a2 = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Homburg", km: 60, betragGeschaetzt: 30,
    });
    const r2 = await kraftstoffRepository.annehmen({ anfrageId: a2.id, betragFreigegeben: 30, notiz: "ok", bearbeiter: "K" });
    expect(r2.aufrechnung).toBe(0);
    expect(r2.auszahlung).toBe(30);

    // avec Freischaltung → la dette est défalquée
    await kraftstoffRepository.aufrechnungFreischalten({ maId: MA.id, an: true });
    const a3 = await kraftstoffRepository.einreichen({
      maId: MA.id, name: MA.name, zielAdresse: "Karlsruhe", km: 80, betragGeschaetzt: 40,
    });
    const r3 = await kraftstoffRepository.annehmen({ anfrageId: a3.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "K" });
    expect(r3.aufrechnung, "die offene Schuld muss jetzt verrechnet werden").toBe(12);
    expect(r3.auszahlung).toBe(28);
  });
});

// ============================================================
//  Test final 09.08 · S-071 — LES DEUX PORTES DISAIENT DEUX SALAIRES
//
//  Mesuré en production, même profil, même mois d'août :
//    · écran « Lohn-Monat »        → 6 Einsätze · 44:00 h · 412,07 €
//    · écran « Lohn (automatisch) » → 4 Einsätze · 29:00 h · 277,07 €
//  L'écart = deux Schichten d'AVANT le Stichtag, jamais confirmées. La porte
//  de la source les protège (« Bestand geschützt ») ; `zaehltMit` les
//  re-jugeait avec sa propre règle, sans connaître le Stichtag — et chaque
//  écran exporte son DATEV.
// ============================================================
describe("le Stichtag se décide une fois — le Lohn ne le rejuge pas", () => {
  const torAn = () => setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-04" });

  it("une Schicht d'avant le Stichtag compte SANS confirmation, aux deux portes", () => {
    torAn();
    // la semaine de référence commence le 20.07.2026 — avant le 04.08
    const E = alsEinsaetze(macheWoche({ zweiterTag: false }));
    expect(E[0].bestandGeschuetzt, "le passé protégé se lit sur l'Einsatz").toBe(true);
    expect(E[0].wirk.zaehlt, "la porte de la source la laisse passer").toBe(true);
    expect(zaehltMit(E[0], {}, new Map()),
      "…et le Lohn ne doit pas la retirer une seconde fois").toBe(true);
    setBestaetigungsTor(null);
  });

  it("istBestandGeschuetzt : rien n'est protégé après le Stichtag, ni porte débranchée", () => {
    const [e] = alsEinsaetze(macheWoche({ zweiterTag: false })); // Woche du 20.07
    expect(istBestandGeschuetzt(MONTAG, e),
      "porte débranchée = jamais protégé (le test unitaire choisit son monde)").toBe(false);
    torAn();
    expect(istBestandGeschuetzt(MONTAG, e), "même Schicht, porte branchée = protégée").toBe(true);
    const lundiApres = new Date("2026-08-10T00:00:00.000Z").toISOString();
    expect(istBestandGeschuetzt(lundiApres, e), "après le Stichtag, la protection s'éteint").toBe(false);
    setBestaetigungsTor(null);
  });

  it("après le Stichtag, la confirmation redevient obligatoire — comportement inchangé (④/⑤)", () => {
    // Sans protection, `zaehltMit` re-juge exactement comme avant le correctif :
    // c'est la garantie que le fix ne relâche RIEN après le Stichtag.
    const week = macheWoche({ zweiterTag: false });
    const E = alsEinsaetze(week);
    expect(zaehltMit(E[0], {}, new Map()), "non protégée, non confirmée → ne compte pas").toBe(false);
    expect(zaehltMit(E[0], {}, alleBestaetigt(E)), "non protégée, confirmée → compte").toBe(true);
  });
});

// ============================================================
//  Test final 09.08 · S-073 — L'AUSFALL PAYÉ N'ATTEND PAS DE PROMESSE.
//
//  Mesuré en production : `FINALTEST-BAU-004`, mardi 04.08 (après le
//  Stichtag), statut « Ausfallschicht bezahlt », jamais confirmée. Attendu
//  7:30 h × 18 € = 135 €. Versé : rien. MA-01 restait à 14:00 h / 252,00 €.
//
//  L'exemption existait dans `zaehltMit` (istAusfallBezahlt) mais était MORTE :
//  la porte de `woche.js` remplaçait `wirk` par NICHT_BESTAETIGT en amont, donc
//  `zaehltMit` sortait sur son premier `if (!w.lohn)` — et `istAusfallBezahlt`,
//  qui relit `wirk`, répondait faux pour la même raison.
//  Troisième fois de la journée : une règle en aval, annulée par une porte en
//  amont. Les tests ⑦ passaient parce qu'ils jouent porte DÉBRANCHÉE.
// ============================================================
describe("S-073 · une Ausfallschicht bezahlt se paie sans confirmation", () => {
  const torAn = () => setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-07-01" });
  const semaineAusfall = (status) => {
    const week = macheWoche({ zweiterTag: false });
    week.blocks[0].days[0].status = status;
    return week;
  };

  it("porte BRANCHÉE, personne n'a confirmé : elle compte quand même", () => {
    torAn();
    const [e] = alsEinsaetze(semaineAusfall("Ausfallschicht bezahlt"));
    expect(e.bestandGeschuetzt, "le Stichtag ne la protège pas — c'est autre chose").toBe(false);
    expect(e.wirk.lohn, "AVANT : NICHT_BESTAETIGT écrasait tout, lohn valait false").toBe(true);
    expect(e.wirk.zuschl, "payée au Grundlohn NU, sans majoration (§2.7)").toBe(false);
    expect(zaehltMit(e, {}, new Map()),
      "…et l'exemption de zaehltMit est enfin atteignable").toBe(true);
    setBestaetigungsTor(null);
  });

  it("l'euro y est : 7,5 h × 20 € = 150 €, sans majoration de nuit", () => {
    torAn();
    const week = semaineAusfall("Ausfallschicht bezahlt");
    const [e] = alsEinsaetze(week);
    const l = lohnEinsatz(macheSd(), {}, e, null);
    expect(l.grund).toBe(150);
    expect(l.zuschlaege.sum).toBe(0);
    setBestaetigungsTor(null);
  });

  it("elle reste CONFIRMABLE — on ne lui retire rien, on cesse de la punir", () => {
    torAn();
    const [e] = alsEinsaetze(semaineAusfall("Ausfallschicht bezahlt"));
    // `wochenStatus` garde tout Einsatz dont `wirk.zaehlt` est vrai.
    expect(e.wirk.zaehlt).toBe(true);
    setBestaetigungsTor(null);
  });

  it("S-074 — l'Ausfall NON payé ne produit toujours rien, et le Storniert non plus", () => {
    torAn();
    for (const st of ["Ausfallschicht unbezahlt", "Storniert"]) {
      const [e] = alsEinsaetze(semaineAusfall(st));
      expect(e.wirk.lohn, st).toBe(false);
      expect(zaehltMit(e, {}, alleBestaetigt([e])), st).toBe(false);
    }
    setBestaetigungsTor(null);
  });

  it("une Schicht NORMALE non confirmée reste refusée — la porte n'a pas cédé", () => {
    torAn();
    const [e] = alsEinsaetze(macheWoche({ zweiterTag: false }));
    expect(e.wirk.lohn, "rien ne se paie sans confirmation").toBe(false);
    expect(e.unbestaetigt, "…et elle reste visible pour être confirmée").toBe(true);
    setBestaetigungsTor(null);
  });
});
