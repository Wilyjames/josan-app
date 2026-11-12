// ============================================================
//  03.09.2026 · R15 · BATTERIE V10 — A1 (les droits du lieu),
//  A10 (orphelins et cascades) et A14 (le poids).
//
//  A1  : « qui demande (le Mitarbeiter pour LUI), qui accepte, qui verse,
//        qui cloture ; le Kraftstoff-Manager et ses limites ».
//  A10 : « la Schicht annulee et sa demande ; le Mitarbeiter parti et ses
//        demandes ouvertes ; le vehicule retire ».
//  A14 : « soixante-neuf demandeurs, l apercu temps reel sous charge
//        (n246 : les panneaux d accord) ».
//
//  Le poids se joue en JUSTESSE, pas en chronometre : un banc de charge
//  qui mesure des millisecondes dans une suite partagee se paie en faux
//  rouges. Ce qu on mesure ici, c est que les 69 demandeurs ne font
//  diverger AUCUNE des deux surfaces, et pas un centime.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import {
  gegenstandsloseAnfragen, gegenstandslosIndex, rueckzahlungsFaelle, schichtKoordinaten,
  betragDerAnfrage, berichtAggregat, genehmigteDesMonats, periodenKey, istGenehmigt,
} from "../logic.js";
import { kraftstoffPrognose } from "../plausibilitaet.js";

const CHEF = "Kraftstoff-Manager";
const TAG = "17.08-23.08.26";
const DO = 3;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const S = () => MEM[FUELREQ_KEY];
const anfrageVon = (maId, name, extra = {}) => ({
  maId, name, maName: name, besonderheit: true, besonderheitGrund: "Materialfahrt",
  startAdresse: "Bahnhofstr. 5, 67346 Speyer",
  zielAdresse: "Hauptstr. 12, 68159 Mannheim",
  betragVorschlag: 10, ...extra,
});

/** Une semaine du plan, dans la forme que `gegenstandsloseAnfragen` lit. */
function woche({ status = "", name = "Timon Ruf" } = {}) {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[DO] = "P-R15-BAU";
  b.days[DO].uhrzeit = "09:00-17:00";
  if (status) b.days[DO].status = status;
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[DO].gemeldet = name;
  return { tag: TAG, monday: "2026-08-17", blocks: [b] };
}
const SCHICHT_ID = `${TAG}_0_${DO}_0`;

