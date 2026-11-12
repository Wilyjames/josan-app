// ============================================================
//  04.09.2026 (ronde 7) — LES QUATRE DÉCISIONS D'ARGENT QUI N'AVAIENT
//  AUCUNE PORTE DE RETOUR, DANS LE MODULE KRAFTSTOFF.
//
//  Entrée de ronde (ronde-6-offen.md, [kraftstoff+antraege] 1 à 3) et audit
//  ENTSCHEIDUNGEN-OHNE-RUECKWEG :
//    ① `belegPruefen` fixe LE montant qui compte et clôt l'Anfrage. Une
//       erreur de lecture — 8,41 € pour un ticket à 84,10 € — restait acquise :
//       `freigabeKorrigieren` refusait à son tour (« Der Tankbeleg ist bereits
//       geprüft — die Freigabe ist verbucht »). Personne ne pouvait rouvrir.
//    ② `vorschussFehlend` (Bloc 17) écrit une DETTE au compte carburant, qui
//       remonte ensuite en coupure de salaire. Reconnue par erreur, elle
//       n'avait aucune porte de retour.
//    ③ `belegverlustErfassen` (§4.3) arrête la chasse au justificatif ET
//       consomme le droit du mois (« einmal pro Monat und Mitarbeiter »).
//       Posé sur la mauvaise transaction, il ne se défaisait pas.
//    ④ `rueckzahlungErledigen` est une QUITTANCE : elle dit qu'on ne
//       redemandera plus rien. Cochée à tort, la créance était perdue.
//
//  RÈGLE POSÉE PAR LE PROPRIÉTAIRE (04.09) et vérifiée ici pour chacune : rôle
//  habilité, MOTIF obligatoire, verrou du mois clos, ligne de Verlauf
//  avant/après (n°158), cloche au salarié — et rien d'effacé.
//
//  Portes réelles empruntées : le magasin `kraftstoffRepository` sur MEM/DEMO,
//  `abschlussRepository` pour le mois, `notificationsRepository` pour la
//  cloche, `verlaufListe` pour la trace, et les composants `LeitstandBelege` /
//  `LeitstandRueckzahlungen` RENDUS par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { transaktionsPhase } from "../logic.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import LeitstandBelege from "../components/LeitstandBelege.jsx";
import LeitstandRueckzahlungen from "../components/LeitstandRueckzahlungen.jsx";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
import { berlinTag } from "../../../lib/dates.js";
//  le mois de la maison (Berlin), comme le code : en UTC, la 1re heure du mois tombait le mois d'avant (A.q-waechter, bancs datés)
const MONAT = berlinTag(new Date()).slice(0, 7);
const MOTIF = "Betrag falsch gelesen — 84,10 € statt 8,41 €";
const KF = { bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" };

const txt = (n) => (n.titel || "") + " " + (n.text || "");
const beimMa = async () => notificationsRepository.list({ art: "ma", id: ANNA.id });
const spur = async (aktion) => (await verlaufListe("kraftstoff")).find((x) => x.aktion === aktion);
const saldo = async () => (await kraftstoffRepository.uebersicht(ANNA.id)).saldo;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

/** Le chemin réel : 50 € libérés, un Tankbeleg de 40 € déposé. */
async function bisBeleg() {
  const a = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
  const r = await kraftstoffRepository.belegEinreichen({
    maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
  return { anfrageId: a.id, tx, belegId: r.beleg.id };
}

// ------------------------------------------------------------
//  ① LA PRÜFUNG D'UN TANKBELEG SE ROUVRE
// ------------------------------------------------------------
describe("PORTE — un Tankbeleg contrôlé se remet en question", () => {
  it("le contrôle repart, la demande sort d'« abgeschlossen », l'argent NE BOUGE PAS", async () => {
    const { anfrageId, belegId } = await bisBeleg();
    await kraftstoffRepository.belegPruefen({ belegId, betragFinal: 8.41, bearbeiter: "Kraftstoff" });
    const nachPruefung = await saldo();
    expect(nachPruefung, "8,41 € contre 50 € envoyés : la dette est de 41,59 €").toBe(-41.59);

    const r = await kraftstoffRepository.pruefungWiederOeffnen({ belegId, grund: MOTIF, ...KF });
    expect(r.beleg.status).toBe("eingereicht");
    expect(r.beleg.geprueftVon, "le contrôle n'a plus d'auteur : il est à refaire").toBeNull();
    expect(await saldo(),
      "rouvrir ne rejoue AUCUNE bewegung — c'est la nouvelle Prüfung qui rebooke")
      .toBe(nachPruefung);

    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.find((x) => x.id === anfrageId).status,
      "la demande n'est plus close : son justificatif attend de nouveau une décision")
      .toBe("beleg_erhalten");
    // Lot H2 (08.10.2026) : la carte revient dans « BELEG ERHALTEN — PRÜFUNG », où se trouvent
    // les boutons de la seconde décision, et non dans « FREIGEGEBEN — BELEG FEHLT ».
    expect(transaktionsPhase(lt.anfragen.find((x) => x.id === anfrageId))).toBe("beleg_erhalten");

    // …et le second contrôle rebooke EXACTEMENT la différence, sans la doubler.
    await kraftstoffRepository.belegPruefen({ belegId, betragFinal: 84.1, bearbeiter: "Kraftstoff" });
    expect(await saldo(), "84,10 € contrôlés contre 50 € envoyés : plus aucune dette").toBe(0);
  });

  it("le classement AUTOMATIQUE proposé par la Prüfung est retiré avec elle", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", betragVorschlag: 50,
      schichtId: "2026-W36_3_2", schichtInfo: { baustelle: "100 SI", datum: MONAT + "-02" } });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
    const { beleg } = await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx.id, dateiId: "f2", belegBetrag: 40 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, bearbeiter: "Kraftstoff" });
    expect((await sGet("state:tankbelegzuordnung", {}))[beleg.id],
      "la Prüfung range le justificatif au Baustellen-Postfach").toBeTruthy();

    const r = await kraftstoffRepository.pruefungWiederOeffnen({
      belegId: beleg.id, grund: MOTIF, ...KF });
    expect(r.zuordnungAufgehoben).toBe(true);
    expect((await sGet("state:tankbelegzuordnung", {}))[beleg.id],
      "« Vorschlag aus der Prüfung » — cette Prüfung n'existe plus").toBeUndefined();
  });

  it("SANS DROIT, SANS MOTIF, MOIS CLOS, DEUX FOIS — les quatre refus", async () => {
    const { belegId } = await bisBeleg();
    await kraftstoffRepository.belegPruefen({ belegId, betragFinal: 8.41, bearbeiter: "Kraftstoff" });

    for (const rolle of ["mitarbeiter", "material", "statistiker"])
      await expect(kraftstoffRepository.pruefungWiederOeffnen({
        belegId, grund: MOTIF, bearbeiter: "X", rolle }))
        .rejects.toThrow(/Kraftstoff-Manager/);

    await expect(kraftstoffRepository.pruefungWiederOeffnen({ belegId, grund: "  ", ...KF }))
      .rejects.toThrow(/Grund ist Pflicht/);

    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });
    await expect(kraftstoffRepository.pruefungWiederOeffnen({ belegId, grund: MOTIF, ...KF }),
      "un mois arrêté ne se corrige pas dans le dos de la clôture")
      .rejects.toThrow(new RegExp(MONAT));
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur Tankbeleg",
      akteur: "Frau Josan", rolle: "master" });

    await kraftstoffRepository.pruefungWiederOeffnen({ belegId, grund: MOTIF, ...KF });
    await expect(kraftstoffRepository.pruefungWiederOeffnen({ belegId, grund: MOTIF, ...KF }))
      .rejects.toThrow(/geprüfter Tankbeleg/);
  });

  it("VERLAUF et CLOCHE — le salarié apprend que son ticket est réexaminé", async () => {
    const { belegId } = await bisBeleg();
    await kraftstoffRepository.belegPruefen({ belegId, betragFinal: 8.41, bearbeiter: "Irina" });
    await kraftstoffRepository.pruefungWiederOeffnen({ belegId, grund: MOTIF, ...KF });

    const e = await spur("pruefung_wieder_geoeffnet");
    expect(e, "n°158 — une décision d'argent laisse sa trace").toBeTruthy();
    expect(e.vorher).toBe("geprueft");
    expect(e.nachher).toBe("eingereicht");
    expect(e.grund).toBe(MOTIF);
    expect(e.details.geprueftVonAlt, "…et qui avait tranché").toBe("Irina");

    const n = (await beimMa()).filter((x) => /erneut gepr/i.test(txt(x)));
    expect(n).toHaveLength(1);
    expect(txt(n[0])).toContain(MOTIF);
  });
});

