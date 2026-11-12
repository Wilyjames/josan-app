// ============================================================
//  NACHSPIEL · 03.09.2026 — LE REJEU DES DEUX RETENUES ECARTEES SANS
//  AVOIR ETE JOUEES (R03, cluster lohn).
//
//  POURQUOI CE BANC EXISTE. La campagne des 02-03.09 a ecarte deux familles
//  de ce module en LISANT le code — « scenario inexistant, verifie dans le
//  code » — et le banc d'origine (agenten-r03-abzug-negativ-und-namenlos)
//  epingle ses conclusions au TEXTE des fichiers amont (`readFileSync` de
//  kraftstoff/repository.js, kraftstoff/logic.js, LeitstandBelege.jsx,
//  MaSonstigeAntraege.jsx). Lire une source n'est pas ouvrir une porte.
//
//   · « La retenue NEGATIVE verse de l'argent — et la porte DATEV 2000 ecrit
//     un montant POSITIF sous le libelle Abzuege » ;
//   · « La retenue confirmee SANS NOM s'evapore : le compte carburant est
//     solde a zero, la paie ne coupe rien ».
//
//  le propriétaire, le 03.09 : « tout ce qui a ete mis en faux positif doit etre
//  REJOUE et RE-EVALUE ». Ce banc n'ouvre aucun fichier source : il fait
//  tourner les DEPOTS REELS (`sonstigeAntraegeRepository`,
//  `kraftstoffRepository`) sur le magasin en memoire, puis passe ce que les
//  depots ont ECRIT aux trois portes de la paie (`abzuegeJeMitarbeiter`,
//  `mitAbzuegen`, `datevZeilen`). Ce qui est mesure, ce sont des euros.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen } from "../logic.js";
import { sonstigeAntraegeRepository, SONSTIGE_KEY } from "../../antraege/repository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../kraftstoff/repository.js";
import { saldenListe } from "../../kraftstoff/logic.js";

const MONAT = "2026-08";

/** Le mois de paie deja calcule : un homme, 1 000,00 EUR de brut. C'est
 *  l'entree de `mitAbzuegen`, exactement la forme que rend
 *  `berechneLohnMonat` (le `maId` vient du registre, l.245 de logic.js). */
const RES = () => ({
  monat: MONAT, rundung: "none",
  rows: [{ name: "Max Mustermann", maId: "u-77", count: 4, netMin: 2400,
    grund: 1000, zuschlagSum: 0, brutto: 1000, bruttoGerundet: 1000,
    ohneSatz: 0, ausfallMin: 0, istCount: 4, zuschlaege: {}, rows: [],
    katStunden: 0, katBetrag: 0, katJe: {}, einsatzStd: 40 }],
  summe: { mitarbeiter: 1, n: 1, count: 4, netMin: 2400, grund: 1000,
    zuschlagSum: 0, brutto: 1000, katStunden: 0, katBetrag: 0 },
});

/** Un Vorschuss accorde de 300,00 EUR, du au mois mesure, jamais coupe —
 *  pose dans le magasin sous la forme que le depot des Antraege ecrit. */
const vorschussSetzen = async (name) => {
  await sSet(SONSTIGE_KEY, { antraege: [{
    id: "v-1", typ: "vorschuss", status: "genehmigt", name,
    mitarbeiterId: "u-77", betrag: 300, abzugFaellig: MONAT, abzuege: [],
    createdAt: "2026-07-01T08:00:00.000Z", entschiedenAm: "2026-07-02T08:00:00.000Z",
  }] });
};