// ------------------------------------------------------------
//  A1 · LES DROITS DU LIEU
// ------------------------------------------------------------
describe("R15 · A1 — qui demande, qui accepte, qui verse, qui cloture", () => {
  it("le Mitarbeiter ne voit QUE ses demandes, son compte, ses fils et ses retenues", async () => {
    const a1 = await kraftstoffRepository.einreichen(anfrageVon("P-A", "Anna"));
    const a2 = await kraftstoffRepository.einreichen(anfrageVon("P-B", "Bruno"));
    const txA = await kraftstoffRepository.annehmen({
      anfrageId: a1.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: CHEF });
    const txB = await kraftstoffRepository.annehmen({
      anfrageId: a2.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: CHEF });
    await kraftstoffRepository.belegEinreichen({ maId: "P-A", transaktionId: txA.transaktionId, dateiId: "d", belegBetrag: 6 });
    await kraftstoffRepository.belegEinreichen({ maId: "P-B", transaktionId: txB.transaktionId, dateiId: "d-b", belegBetrag: 4 });   // 27.10.2026 (R3.2) : deux salariés ne déposent pas le MÊME fichier — un fichier commun est désormais refusé comme doublon
    await kraftstoffRepository.chatSenden({ transaktionId: txB.transaktionId, von: "dispo", name: CHEF, text: "nur fuer Bruno" });

    const anna = await kraftstoffRepository.uebersicht("P-A");
    expect(anna.anfragen.map((x) => x.maId)).toEqual(["P-A"]);
    expect(anna.bewegungen.every((b) => b.maId === "P-A")).toBe(true);
    expect(anna.saldo, "le solde d Anna, pas celui de tout le monde").toBe(-4);
    expect(anna.chats, "le fil de Bruno chez Anna").toHaveLength(0);
    // le gestionnaire, lui, voit TOUT — c est sa fonction
    const l = await kraftstoffRepository.leitstand();
    expect(l.anfragen).toHaveLength(2);
    expect(l.konten).toBeTruthy();
  });

  it("une demande SANS Mitarbeiter est refusee : un virement sans destinataire n existe pas", async () => {
    await expect(kraftstoffRepository.einreichen({ betragVorschlag: 10 }))
      .rejects.toThrow(/ohne Mitarbeiter/);
    await expect(kraftstoffRepository.einreichen({ maId: "  ", name: "", betragVorschlag: 10 }))
      .rejects.toThrow(/ohne Mitarbeiter/);
    expect(S(), "un refus n a pas ouvert le magasin").toBeUndefined();
  });

  it("le Belegverlust n est enregistrable que par le Tank-Manager — pas par un autre profil", async () => {
    const a = await kraftstoffRepository.einreichen(anfrageVon("P-A", "Anna"));
    const tx = await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: CHEF });
    await expect(kraftstoffRepository.belegverlustErfassen(
      { transaktionId: tx.transaktionId, grund: "Beleg verloren" }, "Statistiker", "statistiker"))
      .rejects.toThrow();
    expect(S().belegverluste, "un profil sans droit a ferme la chasse au Beleg").toHaveLength(0);
    // le Tank-Manager, lui, peut — et sa perte est TRACEE avec son motif
    const e = await kraftstoffRepository.belegverlustErfassen(
      { transaktionId: tx.transaktionId, grund: "Beleg im Regen zerstoert" }, CHEF, "kraftstoff");
    expect(e.grund).toBe("Beleg im Regen zerstoert");
    expect(S().anfragen.find((x) => x.id === a.id).belegVerlust).toBe(true);
    // … et il ne peut pas non plus le faire SANS motif
    const b = await kraftstoffRepository.einreichen(anfrageVon("P-C", "Clara"));
    const txC = await kraftstoffRepository.annehmen({
      anfrageId: b.id, betragFreigegeben: 10, notiz: "ok", bearbeiter: CHEF });
    await expect(kraftstoffRepository.belegverlustErfassen(
      { transaktionId: txC.transaktionId, grund: "" }, CHEF, "kraftstoff"))
      .rejects.toThrow(/Grund ist Pflicht/);
  });

  it("la lecture du Fuhrpark est une LECTURE : le module ne fabrique aucun vehicule", async () => {
    // Entree 23 : le vehicule appartient a R12 ; ici on ne fait que le lire.
    const avant = JSON.stringify(MEM);
    const f = await kraftstoffRepository.fahrzeuge();
    expect(Array.isArray(f)).toBe(true);
    // la lecture peut semer la demo du Fuhrpark, mais elle n ecrit RIEN dans
    // le magasin des demandes de carburant.
    expect(MEM[FUELREQ_KEY], "une lecture de vehicules a ouvert le magasin des demandes")
      .toBe(JSON.parse(avant)[FUELREQ_KEY]);
  });
});

