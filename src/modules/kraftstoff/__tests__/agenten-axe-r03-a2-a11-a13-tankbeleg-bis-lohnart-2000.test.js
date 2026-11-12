// ============================================================
//  AGENT R03 · 03.09.2026 — LA BATTERIE EN MACHINE, RUBRIQUES A2 / A11 / A13.
//
//  DOSSIER : docs/AUTOPILOT/V10/DOSSIERS/R03.md — « Abzuege et avances ».
//
//  A2 · UN CHIFFRE SUIVI DE BOUT EN BOUT : « une difference de Tankbeleg
//  suivie : le ticket, la difference, la dette, la retenue au Lohn, la ligne
//  2000 du DATEV, le solde a zero (entree 24) ». Le chiffre qu'on suit ici est
//  10,00 EUR : 50,00 EUR verses contre un Beleg de 40,00 EUR. Il n'est jamais
//  re-saisi a la main entre deux portes — chaque etape LIT ce que la
//  precedente a ecrit dans le magasin.
//
//  A11 · L'ARGENT : « chaque euro retenu a sa ligne, chaque ligne son euro, et
//  la porte DATEV 2000 (R1) lit exactement ce qui est ne ici ». La frontiere
//  R1 se prouve donc DE CE COTE : ce qui naît au module Kraftstoff (le
//  Lohnabzug bestaetigt) est relu par `abzuegeJeMitarbeiter` puis publie par
//  `datevZeilen` sous la Lohnart 2000, en NEGATIF.
//
//  A13 · LA TRACE : « qui a accorde, qui a reconnu, qui a solde, sur quelle
//  regle ; l'etalon n278 garde : pas un euro sans ligne de journal ». Le
//  journal joue est le VRAI (`lib/verlauf.js`), non mocke.
//
//  ENTREE 24 DU WORTLAUT, VERBATIM (docs/ANFORDERUNGEN-WORTLAUT.md l.309-320) :
//  « LA DIFFÉRENCE DU TANKBELEG SE SOLDE, ET LA DETTE SE REMET À ZÉRO. […]
//    SI LE LOHN-MANAGER LE CONFIRME COMME COUPURE, LE MONTANT EST ZURÜCKGESETZT
//    — le compte carburant du Mitarbeiter revient à zéro, et la trace dit qui a
//    confirmé et quand. »
//
//  Magasin en memoire (MEM/DEMO), portes reelles du module.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository } from "../repository.js";
import { saldoAus } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";
// FRONTIERE R1 — la porte DATEV. Lue, jamais ecrite par cet agent.
import { berechneLohnMonat, abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen }
  from "../../lohn/logic.js";
import { namensSchluessel } from "../../../lib/format.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const MONAT = "2026-08";

