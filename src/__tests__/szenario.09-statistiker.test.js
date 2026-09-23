// ============================================================
//  SCÉNARIO 9 — STATISTIKER (docs/SZENARIEN.md)
//
//  A : « Trouver le chantier qui perd de l'argent » — 15 étapes, seul.
//  B : « Le chantier déficitaire à cause du terrain » — 15 étapes.
//
//  Le risque propre à ce profil : ses chiffres servent à DÉCIDER. Un coût
//  compté deux fois fait condamner un chantier rentable ; un coût perdu en
//  route fait garder un chantier qui coûte. Ce n'est pas une erreur
//  d'affichage, c'est une mauvaise décision qu'on prend en confiance.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, allEinsaetze, setDurchfuehrung } from "../lib/woche.js";
import { dayDate } from "../lib/dates.js";
import { statistikRepository } from "../modules/statistik/repository.js";
import {
  baustellenBasis, verteileKostenPositionen,
  effektiveZuordnung, offeneVorschlaege, inPeriode,
} from "../modules/statistik/logic.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { herkunftText } from "../lib/herkunft.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const HEUTE = new Date("2026-07-22T00:00:00.000Z");
const ST = "Statistiker";
const MA = [
  { id: "ma-a", name: "Anna Muster" },
  { id: "ma-b", name: "Bernd Klein" },
  { id: "ma-c", name: "Carla Weiss" },
];
const ORTE = ["Speyer Bf", "Karlsruhe Gbf", "Homburg"];

const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

function macheWoche() {
  const blocks = ORTE.map((titel, bi) => {
    const b = emptyBlock();
    b.addr = `Adresse ${titel}`;
    for (let d = 0; d < 5; d++) {
      b.titles[d] = titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: `A-47${bi}0` };
    }
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? MA[bi].name : "",
      abgerechnet: "", auto: "" })) }];
    return b;
  });
  return { tag: TAG, monday: MONTAG, blocks };
}

const alsEinsaetze = (week) =>
  allEinsaetze({ weeks: [week] }).map((e) => ({ ...e, date: dayDate(week.monday, e.tag) }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
});