// ------------------------------------------------------------
//  A10 · ORPHELINS ET CASCADES
// ------------------------------------------------------------
describe("R15 · A10 — orphelins et cascades", () => {
  it("la Schicht ANNULEE rend sa demande encore ouverte SANS OBJET, avec son motif", async () => {
    const a = await kraftstoffRepository.einreichen(
      anfrageVon("P-A", "Timon Ruf", { besonderheit: false, besonderheitGrund: "", schichtId: SCHICHT_ID }));
    const weeks = [woche({ status: "Storniert" })];
    const faelle = gegenstandsloseAnfragen({ anfragen: [a], weeks });
    expect(faelle).toHaveLength(1);
    expect(faelle[0].grund).toBe("storniert");
    expect(faelle[0].grundLabel, "le motif se DIT, il n est pas qu un code").toBeTruthy();
    // la carte de decision de la Dispo le lit par son index
    expect(gegenstandslosIndex({ anfragen: [a], weeks }).get(a.id).grund).toBe("storniert");
    // et le magasin ne l a PAS effacee en douce : elle est montree, puis refusee
    expect((await kraftstoffRepository.uebersicht("P-A")).anfragen).toHaveLength(1);
  });

  it("le MITARBEITER PARTI : sa demande ouverte devient sans objet, elle ne s evapore pas", async () => {
    const a = await kraftstoffRepository.einreichen(
      anfrageVon("P-A", "Timon Ruf", { besonderheit: false, besonderheitGrund: "", schichtId: SCHICHT_ID }));
    // son nom a disparu du plan (depart de l entreprise, remplacement)
    const fort = gegenstandsloseAnfragen({ anfragen: [a], weeks: [woche({ name: "" })] });
    expect(fort.map((x) => x.grund)).toEqual(["nicht_erschienen"]);
    // remplace par un autre : meme verdict, la demande n appartient plus a la Schicht
    const ersetzt = gegenstandsloseAnfragen({ anfragen: [a], weeks: [woche({ name: "Bruno Neu" })] });
    expect(ersetzt.map((x) => x.grund)).toEqual(["nicht_erschienen"]);
    // le Kasten entierement supprime : la demande est orpheline, elle est NOMMEE
    const w = woche(); w.blocks = [];
    expect(gegenstandsloseAnfragen({ anfragen: [a], weeks: [w] }).map((x) => x.grund)).toEqual(["geloescht"]);
  });

  it("l ARGENT DEJA PARTI sur une Schicht annulee devient un cas de remboursement chiffre", async () => {
    const a = await kraftstoffRepository.einreichen(
      anfrageVon("P-A", "Timon Ruf", { besonderheit: false, besonderheitGrund: "", schichtId: SCHICHT_ID, betragVorschlag: 24 }));
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 24, notiz: "ok", bearbeiter: CHEF });
    const angenommen = S().anfragen.find((x) => x.id === a.id);
    const weeks = [woche({ status: "Storniert" })];
    // une demande deja payee sort de « gegenstandslos » (l argent est parti)…
    expect(gegenstandsloseAnfragen({ anfragen: [angenommen], weeks })).toHaveLength(0);
    // … et entre dans la file des remboursements, AVEC son montant exact
    const faelle = rueckzahlungsFaelle({ anfragen: [angenommen], weeks });
    expect(faelle).toHaveLength(1);
    expect(faelle[0].grund).toBe("storniert");
    expect(faelle[0].betrag).toBe(24);
    // aucun euro ne tombe entre les deux files : l une ou l autre, jamais aucune
    expect(betragDerAnfrage(angenommen)).toBe(24);
  });

  it("une demande dont la SEMAINE n est pas chargee n est jamais jugee a l aveugle", () => {
    const a = { id: "x", status: "eingereicht", name: "Timon Ruf", schichtId: "01.01-07.01.99_0_0_0" };
    expect(gegenstandsloseAnfragen({ anfragen: [a], weeks: [woche()] })).toHaveLength(0);
    expect(rueckzahlungsFaelle({ anfragen: [{ ...a, status: "angenommen", betragFreigegeben: 5 }], weeks: [woche()] }))
      .toHaveLength(0);
    // et un schichtId illisible ne fabrique pas de coordonnees fantomes
    expect(schichtKoordinaten("n importe quoi")).toBe(null);
  });

  it("le VEHICULE RETIRE ne fait disparaitre ni la demande ni son argent", async () => {
    const a = await kraftstoffRepository.einreichen(anfrageVon("P-A", "Anna", { fahrzeugId: "DA-XX 9999" }));
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 15, notiz: "ok", bearbeiter: CHEF });
    // le vehicule n existe plus au Fuhrpark (frontiere R12) : la demande reste
    const fahrzeuge = await kraftstoffRepository.fahrzeuge();
    expect(fahrzeuge.some((f) => (f.id || f.kennzeichen) === "DA-XX 9999"),
      "le vehicule du scenario ne doit PAS exister au Fuhrpark").toBe(false);
    const l = await kraftstoffRepository.leitstand();
    const x = l.anfragen.find((y) => y.id === a.id);
    expect(x, "la demande a disparu avec son vehicule").toBeTruthy();
    expect(betragDerAnfrage(x), "l argent verse s est evapore avec le vehicule").toBe(15);
    expect(kraftstoffPrognose([x], {}).teuersteFahrzeuge.map((f) => f.name)).toContain("DA-XX 9999");
  });
});

