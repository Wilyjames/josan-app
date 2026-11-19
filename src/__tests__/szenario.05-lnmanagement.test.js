// ============================================================
//  SCÉNARIO 5 — LN-MANAGEMENT (docs/SZENARIEN.md)
//
//  A : « Vider la liste des chantiers sans LN » — 20 étapes, seul.
//  B : « Le Sakra qui ne répond pas » — 13 étapes.
//
//  Le risque propre à ce profil : sans LN ni facture, un chantier travaillé
//  n'est pas facturable. Et une facture affectée deux fois compte deux fois en
//  recette — l'entreprise croit avoir gagné de l'argent qu'elle n'a pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock } from "../lib/woche.js";
import { lnRepository } from "../modules/ln/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";
import { lnAnfrageRepository } from "../modules/ln/anfrageRepository.js";
import { kanalRepository } from "../modules/ln/kanalRepository.js";
import { lnManagementListe, arbeitsliste } from "../modules/ln/management.js";
import { postfachBaustellen, postfachLn } from "../modules/dateien/logic.js";
import { sammleDokumente, wendeOverlayAn } from "../modules/datencenter/logic.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const LNB = "LN-Management";
const FABIAN = { id: "ma-fabian", name: "Arvid Brachfeld" };
const OMAR = { id: "ma-omar", name: "Omar Bilal" };
const TEAM = { id: "ma-team", name: "Rest Team" };

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

/** Trois chantiers : Speyer (Sakra Fabian), Karlsruhe (2 Sakras), Homburg (aucun). */
function macheWoche() {
  const orte = [
    { titel: "Speyer Bf", anr: "A-4711", leute: [{ ma: FABIAN, fn: "150 SA" }] },
    { titel: "Karlsruhe Gbf", anr: "A-4712", leute: [{ ma: FABIAN, fn: "150 SA" }, { ma: OMAR, fn: "150 SA" }] },
    { titel: "Homburg", anr: "A-4713", leute: [{ ma: TEAM, fn: "200 ARB" }] },
  ];
  const blocks = orte.map((o) => {
    const b = emptyBlock();
    b.addr = `Adresse ${o.titel}`;
    for (let d = 0; d < 5; d++) {
      b.titles[d] = o.titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: o.anr,
        ap: "Herr Klein · 0170 111 · klein@db.de" };
    }
    b.pers = o.leute.map((l) => ({
      perDay: Array(7).fill(null).map((_, d) => ({
        funktion: d < 5 ? l.fn : "", gemeldet: d < 5 ? l.ma.name : "", abgerechnet: "", auto: "",
      })),
    }));
    return b;
  });
  return { tag: TAG, monday: MONTAG, blocks };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A — « Vider la liste des chantiers sans LN »
