// ============================================================
//  BUGS-947 / L12 · S092-2 (MEDIUM) — « UNE DEMANDE A LA CORBEILLE TENAIT LA
//  SCHICHT EN OTAGE, POUR TOUJOURS ».
//
//  Depuis le 03.09 (R18/A5), une Schicht ne porte qu'UN echange en cours :
//  au depot, la seconde demande est refusee avec son motif. La regle est
//  juste. Mais le test lisait `antragOffen(x.status)` SEUL :
//
//      S.antraege.some((x) => x && x.typ === "tausch"
//        && antragOffen(x.status) && schichtSchluessel(...) === schluessel)
//
//  Or `antragLoeschen` pose `geloescht: true` et LAISSE le statut a
//  « beantragt » — c'est voulu, le retour de corbeille doit rendre la piece
//  « DANS L'ETAT ou le clic l'a prise ». Resultat : une demande retiree,
//  invisible dans toutes les listes et dans le compteur, refusait pour
//  toujours tout nouvel echange sur sa Schicht. Et personne ne pouvait voir
//  ce qui bloquait : le motif nomme « un Antrag », et il n'y en a aucun a
//  l'ecran.
//
//  Le filtre `!x.geloescht` est celui que `antraegeEntfallenLassen` (l.187)
//  applique deja a la meme question : « une piece a la corbeille ne se
//  referme pas : elle n'est plus dans aucune liste ».
//
//  CE QUE LE BANC TIENT AUSSI : la regle elle-meme ne se desserre pas (②),
//  et un retour de corbeille ne fabrique pas le doublon par l'autre bout
//  (③ — c'est S091-8 qui ferme ce chemin).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";

vi.mock("../../../data/queryClient.js", () => ({ queryClient: { invalidateQueries: () => {} } }));
const { sonstigeAntraegeRepository: repo } = await import("../../../modules/antraege/repository.js");

const SCHICHT = { weekTag: "2026-10-05", block: 0, tag: 2 };
const ANDERE = { weekTag: "2026-10-05", block: 0, tag: 3 };
const tausch = (ma, name, ref = SCHICHT) => repo.antragStellen({
  mitarbeiterId: ma, name, typ: "tausch", grund: "Arzttermin",
  schichtRef: ref, zielMitarbeiterId: "ma-clara" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

describe("S092-2 · la corbeille rend la Schicht", () => {
  it("① une demande retiree laisse la Schicht libre", async () => {
    const eins = await tausch("ma-anna", "Anna Krause");
    await repo.antragLoeschen(eins.id, "Termin verschoben");
    const zwei = await tausch("ma-bertil", "Bertil Sand");
    expect(zwei.id).not.toBe(eins.id);
    expect(zwei.schichtRef).toEqual(SCHICHT);
    // Et la piece retiree est bien restee retiree : on n'a pas gagne la
    // Schicht en la ressuscitant.
    const sichtbar = (await repo.uebersicht()).antraege.map((x) => x.id);
    expect(sichtbar).toContain(zwei.id);
    expect(sichtbar, "la corbeille n'est pas une liste").not.toContain(eins.id);
    expect((await repo.papierkorb()).map((x) => x.id)).toContain(eins.id);
  });

  it("② la regle du 03.09 ne se desserre pas : deux demandes VIVANTES, la seconde refusee", async () => {
    await tausch("ma-anna", "Anna Krause");
    await expect(tausch("ma-bertil", "Bertil Sand"))
      .rejects.toThrow(/schon ein Antrag/);
    // …et une AUTRE Schicht reste libre : le refus ne porte que sur la case.
    const woanders = await tausch("ma-bertil", "Bertil Sand", ANDERE);
    expect(woanders.schichtRef).toEqual(ANDERE);
  });

  it("③ et le doublon ne rentre pas par la porte de la corbeille", async () => {
    const eins = await tausch("ma-anna", "Anna Krause");
    await repo.antragLoeschen(eins.id, "Termin verschoben");
    await tausch("ma-bertil", "Bertil Sand");
    await expect(repo.antragWiederherstellen({ id: eins.id, grund: "Termin wieder da",
      akteur: "EL", rolle: "einsatzleiter" })).rejects.toThrow(/schon ein Antrag/);
  });

  it("④ deux retraits de suite, puis un depot : la Schicht reste disponible", async () => {
    for (const [ma, name] of [["ma-anna", "Anna Krause"], ["ma-bertil", "Bertil Sand"]]) {
      const a = await tausch(ma, name);
      await repo.antragLoeschen(a.id, "zurueckgezogen");
    }
    const dritt = await tausch("ma-clara-2", "Clara Vogt");
    expect(dritt.schichtRef).toEqual(SCHICHT);
    expect((await repo.papierkorb())).toHaveLength(2);
  });
});
