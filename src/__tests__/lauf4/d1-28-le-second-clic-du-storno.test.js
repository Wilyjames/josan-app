// ============================================================
//  LAUF 4 · D1 · LE SECOND CLIC DU STORNO : LA PORTE CONVERGE-T-ELLE ?
//
//  15.10.2026 · ATTRIBUÉ PAR LA COORDINATRICE. K12 a durci son
//  `schreibwegNah` sur `l4c-k12` (`c3338ab73`) et
//  `sonstigeAntraegeRepository.schichtStorniert` est passé VERT → ROUGE sur
//  le DOUBLE CLIC : « aucun refus de second clic sur son chemin d'écriture ».
//
//  LA QUESTION À MESURER, ses mots : UN SECOND APPEL À `schichtStorniert`
//  SUR LA MÊME Schicht ÉCRIT-IL DEUX FOIS ? Si oui c'est un défaut d'app ;
//  si la porte CONVERGE, c'est une fausse accusation ET LA FICHE DOIT LE DIRE.
//
//  CE QUE J'AI LU AVANT DE MESURER (et qui ne remplace pas la mesure) :
//    · `schichtStorniert` (antraege/repository.js:1329) ne fait rien
//      elle-même : elle résout une clef et délègue à
//      `antraegeEntfallenLassen` (:182) ;
//    · celle-ci ne prend que les demandes OUVERTES
//      (`antragOffen(a.status)`, :187) et sort AVANT tout `sSet` quand il n'y
//      a aucune prise : `if (!treffer.length) return [];` (:189) ;
//    · le premier passage pose le statut `"entfallen"` (`entfallenMarke`,
//      :202), et `"entfallen"` est DANS `ANTRAG_ERLEDIGT`
//      (antraege/logic.js:81) — donc `antragOffen("entfallen")` est faux.
//
//  LA DIFFÉRENCE QUI FAIT LA FAUSSE ACCUSATION : l'instrument de K12 cherche
//  un REFUS de second clic sur le chemin d'écriture. La porte n'en a pas, et
//  n'en a pas besoin : elle CONVERGE — le second passage ne trouve plus rien
//  d'ouvert, n'écrit pas, ne journalise pas, ne sonne pas.
//
//  UNE PORTE QUI CONVERGE N'A PAS BESOIN DE REFUSER LE SECOND CLIC : CE QUE
//  LE SECOND CLIC NE PEUT PLUS CHANGER, IL N'A PAS À ÊTRE EMPÊCHÉ DE LE
//  TOUCHER. EXIGER LE REFUS LÀ, C'EST EXIGER UNE GARDE CONTRE UN GESTE QUI
//  N'A PLUS D'OBJET.
//
//  ET LE ZÉRO EST SOUS TÉMOIN (clause ⑤) : si l'on ROUVRE la demande entre
//  les deux appels, le second appel ÉCRIT — donc mon « il n'écrit pas » mesure
//  bien l'écriture, pas un chemin jamais pris.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { zustandSetzen, zustandNehmen, fussabdruck, unterschiede,
  neueJournalEintraege, neueMeldungen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { sonstigeAntraegeRepository } from "../../modules/antraege/repository.js";
import { sGet, sSet } from "../../lib/storage.js";

const RACINE = path.resolve(import.meta.dirname, "../../../docs/AUTOPILOT/VT2609/LAUF-4");
const JOUR = path.join(RACINE, "SCHNAPPSCHUSS-BANC-2026-11-26.json");
/** La case réelle du plan mesurée par `d1-27` — le Schicht-Tor la laisse
 *  passer, donc `antragStellen` ne refuse pas pour cette raison-là. */
const REF = { weekTag: "23.11-29.11.26", block: 0, tag: 3 };
const SONSTIGE_KEY = "state:sonstige_antraege";

const TAUSCH = {
  id: "d1-28-tausch", typ: "tausch", name: "Jonas Weber", mitarbeiterId: "m01",
  zielMitarbeiterId: "m05", grund: "Arzttermin am Donnerstag",
  schichtRef: REF,
};

async function demande() {
  const S = await sGet(SONSTIGE_KEY, null);
  return ((S && S.antraege) || []).find((a) => a && a.id === TAUSCH.id) || null;
}