const antraegeLesen = async () => (await sGet(SONSTIGE_KEY, { antraege: [] })).antraege || [];
const fuelLesen = async () => sGet(FUELREQ_KEY, {});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  CAS 1 — LA RETENUE NEGATIVE
//
//  REJEU. Quatre portes d'ecriture essayees pour faire naitre un `betrag`
//  negatif dans les DEUX sources que lit `abzuegeJeMitarbeiter` :
//   ① le depot des Antraege, `vorschussAbziehen({ betrag: -150 })` ;
//   ② le meme, avec un montant qui depasse le reste (l'autre bord) ;
//   ③ le depot Kraftstoff, `lohnabzugVorschlagen` sur un compte CREDITEUR
//      (une Aufrechnung a rendu la dette positive) ;
//   ④ le meme depot, `lohnabzugBestaetigen` apres que la dette a ete soldee
//      entre la proposition et la confirmation.
//  Puis la coupe LEGITIME de 300,00 EUR est menee de bout en bout, et l'on
//  regarde le signe qu'elle prend a la porte DATEV.
//
//  VERDICT : SAIN, mesure. Aucune des quatre portes n'ecrit un negatif ; la
//  coupe honnete DESCEND le versement et sort en DATEV 2000 a -300,00.
// ------------------------------------------------------------
describe("NACHSPIEL R03 ① — la retenue negative, rejouee aux portes d'ecriture", () => {
  it("① le depot des Antraege refuse -150,00 EUR — et n'ecrit rien", async () => {
    await vorschussSetzen("Max Mustermann");
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "v-1", abgezogenVon: "Lohn", monat: MONAT, betrag: -150,
      aenderungsGrund: "Rueckzahlung falsch erfasst",
    })).rejects.toThrow(/Betrag muss größer als 0 sein/);
    const a = (await antraegeLesen())[0];
    expect(a.abzuege, "un refus qui laisserait une ligne serait pire que pas de refus").toEqual([]);
    expect(a.status).toBe("genehmigt");
  });

  it("② …et refuse aussi l'autre bord : plus que le reste", async () => {
    await vorschussSetzen("Max Mustermann");
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "v-1", abgezogenVon: "Lohn", monat: MONAT, betrag: 450,
      aenderungsGrund: "zu viel",
    })).rejects.toThrow(/mehr abziehen als offen/);
    expect((await antraegeLesen())[0].abzuege).toEqual([]);
  });

  it("③ le depot Kraftstoff refuse de proposer une coupe sur un compte qui n'est pas debiteur", async () => {
    await sSet(FUELREQ_KEY, { anfragen: [], transaktionen: [], belege: [], bewegungen: [
      { id: "b1", maId: "u-77", betrag: -20, grund: "tankbeleg_differenz", createdAt: "2026-08-01T08:00:00.000Z" },
      { id: "b2", maId: "u-77", betrag: 20, grund: "aufrechnung", createdAt: "2026-08-02T08:00:00.000Z" },
    ], lohnabzuege: [], konten: {} });
    await expect(kraftstoffRepository.lohnabzugVorschlagen({
      maId: "u-77", maName: "Max Mustermann", monat: MONAT, bearbeiter: "Kraftstoff",
    })).rejects.toThrow(/Keine offene Differenz/);
    expect((await fuelLesen()).lohnabzuege).toEqual([]);
  });

  it("④ …et refuse de CONFIRMER une coupe dont la dette a disparu entre-temps", async () => {
    await sSet(FUELREQ_KEY, { anfragen: [], transaktionen: [], belege: [], bewegungen: [
      { id: "b1", maId: "u-77", betrag: -20, grund: "tankbeleg_differenz", createdAt: "2026-08-01T08:00:00.000Z" },
    ], lohnabzuege: [], konten: {} });
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: "u-77", maName: "Max Mustermann", monat: MONAT, bearbeiter: "Kraftstoff" });
    expect(vor.betrag).toBe(20);
    // Une Aufrechnung passe pendant que la paie reflechit : la dette est soldee.
    const S = await fuelLesen();
    await sSet(FUELREQ_KEY, { ...S, bewegungen: [...S.bewegungen,
      { id: "b2", maId: "u-77", betrag: 20, grund: "aufrechnung", createdAt: "2026-08-03T08:00:00.000Z" }] });
    await expect(kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn", monat: MONAT }))
      .rejects.toThrow(/Keine offene Differenz mehr/);
  });

  it("⑤ la coupe HONNETE de 300,00 EUR descend le versement et sort en DATEV 2000 a -300,00", async () => {
    await vorschussSetzen("Max Mustermann");
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: "v-1", abgezogenVon: "Lohn", monat: MONAT });
    const jeMa = abzuegeJeMitarbeiter({ antraege: await antraegeLesen(), kraftstoff: [], monat: MONAT });
    expect(jeMa.get("Max Mustermann")).toBe(300);
    const res = mitAbzuegen(RES(), jeMa);
    expect(res.rows[0].abzuege).toBe(300);
    expect(res.rows[0].auszahlung, "une retenue qui remonterait le versement serait le defaut denonce").toBe(700);
    const z2000 = datevZeilen(res, {}).filter((z) => z.lohnart === 2000);
    expect(z2000).toHaveLength(1);
    expect(z2000[0].betrag, "la Lohnart 2000 est un montant RETIRE : elle est negative").toBe(-300);
  });
});

