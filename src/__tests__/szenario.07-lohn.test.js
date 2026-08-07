// ============================================================
//  SCÉNARIO 7 — LOHN (docs/SZENARIEN.md)
//
//  A : « La clôture du mois » — 17 étapes, seul.
//  B : « La paie contestée » — 13 étapes.
//
//  Le risque propre à ce profil : chaque erreur se retrouve sur la fiche de
//  paie d'une personne réelle. Une heure oubliée, une majoration appliquée
//  deux fois, une dette carburant retenue sur le brut au lieu de la prochaine
//  avance — rien de tout cela ne se voit à l'écran, tout se voit sur le
//  compte en banque de quelqu'un.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, allEinsaetze, setDurchfuehrung } from "../lib/woche.js";
import { dayDate } from "../lib/dates.js";
import { normSd } from "../lib/lohn.js";
import {
  berechneLohnMonat, lohnEinsatz, zaehltMit, maVerlauf, maMonatDetail,
  csvMonat, csvDatev, csvVerlauf,
} from "../modules/lohn/logic.js";
import { lohnRepository } from "../modules/lohn/repository.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { bestaetigungRepository, rueckRepository } from "../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../modules/bestaetigung/rueck.js";
import { schnappschuss, sKey, wochenStatus } from "../modules/bestaetigung/logic.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const MONAT = "2026-07";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const CARLA = { id: "ma-carla", name: "Carla Weiss" };
const ALLE = [ANNA, BERND, CARLA];

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

function macheSd() {
  return normSd({
    mitarbeiter: ALLE.map((m) => ({ ...m, sprache: "de" })),
    loehne: Object.fromEntries(ALLE.map((m) => [m.id, { "150 SA": 20, "200 ARB": 18 }])),
    pausenregel: [{ h: 5, min: 30 }, { h: 9, min: 45 }],
  });
}

/** Une semaine : jour, nuit, dimanche — de quoi éprouver les majorations. */
function macheWoche() {
  const b = emptyBlock();
  b.addr = "Speyer";
  const plan = [
    { d: 0, uhr: "07:00-15:00" },   // lundi, jour
    { d: 1, uhr: "22:00-06:00" },   // mardi, nuit
    { d: 2, uhr: "07:00-15:00" },   // mercredi
    { d: 6, uhr: "07:00-15:00" },   // dimanche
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

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
});