describe("D1 · le second clic de `schichtStorniert`", () => {
  beforeEach(async () => {
    await zustandSetzen(JSON.parse(fs.readFileSync(JOUR, "utf8")).zustand);
    await sonstigeAntraegeRepository.antragStellen({ ...TAUSCH });
  });

  it("① ANTI-CREUX — la demande est bien déposée, OUVERTE, et porte la case du plan", async () => {
    const a = await demande();
    expect(a, "le dépôt a passé la décision 37 et le Schicht-Tor").toBeTruthy();
    expect(a.status, "elle attend encore un geste").not.toBe("entfallen");
    expect(a.schichtRef).toEqual(REF);
  });

  it("② LE PREMIER APPEL FERME — il prend la demande, et il écrit", async () => {
    const vor = await zustandNehmen();
    const pris = await sonstigeAntraegeRepository.schichtStorniert({ schichtRef: REF, akteur: "d1-28" });
    const nach = await zustandNehmen();
    expect(pris.map((a) => a.id), "le premier passage prend la demande").toEqual([TAUSCH.id]);
    expect((await demande()).status).toBe("entfallen");
    expect(unterschiede(fussabdruck(vor), fussabdruck(nach)).length,
      "le premier passage CHANGE le monde — sinon la clause ③ ne prouverait rien").toBeGreaterThan(0);
    expect(neueJournalEintraege(vor, nach).map((e) => e.aktion),
      "trace n°158 au premier passage").toContain("antrag_entfallen");
  });

  it("③ LE SECOND APPEL N'ÉCRIT PAS — ni magasin, ni journal, ni cloche", async () => {
    await sonstigeAntraegeRepository.schichtStorniert({ schichtRef: REF, akteur: "d1-28" });
    const vor = await zustandNehmen();
    const pris = await sonstigeAntraegeRepository.schichtStorniert({ schichtRef: REF, akteur: "d1-28" });
    const nach = await zustandNehmen();
    expect(pris, "le second passage ne prend rien").toEqual([]);
    expect(unterschiede(fussabdruck(vor), fussabdruck(nach)),
      "le second clic a touché le monde").toEqual([]);
    expect(neueJournalEintraege(vor, nach).map((e) => e.aktion),
      "le second clic a écrit une trace pour un geste sans objet (Q20)").toEqual([]);
    expect(neueMeldungen(vor, nach).map((n) => n.id),
      "le second clic a resonné").toEqual([]);
  });

  it("④ ET UN TROISIÈME, ET UN QUATRIÈME : la convergence n'est pas un coup de chance", async () => {
    await sonstigeAntraegeRepository.schichtStorniert({ schichtRef: REF, akteur: "d1-28" });
    const vor = await zustandNehmen();
    for (let i = 0; i < 3; i++)
      expect(await sonstigeAntraegeRepository.schichtStorniert({ schichtRef: REF, akteur: "d1-28" })).toEqual([]);
    expect(unterschiede(fussabdruck(vor), fussabdruck(await zustandNehmen()))).toEqual([]);
  });

  it("⑤ TÉMOIN DU ZÉRO — si la demande ROUVRE, le second appel ÉCRIT", async () => {
    await sonstigeAntraegeRepository.schichtStorniert({ schichtRef: REF, akteur: "d1-28" });
    // On rouvre la demande À LA MAIN dans le magasin : le second appel
    // retrouve une prise. Si le zéro de ③ venait d'un chemin jamais pris,
    // cette clause rendrait zéro elle aussi.
    const S = await sGet(SONSTIGE_KEY, null);
    await sSet(SONSTIGE_KEY, { ...S, antraege: S.antraege.map((a) =>
      (a && a.id === TAUSCH.id ? { ...a, status: "beantragt" } : a)) });
    const vor = await zustandNehmen();
    const pris = await sonstigeAntraegeRepository.schichtStorniert({ schichtRef: REF, akteur: "d1-28" });
    const nach = await zustandNehmen();
    expect(pris.map((a) => a.id), "une demande rouverte est reprise").toEqual([TAUSCH.id]);
    expect(unterschiede(fussabdruck(vor), fussabdruck(nach)).length,
      "et elle fait bouger le monde — le zéro de ③ est donc une mesure").toBeGreaterThan(0);
  });

  it("⑥ LE DOUTE N'ÉCRIT JAMAIS — une référence illisible rend une clef nulle et ne touche à rien", async () => {
    const vor = await zustandNehmen();
    for (const arg of [{}, { schichtRef: null }, { schichtKey: "pas-une-clef" },
      { schichtRef: { weekTag: "23.11-29.11.26" } }])
      expect(await sonstigeAntraegeRepository.schichtStorniert(arg),
        `argument ${JSON.stringify(arg)}`).toEqual([]);
    expect(unterschiede(fussabdruck(vor), fussabdruck(await zustandNehmen())),
      "un argument illisible a écrit").toEqual([]);
  });
});