const SD = {
  mitarbeiter: [{ id: ANNA.id, name: ANNA.name, personalnr: "P-4711", datevPersonalnr: "4711",   // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
    steuerklasse: 1, vertrag: "vollzeit_168" }],
  loehne: { [ANNA.id]: { std: 20 } },
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const journal = () => verlaufListe("kraftstoff");
const eintragVon = async (aktion, ref = null) =>
  (await journal()).find((e) => e.aktion === aktion && (ref == null || e.ref === ref)) || null;

/** Le chemin REEL jusqu'a la dette de 10,00 EUR : 61,63 demandes,
 *  50,00 verses, un Beleg de 40,00. Aucune dette n'est posee a la main. */
async function bisZurSchuld() {
  const anfrage = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Hbf", betragVorschlag: 61.63 });
  await kraftstoffRepository.annehmen({
    anfrageId: anfrage.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff-Manager" });
  const u = await kraftstoffRepository.uebersicht(ANNA.id);
  const tx = u.anfragen.find((x) => x.id === anfrage.id).transaktion;
  await kraftstoffRepository.belegEinreichen({
    maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
  return { anfrage, tx };
}

/** Le compte carburant de l'homme, tel que le module le calcule. */
async function konto(maId = ANNA.id) {
  const u = await kraftstoffRepository.uebersicht(maId);
  return saldoAus((u.bewegungen || []).filter((b) => b.maId === maId));
}

/** Le mois de paie de l'homme : 50 h d'Urlaub a 20 EUR = 1 000,00 EUR bruts. */
const lohnMonat = () => berechneLohnMonat({
  einsaetze: [], sd: SD, konfig: {}, monat: MONAT,
  kategorienJeMa: new Map([[namensSchluessel(ANNA.name),
    [{ kuerzel: "Urlaub", stunden: 50, datum: "2026-08-03" }]]]),
});

// ------------------------------------------------------------
//  A2 — LE CHIFFRE SUIVI DE BOUT EN BOUT
// ------------------------------------------------------------
describe("R03 · A2 — 10,00 EUR du ticket a la ligne 2000, sans jamais etre re-saisis", () => {
  it("le ticket ecrit la difference, et la difference EST la dette du compte", async () => {
    await bisZurSchuld();
    // Le ticket : 40,00 EUR contre 50,00 EUR envoyes.
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    const beleg = u.anfragen.map((a) => a.beleg).find(Boolean);
    expect(beleg.belegBetrag, "le Beleg relu").toBe(40);
    expect(beleg.betragGesendet, "ce que la maison avait verse").toBe(50);
    // La dette : elle n'est pas saisie, elle est CALCULEE par le magasin.
    expect(await konto(), "la difference n'a pas atterri au compte").toBe(-10);
  });

  it("la retenue proposee LIT la dette — elle ne la re-saisit pas", async () => {
    await bisZurSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: MONAT,
      bearbeiter: "Kraftstoff-Manager", grund: "Tankbeleg-Differenz" });
    expect(vor.betrag, "le montant propose n'est pas celui du compte").toBe(10);
    expect(vor.status).toBe("vorgeschlagen");
    expect(vor.maId, "l'identifiant doit voyager avec l'euro").toBe(ANNA.id);
  });

  it("ENTREE 24 · la confirmation remet le compte a ZERO — et la trace dit qui et quand",
    async () => {
      await bisZurSchuld();
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: ANNA.id, maName: ANNA.name, monat: MONAT,
        bearbeiter: "Kraftstoff-Manager", grund: "Tankbeleg-Differenz" });
      const { lohnabzug, ausgleich } = await kraftstoffRepository.lohnabzugBestaetigen({
        id: vor.id, bearbeiter: "Lohn-Manager", monat: MONAT });

      expect(lohnabzug.status).toBe("bestaetigt");
      expect(ausgleich.betrag, "l'Ausgleich ne solde pas exactement la dette").toBe(10);
      expect(await konto(), "ENTREE 24 : le compte doit revenir a zero").toBe(0);
      // « la trace dit qui a confirmé et quand » — verbatim de l'entree 24.
      expect(lohnabzug.bestaetigtVon).toBe("Lohn-Manager");
      expect(lohnabzug.bestaetigtAm).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

  it("A2/A11 · la porte DATEV 2000 (R1) lit EXACTEMENT ce qui est ne ici : -10,00 EUR",
    async () => {
      await bisZurSchuld();
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: ANNA.id, maName: ANNA.name, monat: MONAT,
        bearbeiter: "Kraftstoff-Manager", grund: "Tankbeleg-Differenz" });
      await kraftstoffRepository.lohnabzugBestaetigen({
        id: vor.id, bearbeiter: "Lohn-Manager", monat: MONAT });

      // Ce que la paie relit du magasin — aucun chiffre remis a la main.
      const abzuege = await kraftstoffRepository.lohnabzuege(MONAT);
      const jeMa = abzuegeJeMitarbeiter({ antraege: [], kraftstoff: abzuege, monat: MONAT });
      expect(jeMa.get(ANNA.name), "la paie ne retrouve pas les 10,00 EUR").toBe(10);

      const res = mitAbzuegen(lohnMonat(), jeMa);
      const zeile = res.rows.find((r) => r.name === ANNA.name);
      expect(zeile.brutto).toBe(1000);
      expect(zeile.abzuege).toBe(10);
      expect(zeile.auszahlung, "brutto moins retenue").toBe(990);

      const datev = datevZeilen(res, SD).filter((z) => z.lohnart === 2000);
      expect(datev, "la ligne 2000 manque au fichier du Steuerberater").toHaveLength(1);
      expect(datev[0].betrag, "la retenue doit partir en NEGATIF").toBe(-10);
      expect(datev[0].bezeichnung).toBe("Abzuege (Vorschuss/Kraftstoff)");
      expect(datev[0].personalnr).toBe("4711");  // 28.10.2026 · EXT-06b (Koordinator #23) : le DATEV lit SEULEMENT datevPersonalnr
    });

  it("A11 · pas de ligne 2000 quand rien n'a ete retenu — un fichier relu ne porte pas de zeros",
    async () => {
      const jeMa = abzuegeJeMitarbeiter({ antraege: [], kraftstoff: [], monat: MONAT });
      const res = mitAbzuegen(lohnMonat(), jeMa);
      expect(datevZeilen(res, SD).filter((z) => z.lohnart === 2000)).toHaveLength(0);
    });
});

// ------------------------------------------------------------
//  A11 — L'ARGENT : chaque euro sa ligne, chaque ligne son euro
// ------------------------------------------------------------
describe("R03 · A11 — aucun euro ne naît ni ne disparaît sans sa ligne", () => {
  it("la retenue confirmee est PLAFONNEE a la dette du moment : jamais un cadeau", async () => {
    const { anfrage } = await bisZurSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: MONAT, bearbeiter: "KM", grund: "Differenz" });
    // Entre-temps, le Mitarbeiter rembourse par un Beleg complementaire :
    // la dette tombe a 4,00 EUR (Beleg porte a 46,00 EUR).
    const u = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx = u.anfragen.find((x) => x.id === anfrage.id).transaktion;
    await kraftstoffRepository.belegErgaenzen(
      { transaktionId: tx.id, dateiId: "f-2", belegBetrag: 6 }, "Kraftstoff");
    const zwischen = await konto();
    expect(zwischen, "le complement n'a pas allege la dette").toBeGreaterThan(-10);

    const { ausgleich } = await kraftstoffRepository.lohnabzugBestaetigen({
      id: vor.id, bearbeiter: "Lohn-Manager", monat: MONAT });
    expect(ausgleich.betrag, "on a rembourse plus que du — le solde vire au positif")
      .toBe(Math.abs(zwischen));
    expect(await konto(), "le compte doit finir a zero, jamais au-dessus").toBe(0);
  });

  it("une dette a zero ne produit AUCUNE retenue proposable (A5 · le bord bas)", async () => {
    await expect(kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: MONAT, bearbeiter: "KM" }))
      .rejects.toThrow(/Keine offene Differenz/);
  });

  it("la retenue refusee n'ecrit RIEN sur le compte — la dette reste entiere", async () => {
    await bisZurSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: MONAT, bearbeiter: "KM", grund: "Differenz" });
    const neu = await kraftstoffRepository.lohnabzugAblehnen({
      id: vor.id, grund: "Erst den zweiten Bon abwarten", bearbeiter: "Lohn-Manager" });
    expect(neu.status).toBe("abgelehnt");
    expect(await konto(), "un refus ne solde rien").toBe(-10);
    // …et la paie ne doit RIEN retenir pour un refus.
    const jeMa = abzuegeJeMitarbeiter({ antraege: [],
      kraftstoff: await kraftstoffRepository.lohnabzuege(MONAT), monat: MONAT });
    expect(jeMa.size, "un Lohnabzug refuse ne doit jamais toucher la paie").toBe(0);
  });
});

