// ============================================================
//  03.09.2026 · SPUR · KRAFTSTOFF — LES HUIT ECRITURES QUI NE DISAIENT RIEN.
//
//  CE QUI L A FAIT NAITRE. La garde n°158 (« kein Akt ohne Spur ») tolerait
//  QUATORZE noms dans ce module par sa liste BEKANNT. Quatre d entre eux ont
//  ete rendus au journal le matin meme — les decisions d ARGENT du
//  gestionnaire (belegPruefen, lohnabzugBestaetigen, lohnabzugAblehnen,
//  aufrechnungFreischalten). Restait la moitie du cycle : celle du
//  MITARBEITER et celle des reclamations.
//
//  Le trou etait dissymetrique, et c est ce qui le rend grave. Le journal
//  savait dire qu une retenue sur salaire avait ete CONFIRMEE, jamais qu elle
//  avait ete DEMANDEE. Il savait qu un Tankbeleg direct avait ete SUPPRIME
//  (trace posee le meme matin), jamais qu il avait ete CREE. Il savait qu un
//  Beleg avait ete CONTROLE, jamais qu il etait ARRIVE — donc jamais d ou
//  venait la difference portee au compte de l homme. Un dossier dont on ne
//  lit que les verdicts n est pas relisable : on ne peut pas contester ce
//  dont on ne retrouve pas l origine.
//
//  CE QUI EST MESURE ICI. Le chemin REEL du module, sans mock du journal :
//  demande → freigabe → relance → Beleg → dette → proposition de retenue,
//  puis le fil de discussion, le Tankbeleg autonome du Postfach et le cycle
//  Rueckzahlung. Chaque acte doit laisser SA ligne au Verlauf universel, avec
//  domaene / aktion / ref, l ancien et le nouvel etat, et — decision Q7 du
//  03.09 — le MONTANT des que de l argent est en jeu.
//
//  REFERENCE : le cahier §1 cite par lib/verlauf.js — « chaque operation doit
//  apparaitre dans un Verlauf clair avec : date complete ; heure ;
//  utilisateur ayant effectue l action ; ancien et nouveau statut ». Jamais
//  l implementation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
// le VRAI journal et son lecteur d ecran — non mockes.
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

/** Le lecteur REEL de l ecran Verlauf, filtre sur le domaine du module. */
const journal = () => verlaufListe("kraftstoff");
const eintragVon = async (aktion, ref = null) =>
  (await journal()).find((e) => e.aktion === aktion && (ref == null || e.ref === ref)) || null;

/** La forme canonique exigee par le cahier §1 (meme controle qu au n°158). */
function formGeprueft(e, aktion) {
  expect(e, `aucune entree « ${aktion} » au Verlauf`).toBeTruthy();
  expect(e.domaene, "le domaine du module").toBe("kraftstoff");
  expect(e.aktion).toBe(aktion);
  expect(e.ts, "sans horodatage").toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(e.akteur, "sans auteur").toBe("le propriétaire");
  expect(e.rolle, "sans role — le cahier exige utilisateur ET role").toBe("Administrator");
  expect(e.ref, "sans reference d objet").toBeTruthy();
}

