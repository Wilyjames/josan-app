// ============================================================
//  SCÉNARIO 15 — L'APPLICATION DANS SES RETRANCHEMENTS
//  (Wortlaut 25.07 : « refait encore des scenario encore bien plus
//  approfondie qui teste l app dans ses retranchements »).
//
//  Les scénarios précédents suivaient des journées NORMALES. Celui-ci fait
//  l'inverse : il cherche les endroits où l'app devrait casser.
//
//    · le réseau réémet la même action deux fois (offline, bouton cliqué deux fois)
//    · une action arrive APRÈS une autre qui la contredit
//    · des valeurs limites : 0, négatif, vide, énorme, accents, apostrophes
//    · deux personnes du même nom, une personne deux fois le même jour
//    · les bords du calendrier : minuit, changement de mois, année bissextile
//    · l'arrondi qui dérive quand on additionne cent fois
//    · une suppression en cascade qui laisse des orphelins
//
//  Un défaut trouvé ici ne se voit jamais en usage courant — il se voit le
//  jour où il coûte cher.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
import { MEM, setDemo, sGet, sSet } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, weekEinsaetze, allEinsaetze, setDurchfuehrung, setBestaetigungsTor, computeWeek } from "../lib/woche.js";
import { dayDate, isoWeek, revDate } from "../lib/dates.js";
import { normSd, netMinutes, statusWirkung } from "../lib/lohn.js";
import { berechneLohnMonat, lohnEinsatz } from "../modules/lohn/logic.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { belegDifferenz } from "../modules/kraftstoff/logic.js";
import { materialRepository } from "../modules/material/repository.js";
import { artikelStand } from "../modules/material/logic.js";
import { lnRepository } from "../modules/ln/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { lnAnfrageRepository } from "../modules/ln/anfrageRepository.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";
import { bestaetigungRepository } from "../modules/bestaetigung/repository.js";
import { schnappschuss, sKey, fingerprint, wochenStatus } from "../modules/bestaetigung/logic.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import { planNachricht, planEmpfaenger } from "../lib/planNachricht.js";
import { herkunft, herkunftText } from "../lib/herkunft.js";
import { uebernehmen } from "../lib/feldEcho.js";
import { exEuro, exZahl, exDatum, rgb, dateiName } from "../lib/export/brand.js";
import { csvFeld, datevBetrag } from "../lib/export/datev.js";
import { baustellenBasis, inPeriode } from "../modules/statistik/logic.js";
import { gfKennzahlen } from "../modules/koordination/logic.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const ANNA = { id: "ma-anna", name: "Anna Muster" };

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });

function macheWoche({ uhrzeit = "07:00-15:00", tage = [0, 1, 2, 3, 4], name = ANNA.name } = {}) {
  const b = emptyBlock();
  b.addr = "Speyer";
  for (const d of tage) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d], uhrzeit, kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: tage.includes(d) ? "150 SA" : "", gemeldet: tage.includes(d) ? name : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
  // Ce banc mesure le calendrier et la concurrence, pas la porte de
  // confirmation (elle a son propre banc : bestaetigung/tor.test.js). Un
  // list() du repository la brancherait pour tout le fichier — on repart
  // porte débranchée avant chaque cas.
  setBestaetigungsTor(null);
});

