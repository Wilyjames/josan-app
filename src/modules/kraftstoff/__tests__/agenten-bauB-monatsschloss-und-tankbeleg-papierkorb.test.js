// ============================================================
//  04.09.2026 (ronde ABC, liste B — ARGENT) — KRAFTSTOFF.
//
//  DEUX CONSTRUCTIONS, mesurées ici sur les portes réelles du magasin.
//
//  ① LE VERROU DU MOIS CLOS SUR LES CINQ PORTES ANCIENNES.
//     Les sept portes de RETOUR du module appellent `monatsTor` depuis la
//     ronde 6 ; `annehmen`, `ablehnen`, `belegPruefen`,
//     `lohnabzugVorschlagen` et `lohnabzugBestaetigen` — celles qui DÉCIDENT
//     en premier — ne l'appelaient pas. La maison était donc à l'envers :
//     on ne pouvait plus corriger une erreur dans un mois arrêté, mais on
//     pouvait encore y libérer de l'argent neuf, y refuser un remboursement,
//     y fixer le montant d'un Tankbeleg et y couper un salaire.
//
//  ② LA CORBEILLE DU TANKBELEG.
//     `tankbelegDirektLoeschen` était un `filter` sec sur une pièce qui porte
//     un MONTANT et la photo qui le prouve. Règle de la maison (Proprietaire,
//     04.09) : « une suppression = corbeille + Papierkorb + wiederherstellen,
//     jamais un filter sec sur une pièce qui porte de l'argent ou une
//     preuve ». La porte de retour porte les cinq marques : rôle habilité,
//     motif obligatoire, mois clos refusé, Verlauf avant/après, cloche.
//
//  Portes réelles empruntées : `kraftstoffRepository` sur MEM/DEMO,
//  `abschlussRepository` pour le mois, `notificationsRepository` pour la
//  cloche, `verlaufListe` pour la trace, et `LeitstandBelege` RENDU par
//  react-dom/server (le bouton est là pour le rôle, absent pour les autres).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import LeitstandBelege from "../components/LeitstandBelege.jsx";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
import { berlinTag } from "../../../lib/dates.js";
//  le mois de la maison (Berlin), comme le code : en UTC, la 1re heure du mois tombait le mois d'avant (A.q-waechter, bancs datés)
const MONAT = berlinTag(new Date()).slice(0, 7);
const MOTIF = "war kein Doppel — der Beleg gehört zur Baustelle 100 SI";
const KF = { bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" };

const spur = async (aktion) => (await verlaufListe("kraftstoff")).find((x) => x.aktion === aktion);
const beimKf = async () => notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });

const zu = () => abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });
const auf = () => abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur Kraftstoff",
  akteur: "Frau Josan", rolle: "master" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