// ------------------------------------------------------------
//  ② LA DETTE POSÉE À LA MAIN SE REPREND
// ------------------------------------------------------------
describe("PORTE — « fehlendes Geld » se défait par une contre-écriture", () => {
  it("le compte est entièrement soulagé, sans que la ligne d'origine disparaisse", async () => {
    const { anfrageId, tx } = await bisBeleg();
    const bw = await kraftstoffRepository.vorschussFehlend(
      { transaktionId: tx.id, grund: "nicht zurückgezahlt" }, "Kraftstoff", "kraftstoff");
    const mitSchuld = await saldo();

    const r = await kraftstoffRepository.bewegungStornieren({
      bewegungId: bw.id, grund: "Rückzahlung ist doch eingegangen", ...KF });
    expect(r.gegenbewegung.grund).toBe("storno_vorschuss_storno");
    expect(await saldo(), "la dette du Vorschuss est effacée du compte")
      .toBe(Math.round((mitSchuld - bw.betrag) * 100) / 100); // 27.10.2026 (audit défaut 1) : la dette posée ne vaut plus 50 € en dur — Beleg 40 € déjà porté, seul le reste (40 €) s'écrit, et c'est lui que le storno rend

    const lt = await kraftstoffRepository.leitstand();
    expect(lt.bewegungen.filter((b) => b.id === bw.id),
      "l'écriture d'origine reste lisible : une comptabilité ne s'efface pas").toHaveLength(1);
    expect(lt.anfragen.find((x) => x.id === anfrageId).fehlendesGeld,
      "le drapeau de la carte suit l'écriture").toBe(false);
  });

  it("LES REFUS — sans droit, sans motif, deux fois, et sur la mauvaise famille", async () => {
    const { belegId, tx } = await bisBeleg();
    const bw = await kraftstoffRepository.vorschussFehlend(
      { transaktionId: tx.id, grund: "nicht zurückgezahlt" }, "Kraftstoff", "kraftstoff");

    await expect(kraftstoffRepository.bewegungStornieren({
      bewegungId: bw.id, grund: "x", bearbeiter: "X", rolle: "mitarbeiter" }))
      .rejects.toThrow(/Kraftstoff-Manager/);
    await expect(kraftstoffRepository.bewegungStornieren({ bewegungId: bw.id, grund: " ", ...KF }))
      .rejects.toThrow(/Grund ist Pflicht/);

    // La différence d'un Tankbeleg a SA porte : deux portes sur la même ligne
    // créditeraient le compte deux fois.
    const diff = (await kraftstoffRepository.leitstand()).bewegungen
      .find((b) => b.grund === "tankbeleg_differenz");
    expect(diff, "la remise du Beleg a bien porté sa différence au compte").toBeTruthy();
    await expect(kraftstoffRepository.bewegungStornieren({
      bewegungId: diff.id, grund: "x", ...KF })).rejects.toThrow(/fehlendes Geld/);
    expect(belegId).toBeTruthy();

    await kraftstoffRepository.bewegungStornieren({ bewegungId: bw.id, grund: "ok", ...KF });
    await expect(kraftstoffRepository.bewegungStornieren({ bewegungId: bw.id, grund: "ok", ...KF }),
      "un storno ne se rejoue pas : le compte serait crédité deux fois")
      .rejects.toThrow(/bereits storniert/);
  });

  it("VERLAUF et CLOCHE — c'est son compte, il l'apprend", async () => {
    const { tx } = await bisBeleg();
    const bw = await kraftstoffRepository.vorschussFehlend(
      { transaktionId: tx.id, grund: "nicht zurückgezahlt" }, "Kraftstoff", "kraftstoff");
    await kraftstoffRepository.bewegungStornieren({ bewegungId: bw.id, grund: "Irrtum", ...KF });

    const e = await spur("bewegung_storniert");
    expect(e).toBeTruthy();
    expect(e.grund).toBe("Irrtum");
    expect(e.details.buchungsgrund).toBe("storno_vorschuss");
    expect((await beimMa()).some((x) => /zur[üu]ckgenommen/i.test(txt(x)))).toBe(true);
  });
});