// ------------------------------------------------------------
//  CAS 2 — LA RETENUE « SANS NOM »
//
//  REJEU, en deux temps.
//
//  A) L'etat litteralement denonce — un Lohnabzug dont le `maName` est VIDE
//     et qui s'evapore — a ete cherche par la porte qui l'ecrirait
//     (`lohnabzugVorschlagen`) : le seul appelant applicatif prend son nom de
//     `saldenListe`, et `saldenListe` REPLIE sur l'identifiant. La chaine
//     vide ne sort d'aucune de ces deux portes.
//
//  B) MAIS le rejeu a produit l'etat FINAL denonce (« le compte carburant est
//     solde a zero, la paie ne coupe rien ») par un autre chemin, et celui-la
//     s'ouvre avec les portes reelles : `kraftstoffRepository.einreichen`
//     ACCEPTE une demande qui ne porte que `maId` (sa garde, l.270, se
//     contente de `maId || maName || name`). `saldenListe` replie alors sur
//     l'identifiant, le Lohnabzug part sous « u-77 », la confirmation solde le
//     compte carburant — et la paie de Max Mustermann n'est pas coupee. C'est
//     le n°137 une marche plus bas : un identifiant qui passe pour un nom sur
//     la paie. Les deux mesures ci-dessous en font foi.
// ------------------------------------------------------------
describe("NACHSPIEL R03 ② — la retenue sans nom, rejouee aux portes reelles", () => {
  it("A① la porte du Kraftstoff refuse une demande sans AUCUN destinataire", async () => {
    await expect(kraftstoffRepository.einreichen({ betragVorschlag: 100 }))
      .rejects.toThrow(/ohne Mitarbeiter/);
  });

  it("A② `saldenListe` ne rend jamais un nom VIDE — a defaut de nom, l'identifiant sert de repli", async () => {
    await kraftstoffRepository.einreichen({ maId: "u-77", betragVorschlag: 100 });
    const S = await fuelLesen();
    const salden = saldenListe({ anfragen: S.anfragen, bewegungen: S.bewegungen, konten: S.konten });
    expect(salden).toHaveLength(1);
    expect(salden[0].name).not.toBe("");
    expect(salden[0].name, "le repli est l'ID — jamais le vide").toBe("u-77");
  });

  it("A③ un Lohnabzug NOMME arrive bien au mois : 300,00 EUR coupes sur la ligne de Max", async () => {
    const kraftstoff = [{ id: "l1", maId: "u-77", maName: "Max Mustermann",
      betrag: 300, monat: MONAT, status: "bestaetigt" }];
    const jeMa = abzuegeJeMitarbeiter({ antraege: [], kraftstoff, monat: MONAT });
    expect(jeMa.get("Max Mustermann")).toBe(300);
    const res = mitAbzuegen(RES(), jeMa);
    expect(res.rows).toHaveLength(1);
    expect(res.rows[0].auszahlung).toBe(700);
  });

  it("B la demande sans NOM (acceptee par le depot) fait partir la coupe sous l'IDENTIFIANT — "
    + "le compte carburant tombe a zero et la ligne de Max n'est pas coupee", async () => {
    // 1. La demande entre par la porte reelle, avec le seul maId.
    await kraftstoffRepository.einreichen({ maId: "u-77", betragVorschlag: 100 });
    // 2. Le controle du ticket a laisse une dette de 300,00 EUR (bewegung
    //    negative, exactement ce qu'ecrit `belegPruefen`).
    const S0 = await fuelLesen();
    await sSet(FUELREQ_KEY, { ...S0, bewegungen: [...(S0.bewegungen || []),
      { id: "b1", maId: "u-77", betrag: -300, grund: "tankbeleg_differenz",
        createdAt: "2026-08-01T08:00:00.000Z" }] });
    // 3. Le Leitstand propose la coupe avec le nom que lui donne `saldenListe`
    //    (kraftstoff/components/LeitstandBelege.jsx : `maName: s.name`).
    const S1 = await fuelLesen();
    const s = saldenListe({ anfragen: S1.anfragen, bewegungen: S1.bewegungen, konten: S1.konten })[0];
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: s.maId, maName: s.name, monat: MONAT, bearbeiter: "Kraftstoff" });
    expect(vor.maName).toBe("u-77");
    // 4. La paie confirme : le compte carburant revient a zero.
    await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn", monat: MONAT });
    const S2 = await fuelLesen();
    const saldoNach = saldenListe({ anfragen: S2.anfragen, bewegungen: S2.bewegungen, konten: S2.konten })[0].saldo;
    expect(saldoNach, "la confirmation solde le compte — c'est la moitie visible du geste").toBe(0);
    // 5. …et la paie, elle : la ligne de Max Mustermann est-elle coupee ?
    const jeMa = abzuegeJeMitarbeiter({
      antraege: [], kraftstoff: (S2.lohnabzuege || []), monat: MONAT });
    const res = mitAbzuegen(RES(), jeMa);
    const max = res.rows.find((r) => r.name === "Max Mustermann");
    expect(max.abzuege, "l'homme dont le compte vient d'etre solde doit porter les 300,00 EUR").toBe(300);
    expect(max.auszahlung).toBe(700);
    // Et aucun homme fantome ne s'ouvre a cote de lui sous un identifiant.
    expect(res.rows.map((r) => r.name)).toEqual(["Max Mustermann"]);
    expect(res.summe.mitarbeiter).toBe(1);
  });
});