/** Une demande déposée, prête à être tranchée. */
const anfrage = () => kraftstoffRepository.einreichen({
  maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", betragVorschlag: 50 });

/** 50 € libérés, un Tankbeleg de 40 € déposé → dette de 10 €. */
async function bisBeleg() {
  const a = await anfrage();
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
  const r = await kraftstoffRepository.belegEinreichen({
    maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
  return { anfrageId: a.id, tx, belegId: r.beleg.id };
}

// ------------------------------------------------------------
//  ① LE MOIS CLOS TIENT LES CINQ PORTES ANCIENNES
// ------------------------------------------------------------
describe("ARGENT — un mois arrêté ne se laisse plus écrire par les portes anciennes", () => {
  it("annehmen : on ne libère pas d'argent neuf derrière une clôture", async () => {
    const a = await anfrage();
    await zu();
    await expect(kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" }),
      "une Freigabe fabrique un versement, une Aufrechnung et une dette : c'est une écriture de paie")
      .rejects.toThrow(new RegExp(MONAT));
    // …et le mois rouvert, la porte rend exactement ce qu'elle rendait avant.
    await auf();
    const r = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    expect(r.betragFreigegeben).toBe(50);
    expect(r.auszahlung).toBe(50);
  });

  it("ablehnen : un refus non plus ne se glisse pas dans un mois arrêté", async () => {
    const a = await anfrage();
    await zu();
    await expect(kraftstoffRepository.ablehnen({
      anfrageId: a.id, grund: "keine Fahrt", bearbeiter: "Kraftstoff" }),
      "sa porte de retour refuse déjà sur mois clos — refuser d'un côté ce qu'on laisse entrer de l'autre ne protège rien")
      .rejects.toThrow(new RegExp(MONAT));
    await auf();
    const r = await kraftstoffRepository.ablehnen({
      anfrageId: a.id, grund: "keine Fahrt", bearbeiter: "Kraftstoff" });
    expect(r.status).toBe("abgelehnt");
  });

  it("belegPruefen : le montant qui compte ne se fixe pas dans un mois arrêté", async () => {
    const { belegId } = await bisBeleg();
    await zu();
    await expect(kraftstoffRepository.belegPruefen({
      belegId, betragFinal: 8.41, bearbeiter: "Kraftstoff" }),
      "la Prüfung rebooke la différence au compte du Mitarbeiter")
      .rejects.toThrow(new RegExp(MONAT));
    await auf();
    const r = await kraftstoffRepository.belegPruefen({
      belegId, betragFinal: 40, bearbeiter: "Kraftstoff" });
    expect(r.betragFinal).toBe(40);
  });

  it("lohnabzugVorschlagen / lohnabzugBestaetigen : la retenue sur salaire s'arrête au mois clos", async () => {
    const { belegId } = await bisBeleg();
    await kraftstoffRepository.belegPruefen({ belegId, bearbeiter: "Kraftstoff" });
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).saldo,
      "40 € justifiés contre 50 € envoyés : 10 € de dette").toBe(-10);

    // AUDIT 08.12.2026 (G1) : proposée pour un mois arrêté, la retenue part DIRECTEMENT sur le premier mois ouvert
    // (hier : refus) — le travail que la paie reçoit est exécutable. On la retire ensuite pour la suite du banc.
    await zu();
    const umgeleitet = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: MONAT, bearbeiter: "Kraftstoff" });
    expect(umgeleitet.monat, "le mois arrêté n'est pas celui de la retenue").not.toBe(MONAT);
    await auf();
    await sSet("state:fuelreq", { ...(await sGet("state:fuelreq", {})), lohnabzuege: [] });

    const v = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: MONAT, bearbeiter: "Kraftstoff" });
    expect(v.betrag).toBe(10);

    await zu();
    await expect(kraftstoffRepository.lohnabzugBestaetigen({
      id: v.id, bearbeiter: "Lohn", monat: MONAT }),
      "c'est la seule écriture du module qui coupe un salaire")
      .rejects.toThrow(new RegExp(MONAT));
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).saldo,
      "le refus n'a rien écrit : la dette est intacte").toBe(-10);
    await auf();

    const b = await kraftstoffRepository.lohnabzugBestaetigen({
      id: v.id, bearbeiter: "Lohn", monat: MONAT });
    expect(b.lohnabzug.status).toBe("bestaetigt");
    expect(b.saldo, "confirmée, la retenue remet le compte à zéro").toBe(0);
  });

  it("LE DOUTE NE REFUSE JAMAIS : une demande sans date lisible passe", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, betragVorschlag: 20 });
    // On fabrique la panne : la demande perd sa date de dépôt.
    MEM["state:fuelreq"] = { ...MEM["state:fuelreq"],
      anfragen: MEM["state:fuelreq"].anfragen.map((x) => (x.id === a.id ? { ...x, createdAt: "" } : x)) };
    await zu();
    const r = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 20, notiz: "ok", bearbeiter: "Kraftstoff" });
    expect(r.betragFreigegeben,
      "bloquer sur une panne de lecture, ce serait retenir un remboursement de frais réels").toBe(20);
  });
});