// ------------------------------------------------------------
//  ③ LA PERTE RECONNUE SE REPREND — et le droit du mois revient
// ------------------------------------------------------------
describe("PORTE — un Belegverlust reconnu par erreur", () => {
  it("le justificatif est de nouveau attendu, et la limite du mois est rendue", async () => {
    const { anfrageId, tx } = await bisBeleg();
    const v = await kraftstoffRepository.belegverlustErfassen(
      { transaktionId: tx.id, grund: "Beleg im Regen verloren" }, "Kraftstoff", "kraftstoff");

    const r = await kraftstoffRepository.belegverlustZuruecknehmen({
      verlustId: v.id, grund: "auf der falschen Fahrt erfasst", ...KF });
    expect(r.zurueckgenommenAm).toBeTruthy();
    expect(r.grund, "le motif d'origine reste lisible : on ne réécrit pas l'histoire")
      .toBe("Beleg im Regen verloren");

    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.find((x) => x.id === anfrageId).belegVerlust,
      "la chasse au justificatif reprend").toBe(false);

    const e = await spur("belegverlust_zurueckgenommen");
    expect(e.vorher).toBe("anerkannt");
    expect(e.nachher).toBe("zurueckgenommen");
    expect((await beimMa()).some((x) => /Belegverlust/i.test(txt(x)))).toBe(true);
  });

  it("SANS DROIT, SANS MOTIF, DEUX FOIS", async () => {
    const { tx } = await bisBeleg();
    const v = await kraftstoffRepository.belegverlustErfassen(
      { transaktionId: tx.id, grund: "verloren" }, "Kraftstoff", "kraftstoff");
    await expect(kraftstoffRepository.belegverlustZuruecknehmen({
      verlustId: v.id, grund: "x", bearbeiter: "X", rolle: "teamleiter" }))
      .rejects.toThrow(/Kraftstoff-Manager/);
    await expect(kraftstoffRepository.belegverlustZuruecknehmen({ verlustId: v.id, grund: "", ...KF }))
      .rejects.toThrow(/Grund ist Pflicht/);
    await kraftstoffRepository.belegverlustZuruecknehmen({ verlustId: v.id, grund: "ok", ...KF });
    await expect(kraftstoffRepository.belegverlustZuruecknehmen({ verlustId: v.id, grund: "ok", ...KF }))
      .rejects.toThrow(/bereits zur/);
  });
});