// ============================================================
describe("Szenario 5A — LN-Management : vider la liste, seul", () => {
  it("les 20 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const week = macheWoche();

    // ① la liste de travail : 15 jours-chantiers sans LN (3 × 5)
    let liste = lnManagementListe(week, {});
    const offenAnfang = arbeitsliste(liste).filter((e) => e.needsLn).length;
    expect(offenAnfang, "① tout est à faire au départ").toBe(15);

    // ②③④ réclamations : au Sakra, à TOUTE l'équipe, aux DEUX Sakras
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf", anr: "A-4711",
      von: "2026-07-20", bis: "2026-07-24",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB,
    });
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|1`, tag: TAG, bi: 1, titel: "Karlsruhe Gbf", anr: "A-4712",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }, { maId: OMAR.id, name: OMAR.name }],
      wer: LNB,
    });
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|2`, tag: TAG, bi: 2, titel: "Homburg", anr: "A-4713",
      empfaenger: [{ maId: TEAM.id, name: TEAM.name }], wer: LNB, ganzesTeam: true,
    });
    expect(await lnAnfrageRepository.fuerMitarbeiter(FABIAN.id, FABIAN.name),
      "③ Fabian est réclamé sur DEUX chantiers").toHaveLength(2);
    expect(await lnAnfrageRepository.fuerMitarbeiter(OMAR.id, OMAR.name),
      "④ le second Sakra aussi").toHaveLength(1);
    const nFabian = await glockeMa(FABIAN.id);
    expect(nFabian.some((x) => /Leistungsnachweis|LN/i.test(txt(x)))).toBe(true);

    // ⑤ réclamer DEUX FOIS = relance, pas doublon
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB,
    });
    const alle = await lnAnfrageRepository.list();
    expect(alle.filter((x) => x.key === `${TAG}|0`), "⑤ une seule demande").toHaveLength(1);

    // ⑥ quatre LN reçus, acceptés → la coche tombe
    for (const d of [0, 1, 2, 3]) {
      await lnRepository.einreichen({
        key: `${TAG}|0|${d}`, fileId: `f-ln-${d}`, fname: `LN_${d}.jpg`,
        wer: FABIAN.name, quelle: "ma",
      });
    }
    let lnState = await lnRepository.list();
    for (const d of [0, 1, 2, 3]) {
      const key = `${TAG}|0|${d}`;
      await lnManagementRepository.akzeptieren({
        key, rec: lnState[key], akteur: LNB, baustelle: "Speyer Bf", wer: FABIAN.name,
      });
    }
    lnState = await lnRepository.list();
    const dossier = postfachLn(week, 0, lnState);
    expect(dossier.ohneLn, "⑥ quatre jours de moins sans LN").toBe(1);

    // ⑦ deux refus, motif obligatoire
    await lnRepository.einreichen({
      key: `${TAG}|1|0`, fileId: "f-x", fname: "unleserlich.jpg", wer: FABIAN.name, quelle: "ma",
    });
    lnState = await lnRepository.list();
    _resetDemo();
    const r1 = await lnManagementRepository.ablehnen({
      key: `${TAG}|1|0`, rec: lnState[`${TAG}|1|0`], grundId: "unleserlich",
      note: "Unterschrift fehlt", akteur: LNB, baustelle: "Karlsruhe Gbf",
      wer: FABIAN.name, maId: FABIAN.id, sprache: "de",
    });
    expect(r1.eskalation, "⑦ un premier refus n'escalade pas").toBe(false);
    let nF = await glockeMa(FABIAN.id);
    expect(nF.some((x) => /abgelehnt|Unterschrift/i.test(txt(x))),
      "le déposant apprend le refus AVEC le motif").toBe(true);

    // ⑧ deuxième refus → escalade Teamleiter
    lnState = await lnRepository.list();
    _resetDemo();
    const r2 = await lnManagementRepository.ablehnen({
      key: `${TAG}|1|0`, rec: lnState[`${TAG}|1|0`], grundId: "falsche_baustelle",
      note: "immer noch falsch", akteur: LNB, baustelle: "Karlsruhe Gbf",
      wer: FABIAN.name, maId: FABIAN.id, sprache: "de",
    });
    expect(r2.eskalation, "⑧ le deuxième refus escalade").toBe(true);
    const nTl = await glockeDispo("teamleiter");
    expect(nTl.some((x) => /Eskalation/i.test(txt(x))), "…jusqu'au Teamleiter").toBe(true);

    // ⑨ réaffecter un LN juste mais mal rattaché
    await lnRepository.einreichen({
      key: `${TAG}|2|0`, fileId: "f-falsch", fname: "LN_Homburg.jpg", wer: TEAM.name, quelle: "ma",
    });
    lnState = await lnRepository.list();
    await lnManagementRepository.neuZuordnen({
      vonKey: `${TAG}|2|0`, zielKey: `${TAG}|2|1`, rec: lnState[`${TAG}|2|0`],
      akteur: LNB, vonBaustelle: "Homburg", zielBaustelle: "Homburg",
    });
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|2|0`], "⑨ le LN QUITTE l'ancien jour").toBeFalsy();
    expect(lnState[`${TAG}|2|1`].fileId, "…et arrive au bon").toBe("f-falsch");

    // ⑪ une facture pour UN chantier
    await rechnungRepository.bestaetigen({
      key: `${TAG}|0`, nr: "RE-2026-118", betrag: 4820.5,
      akteur: LNB, baustelle: "Speyer Bf",
    });
    let rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`].von, "⑪ nom et date sur la Zuordnung").toBe(LNB);

    // ⑫ une facture qui couvre PLUSIEURS chantiers
    await rechnungRepository.zeitraumZuordnen({
      keys: [`${TAG}|1`, `${TAG}|2`], nr: "RE-2026-119", betrag: 12000,
      von: "2026-07-20", bis: "2026-07-24", akteur: LNB,
      baustellen: ["Karlsruhe Gbf", "Homburg"], anr: "A-4712",
    });
    rz = await rechnungRepository.list();
    expect(rz[`${TAG}|1`].nr).toBe("RE-2026-119");
    expect(rz[`${TAG}|2`].nr, "⑫ les deux chantiers portent la MÊME facture").toBe("RE-2026-119");

    // ⑬ refuser une proposition puis la rétablir
    await rechnungRepository.ablehnen({
      key: `${TAG}|0`, nr: "RE-999", betrag: 100, akteur: LNB, baustelle: "Speyer Bf", grund: "Vorschlag passt nicht" });
    rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`].abgelehnt_von, "⑬ le refus est tracé").toBe(LNB);
    await rechnungRepository.vorschlagWiederherstellen({
      key: `${TAG}|0`, akteur: LNB, baustelle: "Speyer Bf",
    });
    rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`] && rz[`${TAG}|0`].abgelehnt_am, "…et réparable").toBeFalsy();

    // ⑭ retirer une affectation erronée
    await rechnungRepository.aufheben({ key: `${TAG}|2`, akteur: LNB, baustelle: "Homburg", grund: "Zuordnung war falsch" });
    rz = await rechnungRepository.list();
    expect(rz[`${TAG}|2`], "⑭ l'affectation est vraiment retirée").toBeUndefined();

    // ⑯ un LN reçu par un AUTRE canal
    await lnRepository.einreichen({
      key: `${TAG}|2|2`, fileId: "f-mail", fname: "LN_per_Mail.pdf", wer: TEAM.name, quelle: "ln_manager",
    });
    lnState = await lnRepository.list();
    await lnManagementRepository.alsErhalten({
      key: `${TAG}|2|2`, rec: lnState[`${TAG}|2|2`], akteur: LNB,
      baustelle: "Homburg", wer: TEAM.name,
    });
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|2|2`].st, "⑯ marqué reçu").toBeTruthy();

    // ⑰ téléversé par le manager lui-même
    await lnManagementRepository.lnHochladen({
      key: `${TAG}|2|3`, fileId: "f-vom-kunden", fname: "Kunde.pdf",
      akteur: LNB, baustelle: "Homburg", von: "2026-07-23", bis: "2026-07-23", tage: [3],
    });
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|2|3`].fileId).toBe("f-vom-kunden");

    // ⑱ supprimer la pièce d'un LN remplacé
    await lnManagementRepository.dateiLoeschen({
      key: `${TAG}|2|3`, rec: lnState[`${TAG}|2|3`], akteur: LNB, baustelle: "Homburg", art: "ln", grund: "Falsche Datei hochgeladen" });
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|2|3`] && lnState[`${TAG}|2|3`].fileId,
      "⑱ la pièce est partie").toBeFalsy();

    // ⑲ canal Sakras : écrire, épingler, lire
    await kanalRepository.senden({ text: "Bitte LN bis Freitag", vonName: LNB, vonRolle: "lnb" });
    let kanal = await kanalRepository.list();
    const msg = kanal.messages[kanal.messages.length - 1];
    await kanalRepository.pinnen({ id: msg.id, on: true });
    await kanalRepository.alsGelesen({ michId: FABIAN.id });
    kanal = await kanalRepository.list();
    const gepinnt = kanal.messages.find((m) => m.id === msg.id);
    expect(gepinnt.gepinnt, "⑲ le message est épinglé").toBe(true);
    expect((gepinnt.gelesenVon || []).includes(FABIAN.id), "…et sa lecture est visible").toBe(true);

    // ⑳ le Verlauf porte chaque décision
    const verlauf = await lnManagementRepository.verlaufListe();
    expect(verlauf.length, "⑳ toutes les décisions sont tracées").toBeGreaterThan(8);
    expect(verlauf.every((e) => e.akteur && e.ts)).toBe(true);

    // ---- BILAN DE VÉRITÉ ----
    liste = lnManagementListe(week, lnState);
    const offenEnde = arbeitsliste(liste).filter((e) => e.needsLn).length;
    expect(offenEnde, "la liste a diminué, elle n'a pas grandi").toBeLessThan(offenAnfang);
    // Une facture ne doit compter qu'UNE fois, même sur plusieurs chantiers
    rz = await rechnungRepository.list();
    const re119 = Object.values(rz).filter((r) => r && r.nr === "RE-2026-119");
    expect(re119.length, "un seul chantier reste porteur après le retrait").toBe(1);
  });
});

// ============================================================
//  B — « Le Sakra qui ne répond pas »
// ============================================================
describe("Szenario 5B — LN-Management × Sakra : la relance", () => {
  it("les 13 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const week = macheWoche();

    // ②③ réclamation → Fabian notifié, la demande est dans sa liste
    _resetDemo();
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf", anr: "A-4711",
      von: "2026-07-20", bis: "2026-07-24",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB,
    });
    expect(await lnAnfrageRepository.fuerMitarbeiter(FABIAN.id, FABIAN.name)).toHaveLength(1);
    let nF = await glockeMa(FABIAN.id);
    expect(nF.some((x) => /Leistungsnachweis|LN/i.test(txt(x))), "③ il est prévenu").toBe(true);

    // ④ trois jours sans réponse → relance (pas de doublon)
    _resetDemo();
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
      empfaenger: [{ maId: FABIAN.id, name: FABIAN.name }], wer: LNB,
    });
    expect(await lnAnfrageRepository.fuerMitarbeiter(FABIAN.id, FABIAN.name),
      "④ toujours UNE demande, relancée").toHaveLength(1);
    nF = await glockeMa(FABIAN.id);
    expect(nF.some((x) => /Leistungsnachweis|LN/i.test(txt(x))), "…et il est re-notifié").toBe(true);

    // ⑤ Fabian dépose enfin — mais pour le mauvais jour
    await lnRepository.einreichen({
      key: `${TAG}|0|4`, fileId: "f-ln", fname: "LN.jpg", wer: FABIAN.name, quelle: "ma",
    });
    let lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|4`]).toBeTruthy();

    // ⑥ le manager le réaffecte au bon jour
    await lnManagementRepository.neuZuordnen({
      vonKey: `${TAG}|0|4`, zielKey: `${TAG}|0|0`, rec: lnState[`${TAG}|0|4`],
      akteur: LNB, vonBaustelle: "Speyer Bf", zielBaustelle: "Speyer Bf",
    });
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|4`], "⑥ il quitte le mauvais jour").toBeFalsy();
    expect(lnState[`${TAG}|0|0`].fileId, "…et arrive au bon").toBe("f-ln");
    // la réaffectation ne CRÉE pas un second LN
    expect(Object.values(lnState).filter((r) => r && r.fileId === "f-ln"),
      "un seul LN, déplacé").toHaveLength(1);

    // ⑦ accepté → coche posée, Fabian notifié
    _resetDemo();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: LNB,
      baustelle: "Speyer Bf", wer: FABIAN.name,
    });
    lnState = await lnRepository.list();
    expect(["akzeptiert", "geprueft"]).toContain(lnState[`${TAG}|0|0`].st);
    // la réclamation est close : on ne relance pas quelqu'un qui a livré
    await lnAnfrageRepository.erledigen({ key: `${TAG}|0`, grund: "eingereicht" });
    expect(await lnAnfrageRepository.fuerMitarbeiter(FABIAN.id, FABIAN.name),
      "la réclamation est close").toHaveLength(0);

    // ⑧⑨ la facture couvre la période, par A-Nummer
    await rechnungRepository.zeitraumZuordnen({
      keys: [`${TAG}|0`], nr: "RE-2026-200", betrag: 9800,
      von: "2026-07-20", bis: "2026-07-24", akteur: LNB,
      baustellen: ["Speyer Bf"], anr: "A-4711",
    });
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`].nr).toBe("RE-2026-200");

    // ⑩ le dossier du chantier montre LN ✓ et facture ✓
    const kaesten = postfachBaustellen([week]);
    const speyer = kaesten.find((k) => k.title === "Speyer Bf");
    expect(speyer, "le chantier a son dossier").toBeTruthy();
    const dossier = postfachLn(week, speyer.bi, lnState);
    expect(dossier.tage.find((t) => t.d === 0).lnDatei, "⑩ le LN est dans le dossier").toBe("f-ln");

    // ⑫⑬ un doublon arrive → supprimé, avec trace, sans toucher au LN valable
    await lnRepository.einreichen({
      key: `${TAG}|0|1`, fileId: "f-doppelt", fname: "LN_nochmal.jpg", wer: FABIAN.name, quelle: "ma",
    });
    lnState = await lnRepository.list();
    await lnManagementRepository.dateiLoeschen({
      key: `${TAG}|0|1`, rec: lnState[`${TAG}|0|1`], akteur: LNB, baustelle: "Speyer Bf", art: "ln", grund: "Falsche Datei hochgeladen" });
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|1`] && lnState[`${TAG}|0|1`].fileId, "⑬ le doublon est parti").toBeFalsy();
    expect(lnState[`${TAG}|0|0`].fileId, "…et le LN valable est intact").toBe("f-ln");

    // ---- BILAN DE VÉRITÉ ----
    const verlauf = await lnManagementRepository.verlaufListe();
    expect(verlauf.some((e) => /geloescht/.test(e.aktion)), "la suppression laisse une trace").toBe(true);
    const dok = wendeOverlayAn(sammleDokumente({ weeks: [week], lnState }), {});
    const lnDok = dok.find((d) => d.dateiId === "f-ln");
    expect(lnDok, "le LN accepté est au Datencenter").toBeTruthy();
    expect(lnDok.bearbStatus, "…et n'y traîne pas comme « neu »").toBe("bearbeitet");
  });
});
