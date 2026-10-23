// ============================================================
//  BUGS-947 / L12 · S091-8 (MEDIUM) — « LE RETOUR DE CORBEILLE NE PASSAIT
//  AUCUNE PORTE ».
//
//  `antragWiederherstellen` rendait la piece « DANS L'ETAT ou le clic l'a
//  prise » — statut, montant, reponse du collegue : seule la marque tombait.
//  C'est voulu. Mais le MONDE, lui, avait bouge entre-temps, et deux regles
//  d'unicite gardent le depot :
//
//    · un seul Vorschuss a decider par homme et par jour civil de Berlin
//      (decision 9, portee reelle mesuree au bilan des 100) ;
//    · un seul echange EN COURS par Schicht (03.09, R18/A5) — « les deux
//      allaient jusqu'a l'accord, et les deux s'ecrivaient au plan l'une sur
//      l'autre : la case revenait au DERNIER qui cliquait ».
//
//  Le retour ne les consultait pas. Retirer sa demande, en deposer une
//  seconde, puis sortir la premiere de la corbeille produisait exactement les
//  deux pieces jumelles que ces portes existent pour interdire — et par le
//  chemin le plus naturel, celui que l'ecran offre.
//
//  CE QUE LA CORRECTION NE CASSE PAS, et les clauses ④⑤ le mesurent : une
//  piece que plus personne n'attend (abgelehnt, entfallen, abgezogen,
//  umgesetzt) ne bloque rien, donc ne se fait pas refuser ; et un retour sans
//  concurrent passe comme avant.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";

vi.mock("../../../data/queryClient.js", () => ({ queryClient: { invalidateQueries: () => {} } }));
const { sonstigeAntraegeRepository: repo } = await import("../../../modules/antraege/repository.js");

const ANNA = "ma-anna";
const SCHICHT = { weekTag: "2026-10-05", block: 0, tag: 2 };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const vorschuss = (betrag) => repo.antragStellen({
  mitarbeiterId: ANNA, name: "Anna Krause", typ: "vorschuss", betrag });
// Depuis la decision 37, un Tausch nomme ses trois champs : la Schicht, le
// motif, et le collegue. Le « — egal — » a disparu des deux <select>.
const tausch = (ma, name, ziel = "ma-clara") => repo.antragStellen({
  mitarbeiterId: ma, name, typ: "tausch", grund: "Arzttermin",
  schichtRef: SCHICHT, zielMitarbeiterId: ziel });

describe("S091-8 · le Vorschuss du jour reste UNIQUE apres un retour de corbeille", () => {
  it("① deux Vorschuss du meme homme le meme jour : le retour est REFUSE", async () => {
    const eins = await vorschuss(300);
    await repo.antragLoeschen(eins.id, "falscher Betrag");
    const zwei = await vorschuss(500);
    expect(zwei.id).not.toBe(eins.id);
    await expect(repo.antragWiederherstellen({ id: eins.id, grund: "doch noetig",
      akteur: "GF", rolle: "chefin" }))
      .rejects.toThrow(/Heute läuft schon ein Vorschuss-Antrag/);
    // Et la piece est RESTEE a la corbeille : un refus ne la sort pas a moitie.
    const pk = await repo.papierkorb();
    expect(pk.map((x) => x.id)).toContain(eins.id);
  });

  it("② le concurrent retire, le retour passe — la porte ne garde pas une place vide", async () => {
    const eins = await vorschuss(300);
    await repo.antragLoeschen(eins.id, "falscher Betrag");
    const zwei = await vorschuss(500);
    await repo.antragLoeschen(zwei.id, "doch der erste");
    const zurueck = await repo.antragWiederherstellen({ id: eins.id, grund: "doch noetig",
      akteur: "GF", rolle: "chefin" });
    expect(zurueck.geloescht).toBe(false);
    expect(zurueck.betrag, "son montant d'origine, rien n'a ete reecrit").toBe(300);
  });
});

describe("S091-8 · la Schicht ne porte qu'UN echange, corbeille comprise", () => {
  it("③ un tausch depose sur la meme Schicht ferme le retour du premier", async () => {
    const eins = await tausch(ANNA, "Anna Krause");
    await repo.antragLoeschen(eins.id, "Termin verschoben");
    const zwei = await tausch("ma-bertil", "Bertil Sand");
    expect(zwei.id).not.toBe(eins.id);
    await expect(repo.antragWiederherstellen({ id: eins.id, grund: "Termin wieder da",
      akteur: "EL", rolle: "einsatzleiter" }))
      .rejects.toThrow(/schon ein Antrag/);
  });

  it("④ une piece TRANCHEE revient sans se heurter a personne", async () => {
    // Le cas qui COUTE le plus si la porte est trop large : un Vorschuss
    // refuse, remis a la corbeille, pendant qu'une nouvelle demande du meme
    // homme court le meme jour. L'ancien refus ne reclame plus rien — le
    // refuser, ce serait interdire de ressortir un justificatif.
    const eins = await vorschuss(300);
    const abgelehnt = await repo.antragBearbeiten({ id: eins.id, status: "abgelehnt",
      bearbeitetVon: "GF", notiz: "diesen Monat nicht", rolle: "chefin" });
    expect(abgelehnt.status).toBe("abgelehnt");
    await repo.antragLoeschen(eins.id, "Archiv aufraeumen");
    const zwei = await vorschuss(500);
    expect(zwei.status, "la demande neuve court").toBe("beantragt");
    const zurueck = await repo.antragWiederherstellen({ id: eins.id, grund: "Beleg gebraucht",
      akteur: "GF", rolle: "chefin" });
    expect(zurueck.status, "il revient tranche, comme il est parti").toBe("abgelehnt");
    expect(zurueck.geloescht).toBe(false);
  });

  it("⑤ les portes d'avant tiennent toujours : motif Pflicht, role, et la corbeille", async () => {
    const eins = await tausch(ANNA, "Anna Krause");
    await repo.antragLoeschen(eins.id, "Termin verschoben");
    await expect(repo.antragWiederherstellen({ id: eins.id, grund: "  ",
      akteur: "EL", rolle: "einsatzleiter" })).rejects.toThrow(/Grund/);
    await expect(repo.antragWiederherstellen({ id: eins.id, grund: "zurueck",
      akteur: "MA", rolle: "mitarbeiter" })).rejects.toThrow(/zuständige Stelle/);
    const zurueck = await repo.antragWiederherstellen({ id: eins.id, grund: "zurueck",
      akteur: "EL", rolle: "einsatzleiter" });
    await expect(repo.antragWiederherstellen({ id: zurueck.id, grund: "nochmal",
      akteur: "EL", rolle: "einsatzleiter" })).rejects.toThrow(/Papierkorb/);
  });
});