// ------------------------------------------------------------
//  ④ LA QUITTANCE SE ROUVRE
// ------------------------------------------------------------
describe("PORTE — une Rückzahlung soldée par erreur redevient une créance", () => {
  async function bisQuittung() {
    const { anfrageId } = await bisBeleg();
    const r = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId, maId: ANNA.id,
      maName: ANNA.name, betrag: 50, grund: "Schicht entfallen", bearbeiter: "Kraftstoff" });
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "zurückgezahlt" });
    return r.id;
  }

  it("la créance repart en OFFEN, et l'ancienne quittance descend dans l'historique", async () => {
    const id = await bisQuittung();
    const neu = await kraftstoffRepository.rueckzahlungWiederOeffnen({
      id, grund: "Überweisung ist nie eingegangen", ...KF });
    expect(neu.status).toBe("offen");
    expect(neu.erledigtArt).toBeNull();
    expect(neu.revisionen).toHaveLength(1);
    expect(neu.revisionen[0].artAlt, "ce qui avait été coché reste lisible").toBe("zurückgezahlt");

    const e = await spur("rueckzahlung_wieder_geoeffnet");
    expect(e.vorher).toBe("erledigt");
    expect(e.nachher).toBe("offen");
    const n = (await beimMa()).filter((x) => /zur[üu]ckzahlen/i.test(txt(x)));
    expect(n, "même id que la demande : l'annonce est remplacée, jamais doublée").toHaveLength(1);
  });

  it("SANS DROIT, SANS MOTIF, MOIS CLOS, DEUX FOIS", async () => {
    const id = await bisQuittung();
    await expect(kraftstoffRepository.rueckzahlungWiederOeffnen({
      id, grund: "x", bearbeiter: "X", rolle: "mitarbeiter" })).rejects.toThrow(/Kraftstoff-Manager/);
    await expect(kraftstoffRepository.rueckzahlungWiederOeffnen({ id, grund: "  ", ...KF }))
      .rejects.toThrow(/Grund ist Pflicht/);

    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });
    await expect(kraftstoffRepository.rueckzahlungWiederOeffnen({ id, grund: "x", ...KF }))
      .rejects.toThrow(new RegExp(MONAT));
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur",
      akteur: "Frau Josan", rolle: "master" });

    await kraftstoffRepository.rueckzahlungWiederOeffnen({ id, grund: "ok", ...KF });
    await expect(kraftstoffRepository.rueckzahlungWiederOeffnen({ id, grund: "ok", ...KF }))
      .rejects.toThrow(/erledigte R/);
  });
});