/** Le chemin reel jusqu au Beleg manquant : demande 61,63 € → 50,00 € verses. */
async function bisZumFehlendenBeleg() {
  const anfrage = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Hbf", betragVorschlag: 61.63 });
  await kraftstoffRepository.annehmen({
    anfrageId: anfrage.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff-Manager" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const gelesen = u.anfragen.find((x) => x.id === anfrage.id);
  return { anfrage, tx: gelesen.transaktion, beleg: gelesen.beleg };
}

/** …et jusqu a la dette : Beleg de 40,00 € contre 50,00 € envoyes. */
async function bisZurSchuld() {
  const { anfrage, tx, beleg } = await bisZumFehlendenBeleg();
  await kraftstoffRepository.belegEinreichen({
    maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
  return { anfrage, tx, beleg };
}

// ------------------------------------------------------------
//  LE MITARBEITER — ce qui OUVRE le dossier d argent.
// ------------------------------------------------------------
describe("SPUR · kraftstoff — le geste du Mitarbeiter laisse sa ligne", () => {
  it("einreichen : la demande s inscrit avec son Vorschlag, sa Baustelle et son homme", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Hbf", betragVorschlag: 61.63,
      schichtInfo: { baustelle: "Speyer Hbf" } });

    const e = await eintragVon("anfrage_eingereicht", a.id);
    formGeprueft(e, "anfrage_eingereicht");
    expect(e.nachher, "le statut d ouverture").toBe("eingereicht");
    expect(e.details.mitarbeiter, "on ne sait pas de qui on parle").toBe(ANNA.name);
    // Q7 : une demande d argent se relit AVEC son montant.
    expect(e.details.betrag, "le Vorschlag manque — la demande est illisible").toBe("61,63 €");
    expect(e.details.baustelle).toBe("Speyer Hbf");
  });

  it("belegEinreichen : le justificatif dit son montant, celui envoye et la DIFFERENCE portee au compte",
    async () => {
      const { tx, beleg } = await bisZumFehlendenBeleg();
      await kraftstoffRepository.belegEinreichen({
        maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });

      const e = await eintragVon("tankbeleg_eingereicht", beleg.id);
      formGeprueft(e, "tankbeleg_eingereicht");
      expect(e.vorher, "l etat d avant — le Beleg manquait").toBe("fehlt");
      expect(e.nachher).toBe("eingereicht");
      expect(e.details.betrag).toBe("40,00 €");
      expect(e.details.gesendet).toBe("50,00 €");
      // C EST ICI que naît la dette de 10 € que la retenue sur salaire soldera.
      expect(e.details.differenz, "l ecart porte au konto n est pas dit").toBe("-10,00 €");
      expect(e.dateien, "le justificatif n est pas rattache").toContain("f-beleg");
    });

  it("tankbelegDirektAnlegen : le Tankbeleg autonome du Postfach s inscrit a sa CREATION",
    async () => {
      const { beleg } = await kraftstoffRepository.tankbelegDirektAnlegen({
        dateiId: "f-postfach", belegBetrag: 88.5, note: "Aral A61",
        akteur: "le propriétaire", von: "2026-09-01", bis: "2026-09-02" });

      const e = await eintragVon("tankbeleg_direkt_angelegt", beleg.id);
      formGeprueft(e, "tankbeleg_direkt_angelegt");
      expect(e.vorher, "rien n existait avant").toBeNull();
      expect(e.nachher).toBe("eingereicht");
      expect(e.details.betrag).toBe("88,50 €");
      expect(e.details.quelle).toBe("postfach");
      expect(e.details.wer, "qui a depose la piece").toBe("le propriétaire");
      expect(e.dateien).toContain("f-postfach");
    });
});

// ------------------------------------------------------------
//  LE GESTIONNAIRE — relancer, ecrire, demander la retenue.
// ------------------------------------------------------------
describe("SPUR · kraftstoff — la relance, le fil et la proposition de retenue", () => {
  it("erinnern : la relance MONTE d un cran, et le cran se relit", async () => {
    const { beleg } = await bisZumFehlendenBeleg();
    await kraftstoffRepository.erinnern({ belegId: beleg.id });

    const e = await eintragVon("tankbeleg_erinnert", beleg.id);
    formGeprueft(e, "tankbeleg_erinnert");
    expect(e.vorher, "le cran d avant").toBe("1");
    expect(e.nachher, "…et celui d apres — sinon la 3e relance vaut la 1re").toBe("2");
    expect(e.details.stufe).toBe(2);
    expect(e.details.betrag, "la somme dont le justificatif manque").toBe("50,00 €");
  });

  it("chatSenden : le contradictoire d une decision d argent est ancre a sa transaction",
    async () => {
      const { tx } = await bisZumFehlendenBeleg();
      await kraftstoffRepository.chatSenden({ transaktionId: tx.id, von: "kraftstoff",
        name: "le propriétaire", text: "Abweichung von 10 € — bitte den zweiten Bon nachreichen." });

      const e = await eintragVon("nachricht_gesendet", tx.id);
      formGeprueft(e, "nachricht_gesendet");
      expect(e.details.von).toBe("kraftstoff");
      expect(e.details.name).toBe("le propriétaire");
      expect(e.details.auszug, "l extrait qui dit de quoi on parlait")
        .toContain("bitte den zweiten Bon nachreichen");
      expect(e.details.mitarbeiter, "…et a qui").toBe(ANNA.id);
    });

  it("lohnabzugVorschlagen : la PROPOSITION de retenue s inscrit, avec son montant et son mois",
    async () => {
      await bisZurSchuld();
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: ANNA.id, maName: ANNA.name, monat: "2026-08",
        bearbeiter: "Kraftstoff-Manager", grund: "Tankbeleg-Differenz" });

      const e = await eintragVon("lohnabzug_vorgeschlagen", vor.id);
      formGeprueft(e, "lohnabzug_vorgeschlagen");
      expect(e.vorher).toBeNull();
      expect(e.nachher).toBe("vorgeschlagen");
      expect(e.details.mitarbeiter).toBe(ANNA.name);
      // Q7 : le montant PROPOSE — la confirmation, elle, le plafonne a la dette
      // du moment ; les deux chiffres doivent pouvoir se comparer au journal.
      expect(e.details.betrag).toBe("10,00 €");
      expect(e.details.monat).toBe("2026-08");
      expect(e.details.wer).toBe("Kraftstoff-Manager");
    });
});