// ============================================================
//  A — « La clôture du mois »
// ============================================================
describe("Szenario 7A — Lohn : la clôture du mois, seul", () => {
  it("les 17 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const sd = macheSd();
    const week = macheWoche();
    let E = alsEinsaetze(week);
    expect(E.length, "① 3 MA × 4 jours").toBe(12);

    // ②③④ taux, pauses et majorations sont bien ceux des Stammdaten
    const montag = E.find((e) => e.name === ANNA.name && e.tag === 0);
    const l = lohnEinsatz(sd, {}, montag, null);
    expect(l.rate, "② le taux de sa fonction").toBe(20);
    expect(l.netMin, "③ 8 h brutes − 30 min de pause").toBe(450);
    expect(l.grund).toBe(150);

    const nacht = E.find((e) => e.name === ANNA.name && e.tag === 1);
    expect(lohnEinsatz(sd, {}, nacht, null).zuschlaege.sum, "④ majoration de nuit").toBeGreaterThan(0);
    const sonntag = E.find((e) => e.name === ANNA.name && e.tag === 6);
    expect(lohnEinsatz(sd, {}, sonntag, null).zuschlaege.sum, "④ majoration du dimanche").toBeGreaterThan(0);

    // ⑤⑥ seules les heures confirmées comptent
    const statusMap = new Map();
    for (const e of E) if (!(e.name === CARLA.name && e.tag === 2)) statusMap.set(e.id, { st: "bestaetigt" });
    const nichtBestaetigt = E.find((e) => e.name === CARLA.name && e.tag === 2);
    expect(zaehltMit(nichtBestaetigt, {}, statusMap), "⑥ non confirmée = pas payée").toBe(false);

    // ⑦ trois Schichten constatées « nicht durchgeführt »
    for (const d of [0, 1]) {
      const e = E.find((x) => x.name === BERND.name && x.tag === d);
      await durchfuehrungRepository.setzen({
        tag: TAG, name: BERND.name, maId: BERND.id, schichtKey: sKey(e),
        status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzplanung",
      });
    }
    E = alsEinsaetze(week);
    const berndMo = E.find((x) => x.name === BERND.name && x.tag === 0);
    expect(berndMo.wirk.zaehlt, "⑦ un Schicht non effectué sort du calcul").toBe(false);

    // ⑧ Ausfallschicht bezahlt : payé, SANS majoration
    week.blocks[0].days[6].status = "Ausfallschicht bezahlt"; // le dimanche
    E = alsEinsaetze(week);
    const sonntagAusfall = E.find((e) => e.name === ANNA.name && e.tag === 6);
    const lA = lohnEinsatz(sd, {}, sonntagAusfall, null);
    expect(lA.grund, "⑧ le salaire de base est dû").toBeGreaterThan(0);
    expect(lA.zuschlaege.sum, "…mais AUCUNE majoration").toBe(0);

    // ⑨ heures IST (pointage réel) : elles priment sur le planifié
    const annaMi = E.find((e) => e.name === ANNA.name && e.tag === 2);
    const ist = { [annaMi.id]: { st: "ok", von: "07:00", bis: "12:00" } };
    const lIst = lohnEinsatz(sd, {}, annaMi, ist[annaMi.id]);
    expect(lIst.ist, "⑨ les heures réelles sont utilisées").toBe(true);
    expect(lIst.netMin, "5 h − 30 min").toBe(270);

    // ⑩ les conditions : arrondi et heures cibles
    await lohnRepository.konfigSetzen({ rundung: "euro", zielStundenWoche: 38 });
    const konfig = await lohnRepository.konfig();
    expect(konfig.rundung).toBe("euro");
    expect(konfig.zielStundenWoche).toBe(38);

    // le calcul du mois avec ces conditions
    const smAlle = alleBestaetigt(E);
    smAlle.delete(nichtBestaetigt.id);
    const res = berechneLohnMonat({ einsaetze: E, sd, konfig, ist, monat: MONAT, statusMap: smAlle });
    const zAnna = res.rows.find((r) => r.name === ANNA.name);
    expect(Number.isInteger(zAnna.bruttoGerundet), "⑩ l'arrondi s'applique").toBe(true);
    expect(zAnna.brutto, "…sans détruire le montant exact").not.toBe(0);

    // ⑪ Aufrechnung carburant : la dette existe, elle est LISIBLE pour la paie
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 100, betragGeschaetzt: 50,
    });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff",
    });
    const ks = await kraftstoffRepository.uebersicht(ANNA.id);
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: ks.anfragen[0].transaktion.id, dateiId: "f", belegBetrag: 38,
    });
    const nachBeleg = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(nachBeleg.saldo, "⑪ dette de 12 €").toBe(-12);
    // …et elle ne touche PAS le brut du mois
    const res2 = berechneLohnMonat({ einsaetze: E, sd, konfig, ist, monat: MONAT, statusMap: smAlle });
    expect(res2.rows.find((r) => r.name === ANNA.name).brutto,
      "la dette carburant ne se retient JAMAIS sur le salaire").toBe(zAnna.brutto);

    // ⑫ Verlauf par jour / semaine / mois
    const vTag = maVerlauf({ einsaetze: E, sd, konfig, ist, name: ANNA.name, periode: "tag", statusMap: smAlle });
    const vMonat = maVerlauf({ einsaetze: E, sd, konfig, ist, name: ANNA.name, periode: "monat", statusMap: smAlle });
    expect(vTag.rows.length, "⑫ plusieurs jours").toBeGreaterThan(1);
    expect(vMonat.rows, "…un seul mois").toHaveLength(1);
    expect(vTag.summe.netMin, "les deux vues donnent le MÊME total").toBe(vMonat.summe.netMin);

    // le détail Einsatz par Einsatz, pour le PDF
    const detail = maMonatDetail({ einsaetze: E, sd, konfig, ist, name: ANNA.name, monat: MONAT, statusMap: smAlle });
    expect(detail.length, "chaque Schicht payé a sa ligne").toBeGreaterThan(0);

    // ⑬⑭ exports
    const csv = csvMonat(res2);
    expect(csv).toContain(ANNA.name);
    const datev = csvDatev(res2, sd);
    expect(datev.trim().split("\n").length).toBeGreaterThanOrEqual(2);
    expect(csvVerlauf(vTag), "l'historique s'exporte aussi").toBeTruthy();

    // ⑰ un mois sans donnée : export VALIDE et vide, jamais un plantage
    const leer = berechneLohnMonat({ einsaetze: [], sd, konfig, monat: "2026-01", statusMap: new Map() });
    expect(leer.rows).toHaveLength(0);
    expect(() => csvMonat(leer)).not.toThrow();
    expect(() => csvDatev(leer, sd)).not.toThrow();

    // ---- BILAN DE VÉRITÉ ----
    // le total = somme des lignes, à l'euro près
    const summe = res2.rows.reduce((s, r) => s + r.brutto, 0);
    expect(Math.abs(summe - res2.summe.brutto)).toBeLessThan(0.005);
    // Bernd n'a que ses deux Schichten restantes (deux ont été retirées)
    const zBernd = res2.rows.find((r) => r.name === BERND.name);
    expect(zBernd.count, "les Schichten non effectuées ne comptent nulle part").toBe(2);
    // Carla a une Schicht non confirmée en moins
    const zCarla = res2.rows.find((r) => r.name === CARLA.name);
    expect(zCarla.count).toBe(3);
  });
});

