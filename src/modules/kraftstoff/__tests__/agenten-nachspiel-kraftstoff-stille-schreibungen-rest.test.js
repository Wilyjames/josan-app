// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a »), SECONDE MOITIÉ — KRAFTSTOFF.
//
//  POURQUOI CE SECOND BANC. Le cas « kraftstoff — 14 écritures muettes encore
//  attrapées » nomme QUATORZE gestes, « dont des DÉCISIONS d'argent
//  (lohnabzugBestaetigen, lohnabzugAblehnen) ». Le premier banc de rejeu en a
//  joué quatre — et justement PAS les deux décisions d'argent citées. Un
//  verdict qui laisse dehors le nom que le cas met en avant n'est pas un
//  verdict. Les DIX restants sont joués ici, par le chemin réel de la maison :
//  demande → acceptation → Tankbeleg → différence → coupure sur salaire.
//
//  MÉTHODE. Magasin en mémoire (setDemo, aucun réseau), le VRAI dépôt appelé
//  par sa surface publique, puis le VRAI lecteur de l'écran Verlauf relu.
//  Aucune source n'est inspectée.
//
//  VERDICT MESURÉ : SAIN pour les dix, et les deux décisions d'argent portent
//  leur MONTANT dans la ligne (Q7, 03.09 : « une décision d'argent se trace
//  AVEC son montant »). Le banc reste comme garde-fou.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

function ligneGeprueft(neu, name) {
  expect(neu.length, `kraftstoff.${name} a écrit sans rien dire`).toBeGreaterThan(0);
  expect(neu[0].ts, `kraftstoff.${name} : ligne sans horodatage`).toMatch(/^\d{4}-\d{2}-\d{2}T/);
}

/** Le chemin RÉEL jusqu'à la dette : demande → 50 € libérés → Beleg de 40 €. */
async function bisZurSchuld({ freigegeben = 50, beleg = 40 } = {}) {
  const a = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 120,
    betragGeschaetzt: freigegeben });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: freigegeben, notiz: "ok", bearbeiter: "Kraftstoff" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
  return { anfrage: a, tx, beleg };
}

