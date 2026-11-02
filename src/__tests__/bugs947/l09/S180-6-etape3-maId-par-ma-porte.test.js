// ============================================================
//  BUGS-947 · L09 — ÉTAPE ③ : LE `maId` DANS `bestaetigung/repository.js`.
//
//  La maison a tranché la forme de la clef (`zuweisung-status-woche:<maId>:<tag>`)
//  et L11 l'a posée chez lui. Ce banc-ci ne mesure pas sa porte : il mesure
//  CE QUE LA MIENNE LUI DONNE.
//
//  POURQUOI IL FALLAIT L'ÉCRIRE. Le banc de L11
//  (`src/__tests__/bugs947/l11/S180-6-clef-de-semaine.test.js`) construit
//  l'avis lui-même et l'envoie par `notificationsRepository.sende`. Mesuré :
//  il est VERT avec et sans ma correction — il n'entre jamais par
//  `bestaetigungRepository`. Sa porte est donc couverte, et le chemin qui
//  l'alimente ne l'était par rien.
//
//  LES DEUX SITES, ET ILS NE SE RESSEMBLENT PAS :
//
//   · `antwort` — le `maId` EST DÉJÀ DANS `args` (il sert quatre lignes plus
//     bas pour solder la cloche). Il ne manquait qu'au keyage. Sans lui,
//     `zuweisungStatusId` keye par `maId || name` : deux homonymes qui
//     répondent la même chose sur la même Schicht s'écrasaient.
//
//   · `wocheBestaetigen` — le champ N'EST PAS LÀ. Cette porte reçoit
//     `{ tag, name, faellige, alleSchichten }`, parce que le magasin keye sa
//     semaine par `wKey(tag, name)`. Les `maId` vivent dans `faellige[]` et
//     désignent tous la même personne, celle que `name` nomme. On prend donc
//     LE PREMIER QUI EN PORTE UN — et non le premier tout court : une entrée
//     sans `maId` ne doit pas voler la place.
//
//  LA GARDE QUE L11 A VOULUE, ET QUE JE NE DÉFAIS PAS : sans `maId`,
//  `zuweisungStatusWocheId` rend `null` et l'avis part SANS id, donc il
//  s'empile comme hier. Pas de repli par le nom pour la semaine — deux
//  homonymes qui confirment la même semaine sont précisément le cas que
//  cette clef doit séparer. La clause ⑥ le vérifie, et elle doit rester verte.
//
//  Le montage suit celui de L11 (`setDemo(false)` + `_resetDemo()`) : en
//  démonstration la façade des notifications route vers un autre magasin.
//
//  CE QUI TOMBE SUR LE CODE D'AVANT — MESURÉ sur l'arbre de `HEAD`, la porte
//  seule remise en l'état, la grille de L11 TOUJOURS EN PLACE. C'est la
//  condition du relevé : tous les symboles importés ici existent déjà avant
//  ma correction, donc aucun rouge ne peut venir d'un symbole absent. Un
//  rouge sur un import ne prouverait rien du comportement.
//
//   ROUGE avant  ① `expected [ 2 avis ] to have a length of 1` — sans clef
//                   stable, le rejeu de la semaine ne se dédoublonne pas
//                ③ `expected 'nx-1792166345613-nn2bgu' to be
//                   'zuweisung-status-woche:ma-777:2026-W34'`
//                ④ même valeur, même cause : l'id est frappé par le MAGASIN
//                ⑤ `expected [ 1 avis ] to have a length of 2` — LE DÉFAUT
//                   PRIS SUR LE FAIT : le second homonyme a écrasé le premier
//                ⑦ la clause de source
//
//                ② dans sa forme réécrite (voir plus bas) : les deux ids sont
//                   deux `nx-…` du magasin et non les deux clefs stables
//
//   VERT avant   ⑥ et c'est juste : c'est la garde de L11, elle doit passer
//                   des deux côtés.
//
//   ② A ÉTÉ RÉÉCRITE PAR CE RELEVÉ, et c'est la leçon de la passe. Dans mon
//   premier jet elle comptait DEUX AVIS et passait AVANT comme APRÈS : avant
//   parce que RIEN ne dédoublonne, après parce que les deux clefs DIFFÈRENT.
//   Même sortie, deux causes d'ordre différent — la forte répondait du faible,
//   et j'aurais compté un vert pour une mesure. Le §13 du routage de L11
//   demandait la sonde dans sa forme juste (« deux `maId` différents donnent-ils
//   deux ids différents ? ») : la question porte sur les IDS, et sur leur forme
//   stable. Réécrite ainsi, elle est ROUGE avant
//   (`expected [ 'nx-…', 'nx-…' ] to deeply equal [ 'zuweisung-status-woche:…' ]`).
//
//   ⑧ RESTE NON DISCRIMINANTE, et je le nomme au lieu de la compter : c'est
//   une clause négative, et sur l'arbre d'avant la ligne n'existe pas du tout,
//   donc elle ne peut pas rougir. Elle garde l'avenir contre `faellige[0]`,
//   elle n'atteste pas le présent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { bestaetigungRepository } from "../../../modules/bestaetigung/repository.js";
import { notificationsRepository, _resetDemo } from "../../../modules/notifications/repository.js";
import { ZUWEISUNG_STATUS_WOCHE_PRAEFIX, ZUWEISUNG_STATUS_PRAEFIX }
  from "../../../modules/notifications/ereignisse.js";

