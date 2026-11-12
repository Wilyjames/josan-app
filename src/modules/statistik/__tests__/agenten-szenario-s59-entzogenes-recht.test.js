// ============================================================
//  BANC DE SCENARIO — S59 « Das Defizit und das entzogene Recht » (05.09.2026)
//
//  CE QU'IL MESURE, ET POURQUOI IL EXISTE. Le mesureur a JOUE l'acte a
//  l'ecran le 05.09 : Administrator decoche `statistiker` sur la ligne
//  « Kosten-Zuordnung » du tableau des Schreibrechte (Stammdaten), bascule en
//  vue Statistiker, navigue STATISTIK > Kosten-Zuordnung, et lit :
//  « bouton d'action toujours present malgre le retrait du droit ».
//
//  DEUX DEFAUTS, UNE SEULE CAUSE — la matrice REGLEE
//  (`app:stammdaten.schreibrechte`) n'arrivait ni a la moitie haute de
//  l'ecran, ni a la porte :
//   ① ECRAN — `KostenInventar` (le panneau du haut de `statzuord`, neuf
//     lignes, celui que le mesureur a lu a 297,00 €) posait
//     `darfSchreiben("kosten", drole)` SANS troisieme argument. Ses neuf
//     selecteurs restaient armes. Sa voisine `ZuordnungTab`, sur le meme
//     ecran, lisait deja la surcharge : deux moities, deux reponses.
//   ② PORTE — `rollenWache(drole)` posait la meme question sans surcharge.
//     Le droit retire ne mordait donc PAS au reseau : le tableau d'impact de
//     S59 demande « le droit retire agit ECRAN ET RESEAU, session vivante —
//     1 refus trace, 0 ecriture ».
//
//  AUCUN MOCK : le magasin en memoire (MEM/DEMO de lib/storage.js), la vraie
//  matrice (lib/roles.js), la vraie porte, le vrai journal. Le composant est
//  RENDU par react-dom/server — le verdict porte sur ce que l'ecran MONTRE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { statistikRepository, rollenWache, rollenWacheGeregelt } from "../repository.js";
import KostenInventar from "../components/KostenInventar.jsx";

// La surcharge que le propriétaire pose a 09:00 : le Statistiker sort du domaine.
// `master` reste — la matrice le remet de toute facon (schreibRollen), et
// `unentziehbar("kosten")` protege la Geschaeftsfuehrung (Q9).
const OHNE_STATISTIKER = { kosten: ["master", "chefin"] };
// Ce que le propriétaire rend a 09:15 : la liste standard du domaine.
const MIT_STATISTIKER = { kosten: ["master", "chefin", "statistiker"] };

/** Ecrire la matrice reglee la ou la maison la range (Stammdaten). */
const rechteSetzen = (schreibrechte) => sSet(STAMMDATEN_KEY, { schreibrechte });

/** L'inventaire du 05.09 tel que le mesureur l'a lu : neuf lignes, 297,00 €
 *  au total — ici les trois categories qui portent l'argent suffisent a
 *  juger le selecteur. */
const ST = {
  alleKosten: [
    { id: "k1", kategorie: "material", betrag: 62, datum: "2026-09-02" },
    { id: "k2", kategorie: "kraftstoff", betrag: 214.2, datum: "2026-09-02" },
    { id: "k3", kategorie: "sonstige", betrag: 20.8, datum: "2026-09-02" },
  ],
  einstellungen: { kostenmodell: { material: "direkt" } },
};

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

// ============================================================
//  ① L'ECRAN — le retrait desarme les DEUX moities de `statzuord`
// ============================================================
describe("① S59, 09:00 — le droit retire desarme l'inventaire des couts", () => {
  it("le selecteur de l'inventaire est ARME au standard, DESARME apres le retrait", () => {
    const vorher = renderToStaticMarkup(createElement(KostenInventar, {
      st: ST, drole: "statistiker", akteur: "Georg Winter" }));
    const waehrend = renderToStaticMarkup(createElement(KostenInventar, {
      st: ST, drole: "statistiker", akteur: "Georg Winter",
      schreibRechte: OHNE_STATISTIKER }));
    const nachher = renderToStaticMarkup(createElement(KostenInventar, {
      st: ST, drole: "statistiker", akteur: "Georg Winter",
      schreibRechte: MIT_STATISTIKER }));

    // Avant : le selecteur qui deplace les euros est ouvert.
    expect(vorher).toContain("ki-wahl");
    expect(vorher).not.toMatch(/class="jw inp ki-wahl"><button[^>]*disabled/);
    // Pendant le retrait : le MEME selecteur est desarme, et le retour au
    // standard (le bouton ↺) n'est plus rendu du tout.
    expect(waehrend).toMatch(/class="jw inp ki-wahl"><button[^>]*disabled/);
    expect(waehrend).not.toContain("ki-reset");
    // Apres restitution : l'ecran redevient ce qu'il etait.
    expect(nachher).not.toMatch(/class="jw inp ki-wahl"><button[^>]*disabled/);
  });

  it("09:02 — retirer le droit d'ECRIRE n'aveugle pas : les chiffres restent", () => {
    const waehrend = renderToStaticMarkup(createElement(KostenInventar, {
      st: ST, drole: "statistiker", schreibRechte: OHNE_STATISTIKER }));
    // Les trois lignes et leur total restent lisibles — c'est la cellule
    // « la lecture survit au retrait de l'ecriture » du tableau d'impact.
    expect(waehrend).toContain("KOSTEN-INVENTAR");
    expect(waehrend).toMatch(/297,00/);
  });

  it("la Geschaeftsfuehrung garde la main pendant le retrait du Statistiker", () => {
    const chefin = renderToStaticMarkup(createElement(KostenInventar, {
      st: ST, drole: "chefin", schreibRechte: OHNE_STATISTIKER }));
    expect(chefin).not.toMatch(/class="jw inp ki-wahl"><button[^>]*disabled/);
  });
});