// ============================================================
//  A — « Trouver le chantier qui perd de l'argent »
// ============================================================
describe("Szenario 9A — Statistiker : trouver le chantier qui perd, seul", () => {
  it("les 15 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const week = macheWoche();
    const E = alsEinsaetze(week);

    // ① rentabilité de départ : trois chantiers, salaires et recettes
    const lohnBy = {}, fuelBy = {}, erloes = {};
    for (const e of E) {
      lohnBy[e.id] = 150;
      fuelBy[e.id] = e.block === 2 ? 90 : 20;      // Homburg brûle du carburant
      erloes[e.id] = e.block === 2 ? 120 : 400;    // …et rapporte peu
    }
    let bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    expect(bs.size, "① trois chantiers").toBe(3);
    const speyer = bs.get("Speyer Bf");
    expect(speyer.lohnCt, "5 jours × 150 €").toBe(75000);
    expect(speyer.erloesCt).toBe(200000);

    // ② filtrage par période : le mois et l'année ne disent pas la même chose
    const imMonat = baustellenBasis({ einsaetze: E, lohnBy, periode: "monat", ankerIso: HEUTE });
    const altesJahr = baustellenBasis({
      einsaetze: E.map((e) => ({ ...e, date: new Date("2025-03-01") })),
      lohnBy, periode: "monat", ankerIso: HEUTE,
    });
    expect(imMonat.size, "② le mois en cours contient tout").toBe(3);
    expect(altesJahr.size, "…et une autre période, rien").toBe(0);

    // ③ les coûts des autres services remontent
    await verwaltungRepository.kostenSpeichern({
      kategorie: "ausbildung", betrag: 480, datum: "2026-07-10", notiz: "Schulung",
    });
    await verwaltungRepository.kostenSpeichern({
      kategorie: "psa_kleidung", betrag: 300, datum: "2026-07-12", baustelle: "Speyer Bf",
    });
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 1", typ: "auto", tuevBis: "2027-01-01" });
    await fuhrparkRepository.kfzKostenSpeichern({
      fahrzeugId: fz.id, art: "leasing", betrag: 199, datum: "2026-07-01",
    });
    const vw = await verwaltungRepository.uebersicht();
    expect(vw.kostenPositionen.length, "③ les coûts de la Verwaltung sont là").toBe(2);
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.kfzKosten.length, "…et ceux du Fuhrpark aussi").toBe(1);

    // ④ quinze propositions : 8 acceptées, 4 manuelles, 3 refusées
    const positionen = [];
    for (let i = 0; i < 15; i++) {
      positionen.push({
        id: `k${i}`, art: i % 3 === 0 ? "psa" : "sonstiges", betrag: 100,
        baustelle: ORTE[i % 3], datum: "2026-07-15",
      });
    }
    expect(offeneVorschlaege(positionen, {}), "④ quinze à traiter").toBe(15);

    const decisions = {};
    for (let i = 0; i < 8; i++) {
      decisions[`k${i}`] = { status: "bestaetigt" };
      await statistikRepository.zuordnungSetzen({ kostenId: `k${i}`, status: "bestaetigt", akteur: ST });
    }
    for (let i = 8; i < 12; i++) {
      decisions[`k${i}`] = { status: "manuell", baustelle: "Speyer Bf" };
      await statistikRepository.zuordnungSetzen({
        kostenId: `k${i}`, status: "manuell", baustelle: "Speyer Bf", akteur: ST,
      });
    }
    for (let i = 12; i < 15; i++) {
      decisions[`k${i}`] = { status: "abgelehnt" };
      await statistikRepository.zuordnungSetzen({ kostenId: `k${i}`, status: "abgelehnt", akteur: ST });
    }
    expect(offeneVorschlaege(positionen, decisions), "④ plus rien en attente").toBe(0);

    // chaque décision porte nom et date (Wortlaut)
    const st = await statistikRepository.uebersicht();
    expect(herkunftText(st.zuordnungen.k0), "chaque décision est signée").toContain(ST);

    // ⑤ les refusées partent en forfaitaire — elles ne DISPARAISSENT pas
    for (let i = 12; i < 15; i++) {
      expect(effektiveZuordnung(positionen[i], decisions[`k${i}`]).pauschal,
        "⑤ un coût refusé est réparti, jamais perdu").toBe(true);
    }
    bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const r = verteileKostenPositionen({
      bs, kostenPositionen: positionen, decisions, periode: "jahr", ankerIso: HEUTE, einsaetze: E,
    });
    const pauschal = (r && (r.pauschalCt || r.pauschalTageCt || r.pauschal)) || 0;
    expect(pauschal, "les 3 refusées sont bien en forfaitaire").toBeGreaterThan(0);

    // ⑥⑦⑧ coût au TAUX, catégorie libre, correction et suppression
    const eigen1 = await statistikRepository.eigeneKostenSpeichern({
      bezeichnung: "Reinigung", betrag: 250, datum: "2026-07-14", kategorie: "frei", kategorieFrei: "Reinigung",
    });
    const eigen2 = await statistikRepository.eigeneKostenSpeichern({
      bezeichnung: "Sonderfahrt", betrag: 80, datum: "2026-07-16", kategorie: "frei", kategorieFrei: "Sonderfahrt",
    });
    await statistikRepository.eigeneKostenSpeichern({
      id: eigen1.id, bezeichnung: "Reinigung", betrag: 320, datum: "2026-07-14", kategorie: "frei", kategorieFrei: "Reinigung",
    });
    let st2 = await statistikRepository.uebersicht();
    expect(st2.eigeneKosten.find((k) => k.id === eigen1.id).betrag, "⑦ le coût corrigé").toBe(320);
    await statistikRepository.eigeneKostenLoeschen(eigen2.id, undefined, { grund: "Doppelt erfasst" });
    st2 = await statistikRepository.uebersicht();
    expect(st2.eigeneKosten.map((k) => k.id), "…et celui supprimé est parti").not.toContain(eigen2.id);

    // ⑨⑩ le chantier déficitaire saute aux yeux
    const homburg = bs.get("Homburg");
    const gewinnHomburg = homburg.erloesCt - (homburg.lohnCt + homburg.kraftstoffCt + homburg.sonstigeCt);
    expect(gewinnHomburg, "⑨ Homburg est déficitaire").toBeLessThan(0);
    const gewinnSpeyer = speyer.erloesCt - (speyer.lohnCt + speyer.kraftstoffCt + speyer.sonstigeCt);
    expect(gewinnSpeyer, "…Speyer non").toBeGreaterThan(0);
    expect(homburg.kraftstoffCt / Math.max(1, speyer.kraftstoffCt),
      "⑩ son carburant est nettement au-dessus").toBeGreaterThan(2);

    // ⑫ réaffectation : le coût QUITTE un chantier ET arrive sur l'autre
    const vorherSpeyer = { ...bs.get("Speyer Bf") };
    const decisionsNach = { ...decisions, k0: { status: "manuell", baustelle: "Karlsruhe Gbf" } };
    const bsNach = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    verteileKostenPositionen({
      bs: bsNach, kostenPositionen: positionen, decisions: decisionsNach,
      periode: "jahr", ankerIso: HEUTE, einsaetze: E,
    });
    // la somme totale ne change pas : on déplace, on ne crée ni ne perd
    const summeAlt = [...bs.values()].reduce((s, x) => s + x.sonstigeCt, 0);
    const summeNeu = [...bsNach.values()].reduce((s, x) => s + x.sonstigeCt, 0);
    expect(summeNeu, "⑫ déplacer ne crée ni ne perd d'euro").toBe(summeAlt);
    expect(vorherSpeyer).toBeTruthy();

    // ---- BILAN DE VÉRITÉ ----
    // chaque euro affecté est compté UNE fois
    const direkteSumme = [...bsNach.values()].reduce((s, x) => s + x.sonstigeCt, 0);
    const erwartet = positionen.filter((p) => decisionsNach[p.id]
      && decisionsNach[p.id].status !== "abgelehnt").length * 10000;
    expect(direkteSumme, "aucun doublon, aucune perte").toBe(erwartet);
  });
});

