// ============================================================
//  NACHSPIEL (2e tour) · 03.09.2026 — LE VERROU DU MOIS DE PAIE, REJOUE PAR
//  LES BORDS QUE LE PREMIER REJEU N'AVAIT PAS TOUCHES (cluster abschluss).
//
//  POURQUOI CE BANC EXISTE. Deux items de la campagne 02-03.09 avaient ete
//  ecartes SANS etre joues — « un verrou pose SANS photo est refuse » (R05
//  A2/A11, ecarte « scenario sans producteur ») et « la garde du depot n'est
//  pas facultative » (R06 ⑥, ecarte « hors consigne »). Le premier rejeu du
//  jour (agenten-nachspiel-verrou-ohne-foto-und-rolle) les a joues aux portes
//  reelles et les a rendus SAINS. Proprietaire : « corrige tous les problemes,
//  TOUS » — un rejeu qui s'arrete au premier chemin n'est pas un rejeu. Ce
//  banc reprend les MEMES deux etats denonces par les bords laisses de cote :
//
//   · R05 — la photo survit-elle a DEUX cycles nus, et le troisieme geste
//     n'INVENTE-t-il pas une photo sur un mois qui n'en a jamais eu ?
//     (Un correctif qui herite trop serait aussi faux qu'un correctif qui
//     efface : la photo d'aout n'a rien a faire dans le mois de juillet.)
//   · R06 ⑥ — la garde tient-elle sur les profils qui ne sont ni absents ni
//     valides : le blanc « "   " », le nombre, le booleen, un objet ? Et le
//     refus laisse-t-il le magasin ET le journal (n°158) intacts ?
//
//  CE BANC NE LIT AUCUN FICHIER SOURCE : il ouvre `abschlussRepository` sur
//  le magasin en memoire et regarde ce qui en SORT.
//
//  VERDICT DES DEUX FAMILLES : SAIN, mesure a chaque bord. Les tests restent
//  comme garde-fous — ils disent quelles portes ont ete essayees.
// ============================================================
import "../../../__tests__/_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";
import { schnappschuss, abweichungZumSchnappschuss } from "../logic.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const MONAT = "2026-08";
const ANDERER = "2026-07";

/** Le resultat de paie tel que l'ecran de cloture le tient. */
const lohnRes = (brutto) => ({
  rows: [{}, {}],
  summe: { mitarbeiter: 2, count: 20, netMin: 12000, grund: brutto - 200,
    zuschlagSum: 200, brutto, bruttoGerundet: brutto },
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  R05 — LA PHOTO SOUS DEUX CYCLES NUS, ET L'HERITAGE QUI NE DEBORDE PAS.
// ------------------------------------------------------------
describe("NACHSPIEL R05 (2e tour) — le verrou nu, deux cycles et le mois voisin", () => {
  const fermerAvecPhoto = (brutto) => abschlussRepository.schliessen({
    monat: MONAT, akteur: "Chefin", rolle: "master",
    schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(brutto) }),
  });

  it("① fermer AVEC photo, puis DEUX cycles nus : les 709,29 EUR sont encore la au cinquieme geste", async () => {
    await fermerAvecPhoto(709.29);
    for (const tour of [1, 2]) {
      await abschlussRepository.oeffnen({
        monat: MONAT, akteur: "Lohn", rolle: "lohn", grund: "Korrektur " + tour });
      await abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript", rolle: "master" });
    }
    const gelesen = await abschlussRepository.fuerMonat(MONAT);
    expect(gelesen.status).toBe("geschlossen");
    expect(gelesen.schnappschuss, "un heritage qui ne tient qu'un tour n'est pas un heritage").not.toBeNull();
    expect(gelesen.schnappschuss.lohn.brutto).toBe(709.29);
    // …et l'ecart avec le mois d'aujourd'hui reste montrable au Steuerberater.
    expect(abweichungZumSchnappschuss(gelesen.schnappschuss, lohnRes(759.91)).differenz).toBe(50.62);
  });

  it("② l'heritage NE DEBORDE PAS : le mois voisin ferme nu reste sans photo", async () => {
    await fermerAvecPhoto(709.29);
    await abschlussRepository.schliessen({ monat: ANDERER, akteur: "Skript", rolle: "master" });
    const juillet = await abschlussRepository.fuerMonat(ANDERER);
    expect(juillet.status).toBe("geschlossen");
    expect(juillet.schnappschuss,
      "inventer une photo serait aussi faux que d'en effacer une : juillet n'a jamais ete arrete").toBeNull();
    // Aout, lui, n'a pas bouge.
    expect((await abschlussRepository.fuerMonat(MONAT)).schnappschuss.lohn.brutto).toBe(709.29);
  });

  it("③ une photo APPORTEE remplace bien la precedente — l'heritage n'est pas un blocage", async () => {
    await fermerAvecPhoto(709.29);
    await abschlussRepository.oeffnen({ monat: MONAT, akteur: "Lohn", rolle: "lohn", grund: "Abzug" });
    await abschlussRepository.schliessen({
      monat: MONAT, akteur: "Chefin", rolle: "master",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(759.91) }),
    });
    const gelesen = await abschlussRepository.fuerMonat(MONAT);
    expect(gelesen.schnappschuss.lohn.brutto,
      "ce qu'on ARRETE aujourd'hui doit s'ecrire — sinon la cloture ne servirait plus a rien").toBe(759.91);
  });

  it("④ rouvrir seul ne detruit rien non plus : la photo reste lisible pendant que le mois est ouvert", async () => {
    await fermerAvecPhoto(709.29);
    const offen = await abschlussRepository.oeffnen({
      monat: MONAT, akteur: "Lohn", rolle: "lohn", grund: "Korrektur" });
    expect(offen.status).toBe("offen");
    expect(offen.schnappschuss.lohn.brutto).toBe(709.29);
  });
});