// ============================================================
//  ② LA PORTE — le droit retire mord AUSSI au reseau
// ============================================================
describe("② S59, 09:00 — la porte lit la matrice reglee, pas seulement la liste gravee", () => {
  it("rollenWache : la surcharge passe en second argument, l'absence retombe sur le standard", () => {
    // Le contrat d'hier ne bouge pas : sans surcharge, le Statistiker passe.
    expect(() => rollenWache("statistiker")).not.toThrow();
    // Avec la surcharge de 09:00, il est refuse — et nomme.
    expect(() => rollenWache("statistiker", OHNE_STATISTIKER)).toThrow(/Schreibrechte/);
    // La Geschaeftsfuehrung et l'Administrator ne tombent jamais.
    expect(() => rollenWache("master", OHNE_STATISTIKER)).not.toThrow();
    expect(() => rollenWache("chefin", OHNE_STATISTIKER)).not.toThrow();
    // Un appel sans profil reste un appel interne : jamais un refus.
    expect(() => rollenWache(undefined, OHNE_STATISTIKER)).not.toThrow();
  });

  it("rollenWacheGeregelt lit la surcharge DANS les Stammdaten, sans qu'on la lui passe", async () => {
    await rechteSetzen(OHNE_STATISTIKER);
    await expect(rollenWacheGeregelt("statistiker")).rejects.toThrow(/Schreibrechte/);
    await expect(rollenWacheGeregelt("master")).resolves.toBeUndefined();
    await rechteSetzen(MIT_STATISTIKER);
    await expect(rollenWacheGeregelt("statistiker")).resolves.toBeUndefined();
  });

  it("magasin vide ou illisible : la garde retombe sur le STANDARD, jamais sur « personne »", async () => {
    await expect(rollenWacheGeregelt("statistiker")).resolves.toBeUndefined();
    await sSet(STAMMDATEN_KEY, { schreibrechte: null });
    await expect(rollenWacheGeregelt("statistiker")).resolves.toBeUndefined();
  });

  it("ZERO ECRITURE pendant le retrait — les trois portes d'argent de l'ecran refusent", async () => {
    await rechteSetzen(OHNE_STATISTIKER);
    await expect(statistikRepository.kostenmodellSetzen({
      kategorie: "kfz", wirkung: "direkt", akteur: "Georg Winter", drole: "statistiker",
    })).rejects.toThrow(/Schreibrechte/);
    await expect(statistikRepository.kostenmodellZuruecksetzen({
      kategorie: "material", akteur: "Georg Winter", drole: "statistiker", grund: "Zurück zum Standard" })).rejects.toThrow(/Schreibrechte/);
    await expect(statistikRepository.zuordnungSetzen({
      kostenId: "k-kfz", status: "manuell", baustelle: "P-S41-BAHNHOF-NORD",
      akteur: "Georg Winter", drole: "statistiker", datum: "2026-10-02",
    })).rejects.toThrow(/Schreibrechte/);
    await expect(statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "P-KETTE-S59", betrag: 332, datum: "2026-10-02",
      baustelle: "P-S41-BAHNHOF-NORD", verteilungsregel: "direkt",
      akteur: "Georg Winter", drole: "statistiker",
    })).rejects.toThrow(/Schreibrechte/);

    // 0 ecriture : ni dans le magasin, ni au journal.
    const uebersicht = await statistikRepository.uebersicht();
    expect(uebersicht.einstellungen.kostenmodell.kfz).toBeUndefined();
    expect(uebersicht.zuordnungen["k-kfz"]).toBeUndefined();
    expect(uebersicht.eigeneKosten).toHaveLength(0);
    const log = await verlaufListe("statistik");
    expect(log).toHaveLength(0);
  });

  it("09:15 — le droit rendu, le MEME geste passe, et il est trace", async () => {
    await rechteSetzen(OHNE_STATISTIKER);
    await expect(statistikRepository.kostenmodellSetzen({
      kategorie: "kfz", wirkung: "direkt", akteur: "Georg Winter", drole: "statistiker",
    })).rejects.toThrow(/Schreibrechte/);
    // le propriétaire rend le droit — aucune reconnexion, la session de Winter vit.
    await rechteSetzen(MIT_STATISTIKER);
    const e = await statistikRepository.kostenmodellSetzen({
      kategorie: "kfz", wirkung: "direkt", akteur: "Georg Winter", drole: "statistiker" });
    expect(e.kostenmodell.kfz).toBe("direkt");
    const log = await verlaufListe("statistik");
    const zeile = log.find((x) => x.aktion === "kostenmodell_gesetzt" && x.ref === "kfz");
    expect(zeile).toBeTruthy();
    expect(zeile.akteur).toBe("Georg Winter");
    expect(zeile.nachher).toBe("direkt");
  });

  it("la surcharge d'un domaine VOISIN ne ferme pas la porte des couts", async () => {
    // Retirer le Statistiker de « plan » n'a rien a voir avec « kosten ».
    await rechteSetzen({ plan: ["master", "chefin"] });
    await expect(rollenWacheGeregelt("statistiker")).resolves.toBeUndefined();
  });
});
