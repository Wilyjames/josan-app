// ============================================================
//  LAUF 4 · GS-0 · D3 ⑪ — LES DEUX DERNIERS RÜCKWEG DE D3 : DEUX PHRASES QUE
//  LE RÉSOLVEUR NE SAIT PAS LIRE, ET DEUX REFUS QUE LE BANC FABRIQUE.
//
//  CE QUE LA PREUVE DIT — dans les deux cas le geste ALLER a RÉUSSI, et c'est
//  l'appel de l'inverse qui se fait refuser :
//    · `fahrgemeinschaftenRepository.durchgefuehrtSetzen` (11-28:682)
//      « durchgefuehrtSetzen refuse : Fahrgemeinschaft nicht gefunden. »
//    · `todoRepository.aufgabeErinnerungenSenden` (12-08:203)
//      « aufgabeErinnerungenZuruecknehmen refuse : Für diese Aufgabe steht
//        keine Erinnerung offen »  — alors que l'aller venait de rendre
//      `{ faellig: 1, neu: 1, ids: ["aufgabe:aab0f0a8-…:erinnerung"] }`.
//
//  LES DEUX RECETTES DÉCRIVENT LEUR DONNÉE AU LIEU DE LA PORTER (`kontrollen.mjs`) :
//    id:        "{id de la Fahrgemeinschaft Bestätigt VT2609-B01 Frankfurt du 2026-11-28 (m03 + m04 + m05)}"
//    aufgabeId: "{id de l'Aufgabe du Lohn échue le 07.12.}"
//  C'est `beschreibungenAufloesen` qui doit les résoudre, et il ne dispose que
//  de QUATRE indices : un homme (M07), un chantier (B05), un montant en €, un
//  nom entre guillemets (`aufrufer.mjs`, `hinweise`). Son auteur a mesuré le
//  reste : « 507 ne portent aucun indice ».
//
//  ① `aufgabeId` — LA LISTE LUE N'EST PAS CELLE DU CHAMP, ET LA PREUVE EST
//  D'UNE LIGNE DE SOURCE. `listeDerTor` essaie les méthodes de lecture dans
//  l'ordre `uebersicht, liste, list, alle, laden, lesen` — et
//  `todoRepository.uebersicht` EST la vue de la KOORDINATION :
//      todo/repository.js:64   async uebersicht() { return koordinationRepository.uebersicht(); }
//  Le champ `aufgabeId` reçoit donc l'identifiant d'un enregistrement de
//  koordination, et la porte sœur répond, à juste titre, « Für diese Aufgabe
//  steht keine Erinnerung offen » : l'identifiant n'est pas celui d'une
//  Aufgabe. C'est MOT POUR MOT la cause que l'auteur du résolveur avait déjà
//  nommée pour une autre porte — « LA LISTE QUE LA PORTE TIENT NE RÉPOND PAS
//  TOUJOURS AU CHAMP QU'ON RÉSOUT … pour `unterkunftRepository
//  .nachfassBestaetigen`, la seule méthode de lecture est `liste()`, qui rend
//  les MAISONS — le champ `belegungId` recevait donc l'identifiant d'une MAISON,
//  et le refus était fabriqué par le banc. » Le repli `sammlungAus` ne sauve
//  pas ce cas : les enregistrements de koordination ne portent pas de
//  collection « aufgaben ».
//
//  ② `id` de la Fahrgemeinschaft — AUCUN DES QUATRE INDICES NE DÉSIGNE CELLE
//  QUE LA PHRASE NOMME. La phrase nomme un chantier (B01) et trois hommes, mais
//  l'indice d'homme est INERTE sur une Fahrgemeinschaft : elle porte `fahrer`
//  et `mitfahrer[].maId`, jamais `maId` ni `mitarbeiterId` à plat — relevé par
//  le lot GS③ lui-même, qui a ESSAYÉ d'ajouter ces champs et a RETIRÉ l'essai
//  après mesure (« vingt-cinq gestes rendus INJOUABLES pour ZÉRO cellule
//  gagnée »). Reste l'indice de chantier : toutes les Fahrgemeinschaften de
//  B01 du corpus y répondent, et `satzWaehlen` prend « la dernière des
//  candidates ». La phrase nomme UNE Fahrgemeinschaft précise — le 28.11, en
//  statut Bestätigt, avec m03 + m04 + m05 — et aucune de ces trois précisions
//  n'est lisible par le résolveur. Ce banc le mesure sur un parc où la
//  dernière candidate n'est PAS celle que la phrase décrit.
//
//  CE QUE JE NE CORRIGE PAS, ET POURQUOI. Les deux remèdes sont dans
//  l'instrument, chez **K2** (`banc/aufrufer.mjs`), et aucun n'est d'une ligne :
//    · pour ①, choisir la méthode de lecture d'après le CHAMP qu'on résout, ou
//      déclarer la liste dans la fiche — `uebersicht` d'abord est un ordre qui
//      convient à la plupart des portes et trahit celles qui délèguent leur vue ;
//    · pour ②, savoir lire une DATE et un STATUT dans la phrase — l'auteur a
//      déjà écrit ce qu'il faut (« que `satzWaehlen` puisse rendre “je ne sais
//      pas choisir” SANS tuer le geste, pour que l'adaptateur de la porte ait sa
//      chance … C'est une couture de `argumenteBauen`, à mesurer par K2 »).
//  Et un INJOUABLE NOMMÉ vaudrait mieux que ces deux rouges : les deux portes
//  sont justes, et chacune refuse exactement ce qu'elle doit refuser.
//  **Aucune ligne de produit ne change dans ce banc.**
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const F = await import("../../modules/fahrgemeinschaft/repository.js");
const { fahrgemeinschaftenRepository, FAHRGN_KEY } = F;
const T = await import("../../modules/todo/repository.js");
const { todoRepository } = T;
const { argumenteBauen, beschreibungVon } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");