// ------------------------------------------------------------
//  ② LA CORBEILLE DU TANKBELEG
// ------------------------------------------------------------
describe("ARGENT — un Tankbeleg retiré va au Papierkorb, il ne meurt pas", () => {
  const direkt = () => kraftstoffRepository.tankbelegDirektAnlegen({
    dateiId: "f-direkt", belegBetrag: 88, note: "Rechnung Büro", akteur: "Kraftstoff-Manager" });

  it("la pièce sort des listes, reste lisible au Papierkorb, et revient", async () => {
    const { beleg } = await direkt();
    await kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: beleg.id, grund: "sieht nach Doppel aus", akteur: "Kraftstoff-Manager" });

    const lt = await kraftstoffRepository.leitstand();
    expect(lt.tankbelegPapierkorb.map((b) => b.id),
      "la pièce n'est pas détruite : elle attend au Papierkorb").toContain(beleg.id);
    expect(lt.tankbelegPapierkorb[0].belegBetrag,
      "…avec son montant, sa note et sa photo — la preuve reste lisible").toBe(88);
    expect(await kraftstoffRepository.tankbelegPapierkorb(),
      "la corbeille a aussi sa propre porte de lecture").toHaveLength(1);

    const zurueck = await kraftstoffRepository.tankbelegWiederherstellen({
      belegId: beleg.id, grund: MOTIF, ...KF });
    expect(zurueck.geloescht).toBe(false);
    expect(zurueck.belegBetrag, "elle revient TELLE QUELLE").toBe(88);
    expect((await kraftstoffRepository.leitstand()).tankbelegPapierkorb,
      "…et le Papierkorb est vide").toHaveLength(0);
  });

  it("un Tankbeleg au Papierkorb disparaît des DEUX modèles de lecture", async () => {
    const { belegId, anfrageId } = await bisBeleg();
    // On marque la pièce d'une Anfrage comme retirée (même chemin de magasin).
    MEM["state:fuelreq"] = { ...MEM["state:fuelreq"],
      belege: MEM["state:fuelreq"].belege.map((b) =>
        (b.id === belegId ? { ...b, geloescht: true, deletedAt: new Date().toISOString() } : b)) };
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(u.anfragen.find((a) => a.id === anfrageId).beleg,
      "côté Mitarbeiter, une pièce retirée ne revient pas par la porte de lecture").toBeNull();
    const lt = await kraftstoffRepository.leitstand();
    expect(lt.anfragen.find((a) => a.id === anfrageId).beleg,
      "…ni côté gestionnaire").toBeNull();
  });

  it("SANS DROIT, SANS MOTIF, MOIS CLOS, PAS DANS LA CORBEILLE — les quatre refus", async () => {
    const { beleg } = await direkt();
    await kraftstoffRepository.tankbelegDirektLoeschen({ belegId: beleg.id, grund: MOTIF });

    for (const rolle of ["mitarbeiter", "material", "statistiker"])
      await expect(kraftstoffRepository.tankbelegWiederherstellen({
        belegId: beleg.id, grund: MOTIF, bearbeiter: "X", rolle }),
        "le bouton peut se cacher, le magasin doit refuser")
        .rejects.toThrow(/Kraftstoff-Manager/);

    await expect(kraftstoffRepository.tankbelegWiederherstellen({
      belegId: beleg.id, grund: "   ", ...KF }))
      .rejects.toThrow(/Grund ist Pflicht/);

    await zu();
    await expect(kraftstoffRepository.tankbelegWiederherstellen({
      belegId: beleg.id, grund: MOTIF, ...KF }),
      "une pièce comptable qui rentre change une somme — pas dans un mois arrêté")
      .rejects.toThrow(new RegExp(MONAT));
    await auf();

    await kraftstoffRepository.tankbelegWiederherstellen({ belegId: beleg.id, grund: MOTIF, ...KF });
    await expect(kraftstoffRepository.tankbelegWiederherstellen({
      belegId: beleg.id, grund: MOTIF, ...KF }))
      .rejects.toThrow(/Papierkorb/);
  });

  it("LA TRACE ET LA CLOCHE : le Verlauf porte avant/après, motif et auteur", async () => {
    const { beleg } = await direkt();
    await kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: beleg.id, grund: "sieht nach Doppel aus", akteur: "Kraftstoff-Manager" });
    await kraftstoffRepository.tankbelegWiederherstellen({ belegId: beleg.id, grund: MOTIF, ...KF });

    const weg = await spur("tankbeleg_geloescht");
    expect(weg.details.papierkorb, "le journal dit OÙ retrouver la pièce").toBe(true);

    const e = await spur("tankbeleg_wiederhergestellt");
    expect(e, "n°158 : aucun acte sans trace").toBeTruthy();
    expect(e.vorher).toBe("geloescht");
    expect(e.nachher).toBe("eingereicht");
    expect(e.grund).toBe(MOTIF);
    expect(e.akteur).toBe("Kraftstoff-Manager");

    const glocke = (await beimKf()).find((n) => n.typ === "tankbeleg_wiederhergestellt");
    expect(glocke, "celui dont la file regagne une pièce l'apprend").toBeTruthy();
    expect(glocke.text).toContain(MOTIF);
  });
});

// ------------------------------------------------------------
//  L'ÉCRAN : le bouton existe pour le rôle, il n'existe pour personne d'autre
// ------------------------------------------------------------
describe("ÉCRAN — LeitstandBelege montre le Papierkorb et son bouton de retour", () => {
  const rendre = async (drole) => {
    const lt = await kraftstoffRepository.leitstand();
    return renderToStaticMarkup(createElement(LeitstandBelege, {
      lt: { ...lt, tankbelegWiederherstellen: async () => {} },
      wer: "Kraftstoff-Manager", toast: null, drole,
    }));
  };

  it("le Kraftstoff-Manager voit la pièce retirée et « Tankbeleg wiederherstellen »", async () => {
    const { beleg } = await kraftstoffRepository.tankbelegDirektAnlegen({
      dateiId: "f-direkt", belegBetrag: 88, note: "Rechnung Büro", akteur: "Kraftstoff-Manager" });
    await kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: beleg.id, grund: "sieht nach Doppel aus", akteur: "Kraftstoff-Manager" });

    const html = await rendre("kraftstoff");
    expect(html, "la corbeille est À L'ÉCRAN — une corbeille qu'on va chercher ailleurs est un tiroir fermé")
      .toContain("PAPIERKORB");
    expect(html).toContain("Tankbeleg wiederherstellen");
    expect(html, "…avec le montant de la pièce, pour qu'on sache ce qu'on ramène").toContain("88");

    for (const drole of ["mitarbeiter", "material", "statistiker"])
      expect(await rendre(drole), `le bouton n'existe pas pour ${drole}`)
        .not.toContain("Tankbeleg wiederherstellen");
  });

  it("sans rien au Papierkorb, la section ne s'affiche pas", async () => {
    await kraftstoffRepository.tankbelegDirektAnlegen({
      dateiId: "f-direkt", belegBetrag: 88, akteur: "Kraftstoff-Manager" });
    expect(await rendre("kraftstoff")).not.toContain("PAPIERKORB");
  });
});