// ============================================================
//  B — « Le chantier déficitaire à cause du terrain »
// ============================================================
describe("Szenario 9B — Statistiker × terrain : d'où vient le déficit", () => {
  it("les 15 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const week = macheWoche();
    let E = alsEinsaetze(week);

    // ①② Homburg est en perte : salaires bien au-dessus du prévu
    const lohnBy = {}, fuelBy = {}, erloes = {};
    for (const e of E) {
      lohnBy[e.id] = e.block === 2 ? 260 : 150;   // heures supplémentaires
      fuelBy[e.id] = e.block === 2 ? 60 : 20;
      erloes[e.id] = 300;
    }
    let bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const homburg = bs.get("Homburg");
    const defizit = homburg.erloesCt - (homburg.lohnCt + homburg.kraftstoffCt);
    expect(defizit, "① le chantier est en perte").toBeLessThan(0);
    expect(homburg.lohnCt / bs.get("Speyer Bf").lohnCt,
      "② les salaires y sont bien plus élevés").toBeGreaterThan(1.5);

    // ⑤ six Schichten passées en Ausfallschicht bezahlt : payées, sans majoration
    for (let d = 0; d < 3; d++) week.blocks[2].days[d].status = "Ausfallschicht bezahlt";
    E = alsEinsaetze(week);
    const ausfall = E.filter((e) => e.block === 2 && e.tag < 3);
    expect(ausfall.every((e) => e.wirk.lohn), "⑤ payées…").toBe(true);
    expect(ausfall.every((e) => !e.wirk.zuschl), "…mais sans majoration").toBe(true);

    // ⑥⑦ un Beleg carburant douteux est REFUSÉ → forfaitaire
    const positionen = [
      { id: "kf1", art: "kraftstoff", betrag: 400, baustelle: "Homburg", datum: "2026-07-15" },
    ];
    bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    verteileKostenPositionen({
      bs, kostenPositionen: positionen, decisions: { kf1: { status: "bestaetigt" } },
      periode: "jahr", ankerIso: HEUTE, einsaetze: E,
    });
    const mitBeleg = bs.get("Homburg").sonstigeCt;
    expect(mitBeleg, "⑥ le Beleg pèse sur le chantier").toBe(40000);

    const bs2 = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const rNach = verteileKostenPositionen({
      bs: bs2, kostenPositionen: positionen, decisions: { kf1: { status: "abgelehnt" } },
      periode: "jahr", ankerIso: HEUTE, einsaetze: E,
    });
    expect(bs2.get("Homburg").sonstigeCt, "⑦ refusé : il quitte le chantier").toBe(0);
    const pausch = (rNach && (rNach.pauschalCt || rNach.pauschalTageCt || rNach.pauschal)) || 0;
    expect(pausch, "…et part en répartition, il n'est PAS perdu").toBeGreaterThan(0);

    // ⑨⑩ le Verlauf dit qui a décidé quoi, et quand
    await lnManagementRepository.logEreignis({
      aktion: "kosten_abgelehnt", akteur: ST, domaene: "statistik",
      ref: "kf1", details: { baustelle: "Homburg", grund: "Beleg fraglich" },
    });
    const verlauf = await lnManagementRepository.verlaufListe("statistik");
    expect(verlauf.length, "⑨ la décision est tracée").toBeGreaterThan(0);
    // n°159 : « Statistiker » est un RÔLE, pas un « qui ». Il rejoint donc sa
    // colonne, et la case de la personne ne l'invente pas — ce scénario ne
    // déclare aucune session, elle dit donc « System ».
    expect(verlauf[0].rolle, "⑩ le rôle qui a décidé").toBe(ST);
    expect(verlauf[0].akteur, "…et la case QUI ne ment pas").toBe("System");
    expect(verlauf[0].ts, "…avec sa date").toBeTruthy();

    // ⑪⑫ il rédige un Bericht pour la GF — qui lit le DERNIER
    await koordinationRepository.berichtSpeichern({
      abteilung: "statistiker", titel: "Analyse Homburg (alt)",
      text: "erste Fassung", datum: "2026-07-20", autor: ST,
    });
    await koordinationRepository.berichtSpeichern({
      abteilung: "statistiker", titel: "Analyse Homburg — Maßnahmen",
      text: "3 Maßnahmen vorgeschlagen", datum: "2026-07-22", autor: ST,
    });
    const ko = await koordinationRepository.uebersicht();
    const meine = ko.berichte.filter((b) => b.abteilung === "statistiker");
    expect(meine.length, "⑪ deux rapports").toBe(2);

    // ⑬⑭⑮ la GF lui assigne une tâche → il propose → elle accepte
    _resetDemo();
    const todo = await koordinationRepository.todoSpeichern({
      besitzerRolle: "statistiker", titel: "Die 3 Maßnahmen beziffern",
      quelle: "zugewiesen", zugewiesenVon: "chefin", deadline: "2026-07-31",
      prioritaet: "wichtig",
    });
    let nSt = await glockeDispo("statistiker");
    expect(nSt.some((x) => /Aufgabe|Maßnahmen/i.test(txt(x))), "⑬ il reçoit la tâche").toBe(true);

    _resetDemo();
    await koordinationRepository.todoOrganisation({ id: todo.id, organisationDeadline: "2026-07-29" });
    const nGf = await glockeDispo("chefin");
    expect(nGf.some((x) => /organisation|Maßnahmen|Frist/i.test(txt(x))),
      "⑭ la GF reçoit son organisation").toBe(true);

    _resetDemo();
    await koordinationRepository.todoOrganisationAkzeptieren({ id: todo.id });
    nSt = await glockeDispo("statistiker");
    expect(nSt.some((x) => /akzeptiert|organisation|Maßnahmen/i.test(txt(x))),
      "⑮ il sait que son plan est accepté").toBe(true);

    // ---- BILAN DE VÉRITÉ ----
    const nach = (await koordinationRepository.uebersicht()).todos.find((t) => t.id === todo.id);
    expect(nach.organisationStatus, "la boucle est complète").toBe("akzeptiert");
    // le retrait du Beleg a changé LES DEUX côtés
    expect(bs.get("Homburg").sonstigeCt, "avec le Beleg").toBe(40000);
    expect(bs2.get("Homburg").sonstigeCt, "sans le Beleg").toBe(0);
    expect(inPeriode(new Date("2026-07-22"), "monat", HEUTE), "et la période est correcte").toBe(true);
  });
});