// ------------------------------------------------------------
//  A14 · LE POIDS
// ------------------------------------------------------------
describe("R15 · A14 — soixante-neuf demandeurs, et les panneaux restent d accord", () => {
  it("69 demandeurs, 138 demandes : pas un centime perdu, les deux surfaces disent le meme mois", async () => {
    const monat = periodenKey(new Date().toISOString(), "monat");
    let erwartet = 0;
    for (let i = 0; i < 69; i++) {
      const maId = `P-${String(i).padStart(3, "0")}`;
      for (const cents of [1237, 861]) {          // 12,37 € et 8,61 €
        const a = await kraftstoffRepository.einreichen(
          anfrageVon(maId, `MA ${i}`, { betragVorschlag: cents / 100,
            schichtInfo: { baustelle: `BAU-${i % 7}` }, fahrzeugId: `DA-AB ${1000 + (i % 5)}` }));
        await kraftstoffRepository.annehmen({
          anfrageId: a.id, betragFreigegeben: cents / 100, notiz: "ok", bearbeiter: CHEF });
        erwartet += cents;
      }
    }
    const l = await kraftstoffRepository.leitstand();
    expect(l.anfragen).toHaveLength(138);
    expect(l.anfragen.every((a) => a.transaktion && a.beleg),
      "sous charge, une demande acceptee a perdu sa transaction ou son Tankbeleg").toBe(true);

    // ① la somme au CENTIME, sans derive flottante
    const summeCent = l.anfragen.reduce((s, a) => s + Math.round(betragDerAnfrage(a) * 100), 0);
    expect(summeCent).toBe(erwartet);

    // ② n246 — LES DEUX PANNEAUX DU MEME ECRAN. La prevision du mois et le
    //    Bericht du mois doivent annoncer le MEME argent sous charge.
    const desMonats = genehmigteDesMonats(l.anfragen, monat);
    expect(desMonats, "des demandes acceptees sont tombees hors du mois").toHaveLength(138);
    const prognose = kraftstoffPrognose(desMonats, { budget: 0 });
    const agg = berichtAggregat(l.anfragen, "monat");
    const zeile = agg.zeilen.find((z) => z.key === monat);
    expect(zeile, "le Bericht du mois ne trouve pas le mois des 69").toBeTruthy();
    expect(agg.zeilen, "138 demandes du meme mois se sont eparpillees sur plusieurs cles").toHaveLength(1);
    expect(Math.round(prognose.bisher * 100),
      "la prevision et le Bericht ne disent pas le meme argent")
      .toBe(Math.round(zeile.gesamtFreigegeben * 100));
    expect(Math.round(prognose.bisher * 100)).toBe(erwartet);

    // ③ chaque demandeur retrouve SON compte, et rien d autre
    const uebersicht = await kraftstoffRepository.uebersicht("P-042");
    expect(uebersicht.anfragen).toHaveLength(2);
    expect(uebersicht.anfragen.every((a) => a.maId === "P-042")).toBe(true);
    expect(uebersicht.saldo, "personne ne doit rien avant le Tankbeleg").toBe(0);

    // ④ tous les statuts restent nommes : rien ne finit dans un etat inconnu
    expect(l.anfragen.every((a) => istGenehmigt(a.status))).toBe(true);
  }, 60000);
});