const TODO = "src/modules/todo/repository.js";
const AUFRUFER = "scripts/v10/lauf4/banc/aufrufer.mjs";
/** Les deux phrases, recopiées des recettes du registre. */
const PHRASE_FG = "{id de la Fahrgemeinschaft Bestätigt VT2609-B01 Frankfurt du 2026-11-28 (m03 + m04 + m05)}";
const PHRASE_AUFGABE = "{id de l'Aufgabe du Lohn échue le 07.12.}";
const CTX = { tag: "2026-11-28", akteur: { name: "Nils Broder", drole: "fahrgemeinschaft" } };

/** Deux Fahrgemeinschaften du MÊME chantier : celle que la phrase décrit
 *  (28.11, Bestätigt, m03+m04+m05) et une autre, plus récente dans la liste. */
const FG_DECRITE = { id: "gs0-fg-28-11", datum: "2026-11-28", baustelle: "VT2609-B01 Frankfurt",
  status: "Bestätigt", fahrer: { maId: "m03", name: "Camille Perrin" },
  mitfahrer: [{ maId: "m04", name: "Oliver Grant" }, { maId: "m05", name: "Lukas Brandt" }], empfangen: {} };
const FG_AUTRE = { id: "gs0-fg-30-11", datum: "2026-11-30", baustelle: "VT2609-B01 Frankfurt",
  status: "Vorschlag", fahrer: { maId: "m07", name: "Nina Weber" }, mitfahrer: [], empfangen: {} };

beforeEach(async () => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("LAUF 4 · GS-0 · D3 ⑪ deux phrases que le résolveur ne sait pas lire", () => {
  it("① todoRepository.uebersicht EST la vue de la koordination — la liste lue n'est pas celle du champ", () => {
    // la ligne de source, d'abord : c'est elle toute la cause
    expect(readFileSync(TODO, "utf8"))
      .toContain("async uebersicht() { return koordinationRepository.uebersicht(); }");
    // et l'ordre dans lequel le banc essaie les méthodes de lecture
    const a = readFileSync(AUFRUFER, "utf8");
    expect(a).toContain('const LESE_METHODEN = ["uebersicht", "liste", "list", "alle", "laden", "lesen"];');
    // `uebersicht` est essayée AVANT toute autre : la porte todo répond donc
    // avec la koordination, et c'est de là que sortira l'« aufgabeId ».
    expect(typeof todoRepository.uebersicht).toBe("function");
  });

  it("② la phrase de l'Aufgabe ne porte AUCUN des quatre indices du résolveur", () => {
    expect(beschreibungVon(PHRASE_AUFGABE)).toBe(PHRASE_AUFGABE);   // elle EST une description
    expect(/\bM\d\d\b/i.test(PHRASE_AUFGABE)).toBe(false);          // pas d'homme
    expect(/\bB\d\d\b/.test(PHRASE_AUFGABE)).toBe(false);           // pas de chantier
    expect(/(\d[\d.,]*)\s*€/.test(PHRASE_AUFGABE)).toBe(false);     // pas de montant
    expect(/[«"]([^»"]{3,40})[»"]/.test(PHRASE_AUFGABE)).toBe(false); // pas de nom cité
    // ce qu'elle nomme — « du Lohn », « échue le 07.12 » — n'a aucun lecteur
  });

  // 05.11.2026 (lot S2) — CORRIGÉ PAR LE RÉSOLVEUR DES GABARITS
  //  (scripts/v10/lauf4/gabarit-aufloesen.mjs) : il lit le statut, le jour et
  //  TOUS les hommes nommés (conducteur et passagers) sur la Fahrgemeinschaft.
  //  Ce témoin disait le défaut ; il tient désormais la correction.
  it("③ JOUÉ : la Fahrgemeinschaft résolue EST celle que la phrase décrit (lot S2)", async () => {
    await S.sSet(FAHRGN_KEY, { fahrgemeinschaften: [FG_DECRITE, FG_AUTRE] });
    const tor = await torAufloesen("fahrgemeinschaftenRepository.durchgefuehrtSetzen", {});
    const b = await argumenteBauen("fahrgemeinschaftenRepository.durchgefuehrtSetzen",
      { id: PHRASE_FG, ja: false, akteur: "Nils Broder" }, { ...CTX, tor });
    const trace = (b.aufgeloest || []).find((x) => x.feld === "id");
    expect(trace).toBeTruthy();
    expect(trace.phrase).toBe(PHRASE_FG);
    // la phrase décrit celle du 28.11 en statut Bestätigt ; le résolveur
    // prenait « la dernière des candidates » du chantier nommé (FG_AUTRE).
    expect(trace.gewaehlt).toBe(FG_DECRITE.id);
    expect(trace.gewaehlt).not.toBe(FG_AUTRE.id);
  });

  it("④ TÉMOIN : la porte accepte très bien l'identifiant que la phrase décrit", async () => {
    await S.sSet(FAHRGN_KEY, { fahrgemeinschaften: [FG_DECRITE, FG_AUTRE] });
    const r = await fahrgemeinschaftenRepository.durchgefuehrtSetzen(FG_DECRITE.id, false, "Nils Broder");
    expect(r).toBeTruthy();
    expect(r.id).toBe(FG_DECRITE.id);
    // et elle refuse, à juste titre, un identifiant qui n'est pas une Fahrgemeinschaft
    await expect(fahrgemeinschaftenRepository.durchgefuehrtSetzen("gs0-pas-une-fg", false, "Nils Broder"))
      .rejects.toThrow(/Fahrgemeinschaft nicht gefunden/);
  });
});