const TAG = "2026-W34";
const PORTE = "src/modules/bestaetigung/repository.js";
const src = () => readFileSync(new URL("../../../../" + PORTE, import.meta.url), "utf8");

// `melde(...)` n'est PAS attendu par la porte (mesure : aucun `await` devant
// les deux appels). Lire juste apres `wocheBestaetigen` court donc apres la
// promesse : mon premier jet de ce banc lisait AVANT l'arrivee et comptait un
// avis de moins. Le defaut etait dans le banc, pas dans la correction — la
// sonde l'a montre en rendant la liste complete un appel plus tard.
const pose = async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0)); };
const avis = async () => { await pose(); return notificationsRepository.meldungenVomTyp(["zuweisung_status"]); };
const faellig = (schichtKey, maId) => ({ schichtKey, maId: maId || null });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  if (_resetDemo) _resetDemo();
  setVerlaufAkteur({ name: "Hans Müller", rolle: "mitarbeiter" });
});
afterEach(() => { setVerlaufAkteur(null); });

describe("L09 étape ③ · la semaine passe son identité par ma porte", () => {
  it("① confirmer DEUX FOIS la même semaine ne laisse qu'un avis", async () => {
    const args = { tag: TAG, name: "Hans Müller",
      faellige: [faellig("b0:t1:p0", "ma-777")], alleSchichten: [] };
    await bestaetigungRepository.wocheBestaetigen(args);
    expect(await avis()).toHaveLength(1);
    await bestaetigungRepository.wocheBestaetigen(args);
    expect(await avis(), "LA SEMAINE A SONNÉ DEUX FOIS").toHaveLength(1);
  });

  // LA SONDE DEMANDÉE PAR LE §13 DU ROUTAGE DE L11, textuellement : « deux
  // `maId` différents donnent-ils deux ids différents ? ». Mon premier jet
  // comptait DEUX AVIS — et ça ne discriminait rien, parce que le magasin
  // frappe de toute façon deux `nx-…` différents quand la clef stable manque.
  // Deux sorties identiques pour deux causes d'ordre différent : la forte
  // répondait du faible. La question se mesure sur les ids EUX-MÊMES, et sur
  // leur forme stable — là, le code d'avant tombe.
  it("② SONDE §13 — deux `maId` différents donnent deux ids STABLES différents", async () => {
    const base = { tag: TAG, name: "Hans Müller", alleSchichten: [] };
    await bestaetigungRepository.wocheBestaetigen({ ...base, faellige: [faellig("b0:t1:p0", "ma-111")] });
    await bestaetigungRepository.wocheBestaetigen({ ...base, faellige: [faellig("b0:t1:p0", "ma-777")] });
    const liste = await avis();
    expect(liste, "un homonyme a effacé l'autre").toHaveLength(2);
    const ids = liste.map((m) => m && m.id).sort();
    expect(ids, "les deux ids doivent être les deux clefs stables, pas deux `nx-…`").toEqual(
      [`${ZUWEISUNG_STATUS_WOCHE_PRAEFIX}ma-111:${TAG}`,
        `${ZUWEISUNG_STATUS_WOCHE_PRAEFIX}ma-777:${TAG}`].sort());
    expect(new Set(ids).size, "deux identités, deux clefs").toBe(2);
  });

  it("③ MON CAS — une première `faellige` SANS `maId` ne vole pas la place du suivant", async () => {
    const args = { tag: TAG, name: "Hans Müller", alleSchichten: [],
      faellige: [faellig("b0:t1:p0", null), faellig("b1:t3:p0", "ma-777")] };
    await bestaetigungRepository.wocheBestaetigen(args);
    const un = await avis();
    expect(un).toHaveLength(1);
    expect(un[0].id, "l'identité était là, une entrée plus loin")
      .toBe(`${ZUWEISUNG_STATUS_WOCHE_PRAEFIX}ma-777:${TAG}`);
    // et le rejeu ne double pas, puisque la clef a été frappée
    await bestaetigungRepository.wocheBestaetigen(args);
    expect(await avis()).toHaveLength(1);
  });

  it("④ la clef de semaine a la forme tranchée par la maison", async () => {
    await bestaetigungRepository.wocheBestaetigen({ tag: TAG, name: "Hans Müller",
      faellige: [faellig("b0:t1:p0", "ma-777")], alleSchichten: [] });
    const [a] = await avis();
    expect(a.id).toBe(`${ZUWEISUNG_STATUS_WOCHE_PRAEFIX}ma-777:${TAG}`);
    expect(a.id.startsWith(ZUWEISUNG_STATUS_PRAEFIX),
      "la semaine ne doit pas tomber dans la famille des Schichten").toBe(false);
  });

  it("⑤ `antwort` — deux HOMONYMES sur la MÊME Schicht gardent deux avis", async () => {
    const base = { tag: TAG, name: "Hans Müller", schichtKey: "b0:t1:p0",
      status: "pendeln", alleSchichten: [], ziel: {} };
    await bestaetigungRepository.antwort({ ...base, maId: "ma-111" });
    await bestaetigungRepository.antwort({ ...base, maId: "ma-777" });
    expect(await avis(), "le second homonyme a écrasé le premier").toHaveLength(2);
  });

  // ---- LA GARDE DE L11, QUE JE NE DÉFAIS PAS ----

  it("⑥ GARDE — sans aucun `maId`, le trou d'hier reste, délibérément", async () => {
    const args = { tag: TAG, name: "Hans Müller", alleSchichten: [],
      faellige: [faellig("b0:t1:p0", null)] };
    await bestaetigungRepository.wocheBestaetigen(args);
    await bestaetigungRepository.wocheBestaetigen(args);
    const liste = await avis();
    expect(liste.length, "sans identité, l'avis n'a pas d'id et s'empile — c'est voulu")
      .toBeGreaterThan(1);
    // MESURÉ, et mon premier jet l'avait supposé autrement : les deux avis
    // portent bien un id — mais frappé par le MAGASIN (`nx-1792…`), pas la
    // clef stable. C'est pour ça qu'ils ne se dédoublonnent pas. L'assertion
    // juste porte donc sur la FAMILLE de la clef, pas sur sa présence.
    expect(liste.some((m) => m && String(m.id || "").startsWith(ZUWEISUNG_STATUS_WOCHE_PRAEFIX)),
      "aucun avis ne devrait porter la clef stable de semaine").toBe(false);
    // Et la raison est chez L11, pas chez moi : `zuweisungStatusWocheId` rend
    // `null` sans `maId`, sans repli par le nom. Je ne le défais pas.
  });

  // ---- CLAUSES DE SOURCE : ancrées sur du texte, sur aucun numéro de ligne ----

  it("⑦ ma porte passe l'identité aux DEUX endroits", () => {
    const s = src();
    expect(s).toContain("maId: args.maId || null,");                       // antwort
    expect(s).toContain("const mitId = (args.faellige || []).find((f) => f && f.maId);");
    expect(s).toContain("maId: (mitId && mitId.maId) || null,");           // wocheBestaetigen
    expect(s).toContain("woche: true,");
  });

  // CLAUSE NÉGATIVE : elle ne peut pas rougir sur l'arbre d'avant, où la ligne
  // n'existe pas. Elle garde l'avenir, elle n'atteste pas le présent.
  it("⑧ et elle cherche le premier qui PORTE un `maId`, pas le premier tout court", () => {
    const s = src();
    expect(s).not.toContain("(args.faellige || [])[0].maId");
    expect(s).not.toContain("args.faellige[0]");
  });
});