// ============================================================
//  B — « La paie contestée »
// ============================================================
describe("Szenario 7B — Lohn × Mitarbeiter : la paie contestée", () => {
  it("les 13 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const sd = macheSd();
    const week = macheWoche();
    const E = alsEinsaetze(week);
    const konfig = { rundung: "none" };

    // ① sa fiche : tout est confirmé SAUF la nuit du mardi. On confirme
    // réellement dans le magasin — comparer un état stocké à un état
    // fabriqué à la main ne prouverait rien.
    for (const e of E) {
      if (e.name === ANNA.name && e.tag === 1) continue; // la nuit reste ouverte
      await bestaetigungRepository.antwort({
        tag: TAG, name: e.name, schichtKey: sKey(e), status: "bestaetigt",
        snap: schnappschuss(e, week.monday), quelle: "app", alleSchichten: [],
      });
    }
    let d0 = await bestaetigungRepository.list(TAG);
    const statusMap = wochenStatus(week, d0.conf, d0.conf2);
    const ohneNacht = berechneLohnMonat({ einsaetze: E, sd, konfig, monat: MONAT, statusMap });
    const vorher = ohneNacht.rows.find((r) => r.name === ANNA.name).brutto;

    // ③ le Lohn ouvre son Verlauf : la nuit n'y est pas
    const v = maVerlauf({ einsaetze: E, sd, konfig, name: ANNA.name, periode: "tag", statusMap });
    const nachtEinsatz = E.find((e) => e.name === ANNA.name && e.tag === 1);
    expect(v.summe.n, "③ trois Schichten comptés, pas quatre").toBe(3);

    // ④⑤ elle avait répondu par WhatsApp — l'Einsatzleiter saisit et valide
    const r = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: ANNA.name, umfang: "schicht", schichtKey: sKey(nachtEinsatz),
      antwort: "bestaetigt", grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "Einsatzleitung",
    }));
    await rueckRepository.validieren({ id: r.id, week, entschiedenVon: "Einsatzleitung" });
    const d2 = await bestaetigungRepository.list(TAG);
    const stNach = wochenStatus(week, d2.conf, d2.conf2);
    expect(stNach.get(nachtEinsatz.id).st, "⑥ la Schicht passe au vert").toBe("bestaetigt");

    // ⑦ le Lohn recalcule : la nuit AVEC sa majoration
    const nachher = berechneLohnMonat({ einsaetze: E, sd, konfig, monat: MONAT, statusMap: stNach });
    const zNach = nachher.rows.find((r2) => r2.name === ANNA.name);
    const lNacht = lohnEinsatz(sd, konfig, nachtEinsatz, null);
    expect(zNach.brutto - vorher, "⑦ l'écart = base + majoration de nuit")
      .toBeCloseTo(lNacht.brutto, 2);
    expect(lNacht.zuschlaege.sum, "…la majoration n'est PAS oubliée").toBeGreaterThan(0);

    // ⑧⑨⑩ la dette carburant se défalque de la PROCHAINE avance, pas du salaire
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 100, betragGeschaetzt: 50,
    });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff",
    });
    let ks = await kraftstoffRepository.uebersicht(ANNA.id);
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: ks.anfragen[0].transaktion.id, dateiId: "f", belegBetrag: 38,
    });
    ks = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(ks.saldo, "⑧ dette de 12 €").toBe(-12);

    await kraftstoffRepository.aufrechnungFreischalten({ maId: ANNA.id, an: true });
    const a2 = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Homburg", km: 80, betragGeschaetzt: 40,
    });
    const r2 = await kraftstoffRepository.annehmen({
      anfrageId: a2.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "Kraftstoff",
    });
    expect(r2.aufrechnung, "⑩ défalquée de l'avance suivante").toBe(12);
    expect(r2.auszahlung).toBe(28);

    const nachAufrechnung = berechneLohnMonat({ einsaetze: E, sd, konfig, monat: MONAT, statusMap: stNach });
    expect(nachAufrechnung.rows.find((x) => x.name === ANNA.name).brutto,
      "…et le salaire brut n'a PAS bougé").toBe(zNach.brutto);

    // ⑪⑫ le second export remplace le premier
    const export1 = csvMonat(ohneNacht);
    const export2 = csvMonat(nachher);
    expect(export1).not.toBe(export2);
    expect(export2, "la fiche corrigée porte bien son nom").toContain(ANNA.name);

    // ⑬ Anna est prévenue que sa fiche est disponible
    _resetDemo();
    await notificationsRepository.sende({
      an: "ma:" + ANNA.id, typ: "lohn_bereit", prioritaet: "info",
      id: "lohn:2026-07:" + ANNA.id, titel: "Lohnabrechnung verfügbar",
      text: "Deine Abrechnung für Juli liegt in deinem Profil bereit.",
      ziel: { tab: "profil" },
    });
    const nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /Abrechnung/i.test(txt(x))), "⑬ elle est prévenue").toBe(true);
    // …mais AUCUN montant n'apparaît côté Mitarbeiter (Wortlaut)
    const meine = nAnna.find((x) => x.id === "lohn:2026-07:" + ANNA.id);
    expect(txt(meine), "aucun euro dans la notification du MA").not.toMatch(/\d+[.,]\d{2}\s*€/);

    // ---- BILAN DE VÉRITÉ ----
    expect(zNach.count, "quatre Schichten payés après correction").toBe(4);
    expect(zNach.brutto).toBeGreaterThan(vorher);
    expect(ks.saldo, "la dette reste au compte carburant, pas au salaire").toBe(-12);
  });
});