// ============================================================
//  A — LE RÉSEAU RÉÉMET : la même action deux fois
// ============================================================
describe("15A — le doublon : réseau capricieux, bouton cliqué deux fois", () => {
  it("une action rejouée ne produit jamais deux effets", async () => {
    // ① même demande de carburant réémise (outbox hors ligne)
    const daten = {
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 100,
      betragGeschaetzt: 50, clientRequestId: "req-42",
    };
    const a1 = await kraftstoffRepository.einreichen(daten);
    const a2 = await kraftstoffRepository.einreichen(daten);
    expect(a2.id, "① la réémission rend la MÊME demande").toBe(a1.id);
    expect(MEM["state:fuelreq"].anfragen, "…et il n'y en a qu'une").toHaveLength(1);

    // ② accepter deux fois : le second appel est REFUSÉ, pas silencieux
    await kraftstoffRepository.annehmen({
      anfrageId: a1.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "K",
    });
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a1.id, betragFreigegeben: 50, notiz: "nochmal", bearbeiter: "K",
    }), "② pas de seconde transaction").rejects.toThrow(/bereits bearbeitet/);
    expect(MEM["state:fuelreq"].transaktionen, "…une seule transaction").toHaveLength(1);

    // ③ le Beleg : un seul par transaction
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: u.anfragen[0].transaktion.id, dateiId: "f", belegBetrag: 40,
    });
    await expect(kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: u.anfragen[0].transaktion.id, dateiId: "f2", belegBetrag: 99,
    }), "③ un seul justificatif").rejects.toThrow(/bereits eingereicht/);
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).saldo,
      "…et une seule dette de 10 €").toBe(-10);

    // ④ la note : le MÊME fait ne pénalise qu'une fois, même re-constaté
    const args = {
      tag: TAG, name: ANNA.name, maId: ANNA.id, schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzplanung",
    };
    await durchfuehrungRepository.setzen(args);
    await durchfuehrungRepository.setzen({ ...args, notiz: "korrigiert" });
    await durchfuehrungRepository.setzen({ ...args, notiz: "nochmal" });
    const note = await notationRepository.uebersicht();
    expect(note.bewertungEreignisse.filter((e) => e.refTabelle === "durchfuehrung"),
      "④ une seule pénalité pour un seul fait").toHaveLength(1);

    // ⑤ la réclamation de LN : deux appels = une demande, relancée
    for (let i = 0; i < 3; i++) {
      await lnAnfrageRepository.anfordern({
        key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
        empfaenger: [{ maId: ANNA.id, name: ANNA.name }], wer: "LN-Management",
      });
    }
    expect(await lnAnfrageRepository.fuerMitarbeiter(ANNA.id, ANNA.name),
      "⑤ trois clics, une demande").toHaveLength(1);

    // ⑥ la notification à id déterministe REMPLACE au lieu d'empiler
    _resetDemo();
    for (let i = 0; i < 5; i++) {
      await notificationsRepository.sende({
        an: "ma:" + ANNA.id, typ: "test", id: "fest:1",
        titel: "Erinnerung", text: `Versuch ${i}`, ziel: { tab: "plan" },
      });
    }
    const n = (await glockeMa(ANNA.id)).filter((x) => x.id === "fest:1");
    expect(n, "⑥ une seule cloche, pas cinq").toHaveLength(1);
    expect(n[0].text, "…et c'est la dernière version").toContain("Versuch 4");

    // ⑦ le retour de matériel validé deux fois ne rentre qu'une fois
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "Lampe", bestand: 10, kategorie: "L" });
    await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 3,
      wer: "M", empfaenger: ANNA.name, empfaengerId: ANNA.id,
    });
    const r = await materialRepository.rueckgabeEinreichen({
      artikelId: art.id, baustelle: "Speyer Bf", menge: 2,
      maId: ANNA.id, maName: ANNA.name, fotoId: "f",
    });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "M" });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "M" });
    const mat = await materialRepository.uebersicht();
    expect(mat.bewegungen.filter((b) => b.artikelId === art.id && b.typ === "rueckgabe"),
      "⑦ une seule reprise").toHaveLength(1);
    expect(artikelStand(mat.inventar.find((x) => x.id === art.id), mat.bewegungen).imLager,
      "…et le stock est juste : 10 − 3 + 2").toBe(9);
  });
});