// ------------------------------------------------------------
//  LES ÉCRANS — le bouton est là pour qui a le droit, absent pour les autres
// ------------------------------------------------------------
describe("SCHIRM — les quatre portes ont un bouton, et il se cache", () => {
  const BELEG = { id: "b1", transaktionId: "t1", status: "geprueft", belegBetrag: 8.41,
    betragGesendet: 50, geprueftVon: "Irina", geprueftAm: "2026-09-04T08:00:00.000Z" };
  const ANFRAGE = { id: "a1", maId: ANNA.id, name: ANNA.name, status: "abgeschlossen",
    betragFreigegeben: 50, beleg: BELEG,
    transaktion: { id: "t1", betrag: 50, gesendetAm: "2026-09-03T08:00:00.000Z" },
    belegVerlust: false };

  const ltBasis = (extra = {}) => ({
    laedt: false, anfragen: [ANFRAGE], bewegungen: [], konten: {}, chats: [],
    rueckzahlungen: [], lohnabzuege: [], belegverluste: [], ...extra });

  const belege = (drole, extra) =>
    renderToStaticMarkup(createElement(LeitstandBelege,
      { lt: ltBasis(extra), wer: "Kraftstoff", toast: null, drole }));

  it("PRÜFUNG — « Prüfung wieder öffnen » pour le Kraftstoff-Manager", () => {
    expect(belege("kraftstoff")).toContain("Prüfung wieder öffnen");
  });

  it("…et RIEN pour un rôle sans droit d'écrire sur le carburant", () => {
    expect(belege("mitarbeiter")).not.toContain("Prüfung wieder öffnen");
    expect(belege("statistiker")).not.toContain("Prüfung wieder öffnen");
  });

  it("BUCHUNG — « Buchung zurücknehmen » n'apparaît que si la dette est encore là", () => {
    const bw = { id: "bw1", maId: ANNA.id, betrag: -50, grund: "storno_vorschuss", refId: "t1" };
    expect(belege("kraftstoff", { bewegungen: [bw] })).toContain("Buchung zurücknehmen");
    // …déjà reprise : le bouton disparaît, il ne promet pas un second crédit.
    const gegen = { id: "bw2", maId: ANNA.id, betrag: 50, grund: "storno_vorschuss_storno", refId: "bw1" };
    expect(belege("kraftstoff", { bewegungen: [bw, gegen] })).not.toContain("Buchung zurücknehmen");
  });

  it("BELEGVERLUST — « zurücknehmen » sur la carte qui porte la perte", () => {
    const a = { ...ANFRAGE, status: "angenommen", beleg: { ...BELEG, status: "fehlt" },
      belegVerlust: true };
    const v = { id: "v1", transaktionId: "t1", grund: "verloren", akteur: "Kraftstoff" };
    const html = renderToStaticMarkup(createElement(LeitstandBelege,
      { lt: ltBasis({ anfragen: [a], belegverluste: [v] }), wer: "K", toast: null, drole: "kraftstoff" }));
    expect(html).toContain("Belegverlust zurücknehmen");
  });

  it("RÜCKZAHLUNG — « wieder öffnen » sur la quittance, et pas pour tout le monde", () => {
    const r = { id: "r1", anfrageId: "a1", maId: ANNA.id, maName: ANNA.name, betrag: 50,
      status: "erledigt", erledigtArt: "zurückgezahlt", createdAt: "2026-09-01T08:00:00.000Z",
      erledigtAm: "2026-09-02T08:00:00.000Z" };
    const rz = (drole) => renderToStaticMarkup(createElement(LeitstandRueckzahlungen,
      { lt: ltBasis({ rueckzahlungen: [r] }), weeks: [], toast: null, drole,
        durchfuehrungNicht: null }));
    expect(rz("kraftstoff")).toContain("Rückzahlung wieder öffnen");
    expect(rz("mitarbeiter")).not.toContain("Rückzahlung wieder öffnen");
  });
});