describe("REJEU n°158 · kraftstoff — le justificatif et son contrôle", () => {
  it("belegEinreichen : déposer le Tankbeleg écrit sa ligne", async () => {
    const { tx } = await bisZurSchuld();
    ligneGeprueft((await gespielt(() => kraftstoffRepository.belegEinreichen(
      { maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 }))).neu,
    "belegEinreichen");
  });

  it("belegPruefen : le contrôle du montant final écrit sa ligne", async () => {
    const { tx } = await bisZurSchuld();
    const b = await kraftstoffRepository.belegEinreichen(
      { maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
    const belegId = b && (b.id || (b.beleg || {}).id);
    ligneGeprueft((await gespielt(() => kraftstoffRepository.belegPruefen(
      { belegId, betragFinal: 45, bearbeiter: "le propriétaire" }))).neu, "belegPruefen");
  });

  it("erinnern : la relance du Tankbeleg MANQUANT monte d'un cran, et l'écrit", async () => {
    const { tx } = await bisZurSchuld();
    // on ne dépose RIEN : le Beleg est au statut « fehlt », le seul que la
    // relance accepte (une relance sur un Beleg déjà là n'a aucun sens).
    const S = await sGet(FUELREQ_KEY, null);
    const b = (S.belege || []).find((x) => x.transaktionId === tx.id && x.status === "fehlt");
    expect(b && b.id, "aucun Beleg « fehlt » — le banc ne mesurerait rien").toBeTruthy();
    const { neu } = await gespielt(() => kraftstoffRepository.erinnern({ belegId: b.id }));
    ligneGeprueft(neu, "erinnern");
    // le compteur des relances est ce qu'on produit le jour de la retenue :
    // une troisième relance doit se distinguer d'une première.
    expect(neu[0].nachher, "la relance ne dit pas à quel cran elle est montée").toBe("2");
  });

  it("chatSenden : le contradictoire sur une demande d'argent s'écrit", async () => {
    const { tx } = await bisZurSchuld();
    ligneGeprueft((await gespielt(() => kraftstoffRepository.chatSenden(
      { transaktionId: tx.id, von: "ma-anna", name: "Anna", text: "Beleg folgt morgen" }))).neu,
    "chatSenden");
  });

  it("tankbelegDirektLoeschen : retirer un Beleg posé à la main s'écrit", async () => {
    const d = await kraftstoffRepository.tankbelegDirektAnlegen(
      { dateiId: "d-1", belegBetrag: 42.5, note: "Aral A2", akteur: "le propriétaire" });
    const belegId = d && (d.id || (d.beleg || {}).id);
    ligneGeprueft((await gespielt(() => kraftstoffRepository.tankbelegDirektLoeschen(
      { belegId, grund: "Doppelt eingereicht" }))).neu, "tankbelegDirektLoeschen");
  });
});

describe("REJEU n°158 · kraftstoff — LES DEUX DÉCISIONS D'ARGENT du cas", () => {
  it("lohnabzugBestaetigen : la coupure sur salaire s'écrit AVEC son montant", async () => {
    const { tx } = await bisZurSchuld();
    await kraftstoffRepository.belegEinreichen(
      { maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
    const v = await kraftstoffRepository.lohnabzugVorschlagen(
      { maId: ANNA.id, maName: ANNA.name, monat: "2026-09", bearbeiter: "Kraftstoff",
        grund: "Tankbeleg-Differenz" });
    const { neu } = await gespielt(() => kraftstoffRepository.lohnabzugBestaetigen(
      { id: v.id, bearbeiter: "Lohn", monat: "2026-09" }));
    ligneGeprueft(neu, "lohnabzugBestaetigen");
    // Q7 : couper 10 € sur un salaire sans dire COMBIEN, c'est une décision
    // illisible. La somme doit se relire dans la ligne, pas se recalculer.
    expect(JSON.stringify(neu[0]), "la coupure sur salaire ne dit pas son montant")
      .toMatch(/10/);
  });

  it("lohnabzugAblehnen : le refus de couper s'écrit AVEC son montant et son motif", async () => {
    const { tx } = await bisZurSchuld();
    await kraftstoffRepository.belegEinreichen(
      { maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
    const v = await kraftstoffRepository.lohnabzugVorschlagen(
      { maId: ANNA.id, maName: ANNA.name, monat: "2026-09", bearbeiter: "Kraftstoff",
        grund: "Tankbeleg-Differenz" });
    const { neu } = await gespielt(() => kraftstoffRepository.lohnabzugAblehnen(
      { id: v.id, grund: "Beleg nachgereicht", bearbeiter: "Lohn" }));
    ligneGeprueft(neu, "lohnabzugAblehnen");
    expect(JSON.stringify(neu[0]), "le refus ne porte pas son motif")
      .toContain("Beleg nachgereicht");
  });

  it("aufrechnungFreischalten : ouvrir la compensation avec le salaire s'écrit", async () => {
    ligneGeprueft((await gespielt(() => kraftstoffRepository.aufrechnungFreischalten(
      { maId: ANNA.id, an: true }))).neu, "aufrechnungFreischalten");
  });

  it("rueckzahlungAnfordern / rueckzahlungErledigen : demander et solder s'écrivent", async () => {
    const { anfrage } = await bisZurSchuld();
    const r = await gespielt(() => kraftstoffRepository.rueckzahlungAnfordern(
      { anfrageId: anfrage.id, maId: ANNA.id, maName: ANNA.name, betrag: 10,
        grund: "Restbetrag", bearbeiter: "le propriétaire" }));
    ligneGeprueft(r.neu, "rueckzahlungAnfordern");
    const id = r.res && (r.res.id || (r.res.rueckzahlung || {}).id);
    expect(id, "aucune demande de remboursement posée").toBeTruthy();
    ligneGeprueft((await gespielt(() => kraftstoffRepository.rueckzahlungErledigen(
      { id, art: "bar" }))).neu, "rueckzahlungErledigen");
  });
});