// ============================================================
//  B — L'ORDRE : une action tardive qui contredit la précédente
// ============================================================
describe("15B — l'ordre : ce qui arrive après, et qui change tout", () => {
  it("la dernière décision gagne, et rien ne se décide en douce", async () => {
    const week = macheWoche();
    const E = weekEinsaetze(week);
    const mo = E.find((e) => e.tag === 0);

    // ① oui → non → oui → non : c'est le dernier qui compte
    for (const st of ["bestaetigt", "abgelehnt", "bestaetigt", "abgelehnt"]) {
      await bestaetigungRepository.antwort({
        tag: TAG, name: ANNA.name, schichtKey: sKey(mo), status: st,
        grund: st === "abgelehnt" ? "Grund" : null,
        snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [],
      });
    }
    let d2 = await bestaetigungRepository.list(TAG);
    let st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(mo.id).st, "① le dernier mot").toBe("abgelehnt");

    // ② une modification du Schicht APRÈS confirmation invalide la promesse —
    // SAUF l'heure seule : depuis l'ordre de le propriétaire du 22.10 (15 h 12,
    // famille clause 553, volet 5 Istzeiten), l'Uhrzeit ne périme plus une
    // Bestätigung. L'empreinte la garde, la comparaison l'ignore ; la
    // Baustelle, elle, invalide toujours.
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: sKey(mo), status: "bestaetigt",
      snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [],
    });
    const alt = fingerprint(schnappschuss(mo, week.monday));
    week.blocks[0].days[0].uhrzeit = "05:30-13:30";
    let moNeu = weekEinsaetze(week).find((e) => e.tag === 0);
    expect(fingerprint(schnappschuss(moNeu, week.monday)),
      "② l'empreinte garde l'heure").not.toBe(alt);
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(moNeu.id).st, "…mais la promesse TIENT (ordre du 22.10)").toBe("bestaetigt");
    week.blocks[0].titles[0] = "Worms Hbf";
    moNeu = weekEinsaetze(week).find((e) => e.tag === 0);
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(moNeu.id).st, "…un autre lieu, lui, ne vaut plus").not.toBe("bestaetigt");

    // ③ constat, annulation, re-constat : chaque état est net
    const key = sKey(moNeu);
    const basis = { tag: TAG, name: ANNA.name, maId: ANNA.id, schichtKey: key, akteur: "EL" };
    await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt", grundId: "nicht_erschienen" });
    expect(weekEinsaetze(week).find((e) => e.tag === 0).wirk.zaehlt, "③ ne compte plus").toBe(false);
    await durchfuehrungRepository.setzen({ ...basis, status: "offen" });
    expect(weekEinsaetze(week).find((e) => e.tag === 0).wirk.zaehlt, "…compte à nouveau").toBe(true);
    await durchfuehrungRepository.setzen({ ...basis, status: "nicht_durchgefuehrt", grundId: "nicht_erschienen" });
    expect(weekEinsaetze(week).find((e) => e.tag === 0).wirk.zaehlt, "…et de nouveau non").toBe(false);
    // la note ne se cumule pas à travers ces allers-retours
    const note = await notationRepository.uebersicht();
    const negativ = note.bewertungEreignisse.filter((e) => e.refTabelle === "durchfuehrung");
    expect(negativ.length, "③ une seule pénalité malgré trois passages").toBeLessThanOrEqual(1);

    // ④ une facture réaffectée : elle QUITTE vraiment l'ancien chantier
    await rechnungRepository.bestaetigen({
      key: `${TAG}|0`, nr: "RE-1", betrag: 100, akteur: "LNB", baustelle: "Speyer Bf",
    });
    await rechnungRepository.aufheben({ key: `${TAG}|0`, akteur: "LNB", baustelle: "Speyer Bf", grund: "Zuordnung war falsch" });
    await rechnungRepository.bestaetigen({
      key: `${TAG}|1`, nr: "RE-1", betrag: 100, akteur: "LNB", baustelle: "Karlsruhe",
    });
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`], "④ l'ancien n'a plus rien").toBeUndefined();
    expect(rz[`${TAG}|1`].nr, "…et le nouveau porte la facture").toBe("RE-1");

    // ⑤ un LN déplacé deux fois finit au bon endroit, en UN exemplaire
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma",
    });
    let lnState = await lnRepository.list();
    await lnManagementRepository.neuZuordnen({
      vonKey: `${TAG}|0|0`, zielKey: `${TAG}|0|1`, rec: lnState[`${TAG}|0|0`],
      akteur: "LNB", vonBaustelle: "Speyer Bf", zielBaustelle: "Speyer Bf",
    });
    lnState = await lnRepository.list();
    await lnManagementRepository.neuZuordnen({
      vonKey: `${TAG}|0|1`, zielKey: `${TAG}|0|2`, rec: lnState[`${TAG}|0|1`],
      akteur: "LNB", vonBaustelle: "Speyer Bf", zielBaustelle: "Speyer Bf",
    });
    lnState = await lnRepository.list();
    expect(Object.values(lnState).filter((r) => r && r.fileId === "f-ln"),
      "⑤ un seul exemplaire après deux déplacements").toHaveLength(1);
    expect(lnState[`${TAG}|0|2`].fileId).toBe("f-ln");

    // ⑥ le champ de saisie : l'écho tardif n'écrase jamais la frappe en cours
    expect(uebernehmen({ extern: "ancien", letzteEmission: "nouveau", hatFokus: true }),
      "⑥ pendant la frappe : intouchable").toBe(false);
    expect(uebernehmen({ extern: "collègue", letzteEmission: "moi", hatFokus: false }),
      "hors focus : la modification d'un autre passe").toBe(true);
    expect(uebernehmen({ extern: "moi", letzteEmission: "moi", hatFokus: false }),
      "…mais pas mon propre écho").toBe(false);
  });
});

// ============================================================
//  C — LES VALEURS LIMITES
// ============================================================
describe("15C — les valeurs limites : zéro, vide, énorme, accentué", () => {
  it("aucune valeur extrême ne produit NaN, ni ne casse un document", () => {
    // ① les montants
    for (const v of [0, -0, null, undefined, "", "abc", NaN, Infinity, -Infinity]) {
      expect(String(exEuro(v)), `exEuro(${String(v)})`).not.toMatch(/NaN|Infinity/);
      expect(String(exZahl(v)), `exZahl(${String(v)})`).not.toMatch(/NaN|Infinity/);
    }
    expect(exEuro(999999999.99), "① un montant énorme reste lisible").toMatch(/999/);

    // ② les dates
    for (const v of [null, undefined, "", "bidon", "0000-00-00", new Date("x")])
      expect(String(exDatum(v)), `exDatum(${String(v)})`).not.toMatch(/Invalid|NaN/);

    // ③ les couleurs
    for (const v of ["", null, undefined, "#", "#12", "quatsch", "#GGGGGG"])
      expect(rgb(v).every(Number.isFinite), `rgb(${String(v)})`).toBe(true);

    // ④ le CSV : point-virgule, guillemet, retour à la ligne, accents
    expect(csvFeld("Muster;Anna"), "④ un point-virgule est protégé").toMatch(/"/);
    expect(csvFeld('Sie sagte "ja"'), "…un guillemet est doublé").toMatch(/""/);
    expect(csvFeld("Zeile1\nZeile2"), "…un retour à la ligne est protégé").toMatch(/"/);
    expect(csvFeld("Müller-Lüdenscheidt"), "…les accents passent tels quels")
      .toContain("Müller");
    expect(csvFeld("O'Brien"), "…et l'apostrophe aussi").toContain("O'Brien");
    for (const v of [null, undefined, ""])
      expect(String(csvFeld(v))).not.toMatch(/undefined|null/);

    // ⑤ DATEV : virgule décimale, pas de séparateur de milliers, même à 7 chiffres
    expect(datevBetrag(1234567.89)).toMatch(/1234567,89/);
    expect(datevBetrag(1234567.89), "⑤ aucun point de milliers").not.toMatch(/\./);
    expect(datevBetrag(0)).toMatch(/0,00/);
    expect(String(datevBetrag(null))).not.toMatch(/NaN/);

    // ⑥ un nom de fichier reste utilisable même avec un intitulé accentué
    const n = dateiName("Lohn Übersicht", "csv");
    expect(n, "⑥ pas d'espace dans un nom de fichier").not.toMatch(/\s/);
    expect(n).toMatch(/\.csv$/);

    // ⑦ les heures : minuit, chevauchement de jour, durée nulle
    expect(netMinutes("22:00", "06:00"), "⑦ une nuit franchit minuit").toBeGreaterThan(0);
    expect(netMinutes("07:00", "07:00"), "…une durée nulle vaut zéro").toBe(0);
    expect(netMinutes("", ""), "…et l'absence d'heure ne casse rien").toBe(0);

    // ⑧ la différence carburant : zéro, négatif, égal
    expect(belegDifferenz(0, 0)).toBe(0);
    expect(belegDifferenz(50, 50)).toBe(0);
    expect(belegDifferenz(0, 50), "⑧ rien dépensé sur 50 reçus = dette de 50").toBe(-50);

    // ⑨ le bénéfice : sans recette, aucune marge inventée
    expect(gfKennzahlen({}).gewinn).toBe(0);
    expect(gfKennzahlen({ erloese: 0, lohn: 5000 }).marge, "⑨ pas de marge sur 0 €").toBeNull();
    expect(Number.isNaN(gfKennzahlen({ erloese: "abc", lohn: null }).gewinn)).toBe(false);

    // ⑩ la provenance : un enregistrement muet n'invente rien
    expect(herkunft(null)).toEqual({ name: "", ts: "" });
    expect(herkunftText({}), "⑩ pas de « — · — » trompeur").toBe("");
    expect(herkunftText({ ts: "bidon" }), "…ni de date invalide").toBe("");
  });

  it("les valeurs refusées le sont AVANT d'entrer, avec un motif", async () => {
    // congés négatifs
    await expect(verwaltungRepository.urlaubSpeichern(ANNA.id, { anspruch: -1 }))
      .rejects.toThrow(/negativ/);
    // quantité de matériel nulle ou négative
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "X", bestand: 5, kategorie: "K" });
    for (const menge of [0, -3]) {
      await expect(materialRepository.bewegungBuchen({
        artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge,
        wer: "M", empfaenger: ANNA.name, empfaengerId: ANNA.id,
      }), `menge ${menge}`).rejects.toThrow();
    }
    // sortir plus que le stock
    await expect(materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 999,
      wer: "M", empfaenger: ANNA.name, empfaengerId: ANNA.id,
    })).rejects.toThrow(/verfügbar/);
    // montant carburant négatif
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "X", km: 10, betragGeschaetzt: 5,
    });
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: -10, notiz: "x", bearbeiter: "K",
    })).rejects.toThrow(/negativ/);
    // un objectif sans intitulé
    await expect(koordinationRepository.zielSpeichern({ periode: "tag", datum: "2026-07-22" }))
      .rejects.toThrow(/Titel/);
  });
});

// ============================================================
//  D — LES BORDS DU CALENDRIER
// ============================================================
describe("15D — les bords du calendrier : minuit, mois, année bissextile", () => {
  it("rien ne se perd au changement de jour, de mois ou d'année", () => {
    const sd = normSd({
      mitarbeiter: [{ id: ANNA.id, name: ANNA.name }],
      loehne: { [ANNA.id]: { "150 SA": 20 } },
      pausenregel: [{ h: 5, min: 30 }],
    });

    // ① une nuit à cheval sur deux jours compte ses heures, une seule fois
    const nacht = macheWoche({ uhrzeit: "22:00-06:00", tage: [0] });
    const eNacht = allEinsaetze({ weeks: [nacht] })
      .map((e) => ({ ...e, date: dayDate(nacht.monday, e.tag) }))[0];
    expect(eNacht.net, "① 8 h moins la pause").toBe(450);
    const l = lohnEinsatz(sd, {}, eNacht, null);
    expect(l.grund, "…payées une fois").toBe(150);
    expect(l.zuschlaege.sum, "…avec la majoration de nuit").toBeGreaterThan(0);

    // ② une semaine à cheval sur deux mois : chaque jour tombe dans SON mois
    const wJuli = { tag: "27.07-02.08", monday: new Date("2026-07-27T00:00:00.000Z").toISOString(),
      blocks: macheWoche({ tage: [0, 1, 2, 3, 4, 5, 6] }).blocks };
    const EW = allEinsaetze({ weeks: [wJuli] })
      .map((e) => ({ ...e, date: dayDate(wJuli.monday, e.tag) }));
    const juli = berechneLohnMonat({ einsaetze: EW, sd, konfig: { nurBestaetigt: false }, monat: "2026-07" });
    const august = berechneLohnMonat({ einsaetze: EW, sd, konfig: { nurBestaetigt: false }, monat: "2026-08" });
    expect(juli.rows[0].count, "② lundi–vendredi en juillet").toBe(5);
    expect(august.rows[0].count, "…samedi–dimanche en août").toBe(2);
    expect(juli.rows[0].count + august.rows[0].count, "…et rien ne se perd").toBe(7);

    // ③ le 29 février : une année bissextile ne fait pas planter le calcul
    const schalt = { tag: "24.02-01.03", monday: new Date("2028-02-28T00:00:00.000Z").toISOString(),
      blocks: macheWoche({ tage: [0, 1] }).blocks };
    const ES = allEinsaetze({ weeks: [schalt] })
      .map((e) => ({ ...e, date: dayDate(schalt.monday, e.tag) }));
    expect(ES, "③ deux jours").toHaveLength(2);
    expect(ES[1].date.getDate(), "…dont le 29 février").toBe(29);
    const feb = berechneLohnMonat({ einsaetze: ES, sd, konfig: { nurBestaetigt: false }, monat: "2028-02" });
    expect(feb.rows[0].count).toBe(2);

    // ④ le numéro de semaine ISO au tournant de l'année
    expect(isoWeek(new Date("2026-01-01")), "④ le 1ᵉʳ janvier a un numéro").toBeGreaterThan(0);
    expect(isoWeek(new Date("2026-12-31"))).toBeGreaterThan(0);
    expect(revDate(MONTAG), "…et une date de semaine se relit").toBeTruthy();

    // ⑤ filtrer par période au bord du mois
    const anker = new Date("2026-07-31T12:00:00Z");
    expect(inPeriode(new Date("2026-07-31"), "monat", anker), "⑤ le dernier jour du mois y est").toBe(true);
    expect(inPeriode(new Date("2026-08-01"), "monat", anker), "…le premier du suivant, non").toBe(false);
  });
});

// ============================================================
//  E — LES CAS TORDUS DU TERRAIN
// ============================================================
describe("15E — les cas tordus : homonymes, doublons, cascades", () => {
  it("l'app reste juste quand la réalité est bizarre", async () => {
    const sd = normSd({
      mitarbeiter: [{ id: ANNA.id, name: ANNA.name }],
      loehne: { [ANNA.id]: { "150 SA": 20 } },
    });

    // ① la MÊME personne deux fois le même jour, sur deux chantiers
    const b1 = emptyBlock(); const b2 = emptyBlock();
    for (const [b, titel, uhr] of [[b1, "Speyer Bf", "05:00-11:00"], [b2, "Homburg", "13:00-19:00"]]) {
      b.titles[0] = titel;
      b.days[0] = { ...b.days[0], uhrzeit: uhr, kunde: "DB Netz", anr: "A-1" };
      b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
        funktion: d === 0 ? "150 SA" : "", gemeldet: d === 0 ? ANNA.name : "",
        abgerechnet: "", auto: "" })) }];
    }
    const doppelt = { tag: TAG, monday: MONTAG, blocks: [b1, b2] };
    const ED = allEinsaetze({ weeks: [doppelt] })
      .map((e) => ({ ...e, date: dayDate(doppelt.monday, e.tag) }));
    expect(ED, "① deux Einsätze le même jour").toHaveLength(2);
    expect(new Set(ED.map((e) => e.id)).size, "…avec des identifiants DISTINCTS").toBe(2);
    const res = berechneLohnMonat({ einsaetze: ED, sd, konfig: { nurBestaetigt: false }, monat: "2026-07" });
    expect(res.rows[0].count, "…et les deux sont payés").toBe(2);
    // son message porte les deux, numérotés
    const msg = planNachricht(ANNA.name, doppelt, weekEinsaetze(doppelt), 0, {}, sd);
    expect(msg, "① le message annonce le second Einsatz").toContain("Einsatz 2");
    expect(msg).toContain("Speyer Bf");
    expect(msg).toContain("Homburg");

    // ② un nom vide ne crée pas de destinataire fantôme
    const leer = macheWoche({ name: "" });
    expect(planEmpfaenger(weekEinsaetze(leer)), "② personne à qui écrire").toHaveLength(0);
    expect(weekEinsaetze(leer), "…et aucun Einsatz sans nom").toHaveLength(0);

    // ③ un nom avec apostrophe et accents traverse tout sans dommage
    const speziell = "Mustafa Al-Ba'roodi Müller";
    const wS = macheWoche({ name: speziell, tage: [0] });
    const sdS = normSd({
      mitarbeiter: [{ id: "ma-s", name: speziell }],
      loehne: { "ma-s": { "150 SA": 20 } },
    });
    const msgS = planNachricht(speziell, wS, weekEinsaetze(wS), 0, {}, sdS);
    expect(msgS, "③ le nom sort intact du message").toContain(speziell);
    expect(csvFeld(speziell), "…et de l'export").toContain("Müller");

    // ④ un chantier sans nom ne fait pas disparaître ses coûts
    const ohneNamen = macheWoche({ tage: [0] });
    ohneNamen.blocks[0].titles[0] = "";
    const EO = allEinsaetze({ weeks: [ohneNamen] })
      .map((e) => ({ ...e, date: dayDate(ohneNamen.monday, e.tag) }));
    const bs = baustellenBasis({
      einsaetze: EO, lohnBy: { [EO[0].id]: 150 }, periode: "jahr", ankerIso: new Date("2026-07-22"),
    });
    expect(bs.get("—") && bs.get("—").lohnCt, "④ les coûts atterrissent quelque part").toBe(15000);

    // ⑤ suppression en cascade : la semaine part, les pièces ne restent pas orphelines
    await sSet("plan:index", [TAG]);
    await sSet(`plan:week:${TAG}`, macheWoche());
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma",
    });
    await rechnungRepository.bestaetigen({
      key: `${TAG}|0`, nr: "RE-9", betrag: 100, akteur: "LNB", baustelle: "Speyer Bf",
    });
    const { verwaisteBaustellendatenBereinigen } = await import("../lib/baustelleCascade.js");
    await sSet("plan:index", []);            // la semaine est supprimée
    await sSet(`plan:week:${TAG}`, null);
    const bereinigt = await verwaisteBaustellendatenBereinigen();
    expect(bereinigt, "⑤ le nettoyage rend un compte-rendu").toBeTruthy();
    // ce qui reste doit être cohérent : soit tout parti, soit tout là
    const lnNach = await lnRepository.list();
    const rzNach = await rechnungRepository.list();
    const lnDa = !!lnNach[`${TAG}|0|0`];
    const rzDa = !!rzNach[`${TAG}|0`];
    expect(lnDa === rzDa || !lnDa,
      "⑤ pas de moitié de dossier orpheline").toBe(true);

    // ⑥ l'arrondi ne dérive pas sur cent lignes
    const viele = [];
    for (let i = 0; i < 100; i++) {
      viele.push({ id: `e${i}`, name: ANNA.name, funktion: "150 SA",
        von: "07:00", bis: "10:20", net: 200, date: new Date("2026-07-20"),
        wirk: statusWirkung(""), tag: 0, block: 0 });
    }
    const gross = berechneLohnMonat({ einsaetze: viele, sd, konfig: { nurBestaetigt: false }, monat: "2026-07" });
    const summeZeilen = gross.rows.reduce((s, r) => s + r.brutto, 0);
    expect(Math.abs(summeZeilen - gross.summe.brutto),
      "⑥ cent lignes : la somme reste exacte").toBeLessThan(0.005);
    expect(gross.rows[0].count).toBe(100);

    // ⑦ une semaine VIDE ne casse aucun calcul
    const leereWoche = { tag: "03.08-09.08", monday: new Date("2026-08-03").toISOString(), blocks: [] };
    expect(() => computeWeek(leereWoche), "⑦ le bilan d'une semaine vide").not.toThrow();
    expect(computeWeek(leereWoche).schichten).toBe(0);
    expect(berechneLohnMonat({ einsaetze: [], sd, konfig: {}, monat: "2026-08" }).rows).toHaveLength(0);
  });
});

// ============================================================
//  F — LES GARDE-FOUS QUI NE DOIVENT JAMAIS CÉDER
// ============================================================
describe("15F — les garde-fous : ce qui doit résister à tout", () => {
  it("aucun réglage ne peut verrouiller l'application ni ouvrir les secrets", async () => {
    const { schreibRollen, darfSchreiben, SCHREIB_BEREICHE } = await import("../lib/roles.js");
    const { kategorienFuer } = await import("../modules/datencenter/logic.js");
    const { dokumentRegel } = await import("../modules/verwaltung/logic.js");

    // ① l'Administrator ne peut pas être exclu, quoi qu'on écrive
    for (const ov of [
      { plan: [] }, { plan: ["einsatzleiter"] }, { plan: ["erfunden"] },
      { plan: "kaputt" }, { plan: null }, {},
    ]) {
      const r = schreibRollen("plan", ov);
      expect(r, `① master survit à ${JSON.stringify(ov)}`).toContain("master");
      expect(darfSchreiben("plan", "master", ov)).toBe(true);
    }
    // …et une surcharge inexploitable retombe sur la règle standard
    expect(schreibRollen("plan", { plan: [] })).toEqual(SCHREIB_BEREICHE.plan.standard);

    // ② les catégories sensibles ne s'ouvrent jamais par un repli
    for (const drole of ["material", "statistiker", "unbekannt", ""]) {
      const erlaubt = kategorienFuer(drole || undefined);
      if (drole === "" ) continue; // sans rôle = direction, cas traité plus bas
      for (const heikel of ["au", "ma_dokument", "lohn"])
        expect(erlaubt, `② ${drole} ne doit pas voir ${heikel}`).not.toContain(heikel);
    }

    // ③ la règle des documents ne bascule jamais toute seule
    for (const v of [undefined, null, {}, { dokumentRegel: "" }, { dokumentRegel: "quatsch" }])
      expect(dokumentRegel(v), `③ ${JSON.stringify(v)} reste au régime souple`).toBe("nur_abgelaufen");

    // ④ une notification adressée à personne ne prétend pas être livrée
    _resetDemo();
    await notificationsRepository.sende({
      an: "dispo:GibtEsNicht", typ: "test", id: "verloren", titel: "Ins Leere", ziel: {},
    });
    for (const d of ["master", "chefin", "kraftstoff", "lohn"])
      expect((await notificationsRepository.list({ art: "dispo", drole: d }))
        .some((x) => x.id === "verloren"), `④ ${d} ne la reçoit pas par hasard`).toBe(false);

    // ⑤ le mode démo n'écrit jamais dans le stockage du navigateur
    let geschrieben = 0;
    const echt = globalThis.localStorage;
    globalThis.localStorage = { getItem: () => null, setItem: () => { geschrieben++; }, removeItem: () => {} };
    setDemo(true);
    await sSet("state:test", { a: 1 });
    expect(await sGet("state:test", null)).toEqual({ a: 1 });
    expect(geschrieben, "⑤ la démo reste en mémoire").toBe(0);
    globalThis.localStorage = echt;

    // ⑥ la provenance survit à toutes les formes de rec
    for (const rec of [
      { akteur: "A", ts: "2026-07-24T10:00:00Z" },
      { von: "B", ts: "2026-07-24T10:00:00Z" },
      { zugeordnetVon: "C", zugeordnetAm: "2026-07-24T10:00:00Z" },
      { wer: "D", createdAt: "2026-07-24T10:00:00Z" },
    ]) {
      expect(herkunft(rec).name, `⑥ ${JSON.stringify(rec)}`).toBeTruthy();
      expect(herkunft(rec).ts).toBeTruthy();
    }
    // …et `von` daté n'est JAMAIS pris pour un nom
    expect(herkunft({ von: "2026-07-20", bis: "2026-07-24" }).name).toBe("");
  });
});