// ------------------------------------------------------------
//  R06 ⑥ — LA GARDE AUX BORDS : NI ABSENT, NI VALIDE.
//
//  Depuis Q29 (03.09, tranchee par Proprietaire) `rolleFehler` refuse `!rolle`.
//  Restait a mesurer ce que la garde fait des valeurs qui ne sont NI un
//  profil connu NI une valeur falsy : un blanc, un nombre, un booleen, un
//  objet. Toutes doivent etre refusees — la premiere par `darfSchreiben`
//  (elle n'est dans aucune liste), les autres de meme — et le refus doit etre
//  COMPLET : rien au magasin, rien au journal (n°158 : pas d'acte sans trace,
//  donc pas de trace sans acte).
// ------------------------------------------------------------
describe("NACHSPIEL R06 ⑥ (2e tour) — la garde aux bords", () => {
  const bords = [["un blanc", "   "], ["un nombre", 7], ["un booleen", true],
    ["un objet", { rolle: "master" }], ["un tableau", ["master"]]];

  for (const [was, rolle] of bords) {
    it(`① ${was} ne ferme pas le mois de paie — et n'ecrit rien`, async () => {
      await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript", rolle }))
        .rejects.toThrow();
      expect(await abschlussRepository.fuerMonat(MONAT)).toBeNull();
    });
  }

  it("② le refus ne laisse AUCUNE trace au journal — n°158 se lit aussi dans ce sens", async () => {
    const avant = (await verlaufListe("lohn")).length;
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript" })).rejects.toThrow(/Rolle fehlt/);
    await expect(abschlussRepository.oeffnen({ monat: MONAT, akteur: "Skript", grund: "weil" })).rejects.toThrow();
    expect((await verlaufListe("lohn")).length,
      "un acte refuse n'a pas eu lieu : le journal ne doit pas raconter qu'il a eu lieu").toBe(avant);
  });

  it("③ …et l'acte ACCEPTE, lui, laisse sa trace nommee (n°158)", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: "master" });
    await abschlussRepository.oeffnen({ monat: MONAT, akteur: "Lohn", rolle: "lohn", grund: "Korrektur" });
    const lignes = (await verlaufListe("lohn")).filter((e) => e.ref === MONAT);
    expect(lignes.map((e) => e.aktion).sort())
      .toEqual(["lohn_monat_geschlossen", "lohn_monat_wieder_geoeffnet"]);
    expect(lignes.every((e) => e.akteur), "une trace sans acteur ne prouve personne").toBe(true);
  });

  it("④ la matrice reste l'autorite : un profil AJOUTE ferme, le meme profil RETIRE ne ferme plus", async () => {
    await expect(abschlussRepository.schliessen({
      monat: MONAT, akteur: "Verwaltung", rolle: "verwaltung",
      schreibRechte: { abschluss: ["master", "chefin", "lohn", "verwaltung"] },
    })).resolves.toMatchObject({ status: "geschlossen" });
    await expect(abschlussRepository.oeffnen({
      monat: MONAT, akteur: "Verwaltung", rolle: "verwaltung", grund: "Korrektur",
      schreibRechte: { abschluss: ["master", "chefin"] },
    })).rejects.toThrow(/Nur /);
  });
});