// ------------------------------------------------------------
//  LA RECLAMATION — reprendre de l argent deja verse.
// ------------------------------------------------------------
describe("SPUR · kraftstoff — le cycle Rueckzahlung ne vit plus que dans une cloche", () => {
  it("rueckzahlungAnfordern : la somme reclamee EST la decision, elle s ecrit avec", async () => {
    const { anfrage } = await bisZumFehlendenBeleg();
    const r = await kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: anfrage.id, maId: ANNA.id, maName: ANNA.name,
      betrag: 24.9, grund: "Schicht entfallen", bearbeiter: "Kraftstoff-Manager" });

    const e = await eintragVon("rueckzahlung_angefordert", r.id);
    formGeprueft(e, "rueckzahlung_angefordert");
    expect(e.nachher).toBe("offen");
    expect(e.details.betrag).toBe("24,90 €");
    expect(e.details.mitarbeiter).toBe(ANNA.name);
    expect(e.details.grund).toBe("Schicht entfallen");
    expect(e.details.anfrage, "…et sur quelle demande elle porte").toBe(anfrage.id);
  });

  it("rueckzahlungErledigen : la quittance dit le montant ET la MANIERE", async () => {
    const { anfrage } = await bisZumFehlendenBeleg();
    const r = await kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: anfrage.id, maId: ANNA.id, maName: ANNA.name,
      betrag: 24.9, grund: "Schicht entfallen", bearbeiter: "Kraftstoff-Manager" });
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "mit Lohn aufgerechnet" });

    const e = await eintragVon("rueckzahlung_erledigt", r.id);
    formGeprueft(e, "rueckzahlung_erledigt");
    expect(e.vorher, "l etat d avant").toBe("offen");
    expect(e.nachher).toBe("erledigt");
    expect(e.details.betrag).toBe("24,90 €");
    // « zurueckgezahlt » (l homme a sorti l argent) et « mit Lohn aufgerechnet »
    // (on l a pris sur sa paie) ne se discutent pas de la meme facon plus tard.
    expect(e.details.art).toBe("mit Lohn aufgerechnet");
  });
});

// ------------------------------------------------------------
//  LA CHAINE — du repository au lecteur d ecran, en un seul parcours.
// ------------------------------------------------------------
describe("SPUR · kraftstoff — KETTE : un cycle complet se relit ligne a ligne", () => {
  it("un parcours demande → relance → Beleg → retenue laisse QUATRE lignes, chacune une fois",
    async () => {
      const { anfrage, tx, beleg } = await bisZumFehlendenBeleg();
      await kraftstoffRepository.erinnern({ belegId: beleg.id });
      await kraftstoffRepository.belegEinreichen({
        maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: ANNA.id, maName: ANNA.name, monat: "2026-08", bearbeiter: "Kraftstoff-Manager" });

      const log = await journal();
      for (const [aktion, ref] of [["anfrage_eingereicht", anfrage.id],
        ["tankbeleg_erinnert", beleg.id], ["tankbeleg_eingereicht", beleg.id],
        ["lohnabzug_vorgeschlagen", vor.id]]) {
        expect(log.filter((e) => e.aktion === aktion && e.ref === ref).length,
          `${aktion} : ni muette, ni ecrite deux fois`).toBe(1);
      }
      // le plus recent d abord — l ordre que l ecran affiche.
      expect(log[0].aktion).toBe("lohnabzug_vorgeschlagen");
    });

  it("les quatre decisions d ARGENT reparees le matin meme tracent toujours", async () => {
    const { tx, beleg } = await bisZumFehlendenBeleg();
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 45,
      ocrUebernommen: false, bearbeiter: "Kraftstoff-Manager" });
    await kraftstoffRepository.aufrechnungFreischalten({ maId: ANNA.id, an: true });
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: "2026-08", bearbeiter: "Kraftstoff-Manager" });
    await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohnbuchhaltung",
      monat: "2026-08" });

    for (const aktion of ["tankbeleg_geprueft", "aufrechnung_freigeschaltet", "lohnabzug_bestaetigt"])
      formGeprueft(await eintragVon(aktion), aktion);
  });
});