// ------------------------------------------------------------
//  A13 — LA TRACE : pas un euro sans ligne de journal (etalon n278)
// ------------------------------------------------------------
describe("R03 · A13 — les quatre portes d'argent du territoire laissent leur ligne", () => {
  it("proposer, confirmer, refuser : chaque verdict porte son montant et son auteur", async () => {
    await bisZurSchuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: ANNA.id, maName: ANNA.name, monat: MONAT,
      bearbeiter: "Kraftstoff-Manager", grund: "Tankbeleg-Differenz" });
    const eV = await eintragVon("lohnabzug_vorgeschlagen", vor.id);
    expect(eV, "la PROPOSITION de retenue n'a pas de ligne").toBeTruthy();
    expect(eV.details.betrag).toBe("10,00 €");
    expect(eV.details.wer).toBe("Kraftstoff-Manager");
    expect(eV.nachher).toBe("vorgeschlagen");

    await kraftstoffRepository.lohnabzugBestaetigen({
      id: vor.id, bearbeiter: "Lohn-Manager", monat: MONAT });
    const eB = await eintragVon("lohnabzug_bestaetigt", vor.id);
    expect(eB, "la CONFIRMATION de retenue n'a pas de ligne").toBeTruthy();
    expect(eB.vorher).toBe("vorgeschlagen");
    expect(eB.nachher).toBe("bestaetigt");
    expect(eB.details.betrag, "le montant REELLEMENT retenu").toBe("10,00 €");
    expect(eB.details.wer).toBe("Lohn-Manager");
  });

  it("la reclamation d'argent (Rueckzahlung) s'ouvre ET se solde au journal, avec sa MANIERE",
    async () => {
      const { anfrage } = await bisZurSchuld();
      const r = await kraftstoffRepository.rueckzahlungAnfordern({
        anfrageId: anfrage.id, maId: ANNA.id, maName: ANNA.name, betrag: 50,
        grund: "Schicht entfallen", bearbeiter: "Kraftstoff-Manager" });
      const e1 = await eintragVon("rueckzahlung_angefordert", r.id);
      expect(e1, "reclamer 50,00 EUR sans une ligne de journal").toBeTruthy();
      expect(e1.details.betrag).toBe("50,00 €");
      expect(e1.details.wer).toBe("Kraftstoff-Manager");

      await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "mit Lohn aufgerechnet" });
      const e2 = await eintragVon("rueckzahlung_erledigt", r.id);
      expect(e2, "solder une reclamation sans quittance au journal").toBeTruthy();
      expect(e2.vorher).toBe("offen");
      expect(e2.nachher).toBe("erledigt");
      expect(e2.details.art, "« zurueckgezahlt » et « aufgerechnet » ne se discutent pas pareil")
        .toBe("mit Lohn aufgerechnet");
    });

  it("l'argent manquant (vorschussFehlend) porte sa ligne AVEC son montant et son motif",
    async () => {
      const { tx } = await bisZurSchuld();
      const bw = await kraftstoffRepository.vorschussFehlend(
        { transaktionId: tx.id, grund: "Schicht storniert, Geld nicht zurueck" },
        "le propriétaire", "kraftstoff");
      expect(bw.betrag, "la dette doit etre NEGATIVE au compte de l'homme").toBe(-40); // 27.10.2026 (audit défaut 1) : le Beleg de 40 € a déjà porté −10 € — seul le reste (−40) s'écrit, la dette totale vaut les 50 € reçus
      const e = await eintragVon("vorschuss_fehlend", tx.id);
      expect(e, "50,00 EUR portes au debit sans une ligne").toBeTruthy();
      expect(e.details.betrag).toBe(50);
      expect(e.grund).toBe("Schicht storniert, Geld nicht zurueck");
    });

  it("la perte de justificatif reconnue (TEST 58) laisse sa ligne, avec son motif obligatoire",
    async () => {
      const { tx } = await bisZurSchuld();
      await expect(kraftstoffRepository.belegverlustErfassen(
        { transaktionId: tx.id, grund: "" }, "le propriétaire", "kraftstoff"))
        .rejects.toThrow(/Grund ist Pflicht/);
      const v = await kraftstoffRepository.belegverlustErfassen(
        { transaktionId: tx.id, grund: "Bon im Regen zerstoert" }, "le propriétaire", "kraftstoff");
      const e = await eintragVon("belegverlust", tx.id);
      expect(e, "une perte reconnue sans ligne de journal").toBeTruthy();
      expect(e.grund).toBe("Bon im Regen zerstoert");
      expect(v.maId).toBe(ANNA.id);
    });
});
