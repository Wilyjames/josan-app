// ============================================================
//  LAUF 4 · D1 — « AUCUN AVIS N'EST PARTI » SUR UNE CLOCHE QUI EST LÀ.
//
//  DEUX ENTRÉES ROUTÉES CHEZ MOI, LA MÊME PORTE À LA MÊME LIGNE sous deux
//  codes — `durchfuehrungRepository.setzen` (durchfuehrung/repository.js:232),
//  D-AVIS-QUI-NE-PART-PAS et D-JOURNAL-MUET, un geste chacune. COORD :
//  « Regarde-la UNE fois pour les deux : si c'est la même omission, c'est un
//  correctif et non deux. » Je l'ai regardée une fois. Ce n'est pas une
//  omission : c'est UN SEUL FAIT DU BANC, et il explique les deux codes.
//
//  LE GESTE ACCUSÉ, nommé : `2026-11-26|einsatzleiter|durchfuehrung-feststellen
//  |M05-B01-1300#v3`, chaîne T1 glied 4, Schicht `b5:t3:p0` (Lukas Brandt),
//  joué à 19:15. LA MESURE QUI TRANCHE EST DANS LA PREUVE ELLE-MÊME : 39
//  minutes plus tôt, à 18:36, un geste de CONTRÔLE du banc
//  (`2026-11-26|gf|veraltet|durchfuehrungRepository.setzen#kontrolle`) a joué
//  la MÊME porte sur la MÊME Schicht, deux fois, et son propre champ `werte`
//  l'écrit : « state:durchfuehrung porte les deux constats (Camille Perrin
//  nicht_durchgefuehrt, Lukas Brandt durchgefuehrt) ». Quand le geste du
//  Drehbuch arrive, LA SCHICHT EST DÉJÀ CONSTATÉE DURCHGEFÜHRT.
//
//  CE QUE LA MAISON FAIT ALORS, et pourquoi ce n'est pas un défaut :
//   · AU JOURNAL : rien. `if (!unveraendert)` (repository.js:313) — « on ne
//     journalise pas un no-op », Q20, 02.09.2026, TRANCHÉ PAR WILFRID et
//     écrit en toutes lettres dans la porte. Deux fois le même constat n'est
//     pas deux décisions.
//   · À LA CLOCHE : elle PART, et elle part sous un id DÉTERMINISTE par
//     Schicht (`durchfuehrung-ok:<tag>:<schichtKey>`, repository.js:443) —
//     « re-constater remplace, n'empile pas ». Le contenu étant identique,
//     `meldungUnveraendert` rend l'entrée d'origine (notifications
//     /repository.js:280) : aucune écriture, et la cloche garde son âge.
//   · CE QUE LE CONTRÔLE DU BANC VOIT : `neueMeldungen` (banc/sandkasten.mjs
//     :152) ne retient que les avis dont l'id N'EXISTAIT PAS AVANT. Une
//     cloche remplacée — ou réémise à l'identique — garde son id. Il ne voit
//     rien et conclut « aucun avis n'est parti ». Septième forme de fausse
//     accusation, mesurée par D2 et vérifiée par COORD.
//
//  CE BANC NE LIT PAS CE CODE : IL LE JOUE, aux portes réelles, sur le
//  magasin en mémoire, et il mesure avec L'INSTRUMENT DU BANC LUI-MÊME —
//  `neueMeldungen` et `neueJournalEintraege` sont IMPORTÉS de
//  `banc/sandkasten.mjs`, jamais recopiés (doctrine S-072). Si je réécrivais
//  le compteur, je mesurerais ma lecture de sa règle et non sa règle.
//
//  ET IL SE RÉFUTE : `D1_SANS_PRECEDENCE=1` retire le constat de 18:36. Le
//  geste du Drehbuch devient alors le PREMIER, et le banc doit rougir — un
//  journal naît, une cloche naît. Une clause qu'on peut satisfaire sans la
//  précédence ne prouverait rien de la précédence.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { meldungUnveraendert } from "../../modules/notifications/repository.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { zustandNehmen, neueMeldungen, neueJournalEintraege }
  from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";

/** Le geste accusé, champ pour champ — les valeurs viennent de la preuve du
 *  26.11 (`BEWEIS-BANC-2026-11-26.jsonl`) et de l'adaptateur du banc
 *  (`banc/aufrufer.mjs#durchfuehrung`), qui pose `status: "durchgefuehrt"` par
 *  défaut et transmet `maId`. */
const TAG = "23.11-29.11.26";
const SCHICHT = "b5:t3:p0";
const GESTE = Object.freeze({
  tag: TAG, name: "Lukas Brandt", maId: "m05", schichtKey: SCHICHT,
  status: "durchgefuehrt", grundId: undefined, notiz: undefined,
  akteur: "VT2609 Einsatzleitung · Marek Wolf", rolle: "einsatzleiter",
  baustelle: "VT2609-B01 Frankfurt", datumLabel: "Do 26.11.",
  schichtDatum: "2026-11-26",
});
/** Le constat de 18:36 : la MÊME porte, la MÊME Schicht, le MÊME statut, par
 *  un autre acteur — c'est tout ce que la précédence est. */
const PRECEDENCE = Object.freeze({ ...GESTE, akteur: "VT2609 Chefin", rolle: "chefin" });

const SANS_PRECEDENCE = process.env.D1_SANS_PRECEDENCE === "1";
const okCloches = (z) => (z.meldungen || [])
  .filter((n) => n && n.typ === "schicht_erfasst" && String(n.id || "").includes(SCHICHT));

async function welt() {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); _resetDemo();
}

describe("D1 · le constat déjà constaté : le journal se tait par décision, la cloche part sous son id", () => {
  beforeEach(welt);

  it("① LA PORTE N'EST PAS MUETTE — premier constat : une ligne au journal, une cloche", async () => {
    const vor = await zustandNehmen();
    await durchfuehrungRepository.setzen({ ...GESTE });
    const nach = await zustandNehmen();
    const journal = neueJournalEintraege(vor, nach);
    const avis = neueMeldungen(vor, nach);
    expect(journal.map((e) => e.aktion)).toEqual(["durchfuehrung_durchgefuehrt"]);
    expect(avis.map((n) => n.typ)).toEqual(["schicht_erfasst"]);
    // La cloche nomme l'homme et porte la Schicht dans son id : l'id est
    // déterministe, c'est ce qui permet le remplacement.
    expect(avis[0].an).toBe("ma:m05");
    expect(avis[0].id).toContain(TAG);
    expect(avis[0].id).toContain(SCHICHT);
  });

  it("② LE SECOND CONSTAT IDENTIQUE N'ÉCRIT RIEN AU JOURNAL — « on ne journalise pas un no-op » (Q20)", async () => {
    if (!SANS_PRECEDENCE) await durchfuehrungRepository.setzen({ ...PRECEDENCE });
    const vor = await zustandNehmen();
    await durchfuehrungRepository.setzen({ ...GESTE });
    const nach = await zustandNehmen();
    const journal = neueJournalEintraege(vor, nach);
    expect(journal.map((e) => e.aktion)).toEqual([]);
  });

  it("③ LA CLOCHE EST TOUJOURS LÀ, SOUS LE MÊME ID, INCHANGÉE", async () => {
    if (!SANS_PRECEDENCE) await durchfuehrungRepository.setzen({ ...PRECEDENCE });
    const vor = await zustandNehmen();
    const avant = okCloches(vor);
    await durchfuehrungRepository.setzen({ ...GESTE });
    const nach = await zustandNehmen();
    const apres = okCloches(nach);
    expect(avant.length).toBe(1);                   // la précédence l'a bien posée
    expect(apres.length).toBe(1);                   // une seule, pas deux empilées
    expect(apres[0].id).toBe(avant[0].id);          // le MÊME id
    expect(meldungUnveraendert(avant[0], apres[0])).toBe(true); // et le même contenu
  });

  it("④ ET L'INSTRUMENT DU BANC DIT « AUCUN AVIS N'EST PARTI » — la cloche est là, il ne la voit pas", async () => {
    if (!SANS_PRECEDENCE) await durchfuehrungRepository.setzen({ ...PRECEDENCE });
    const vor = await zustandNehmen();
    await durchfuehrungRepository.setzen({ ...GESTE });
    const nach = await zustandNehmen();
    expect(neueMeldungen(vor, nach)).toEqual([]);     // ce que le contrôle a mesuré
    expect(okCloches(nach).length).toBe(1);           // ce qui est vrai du monde
  });

  it("⑤ LE TÉMOIN CONTRAIRE — un constat qui CHANGE quelque chose parle, lui", async () => {
    await durchfuehrungRepository.setzen({ ...PRECEDENCE });
    const vor = await zustandNehmen();
    await durchfuehrungRepository.setzen({ ...GESTE, status: "nicht_durchgefuehrt", grundId: "krank" });
    const nach = await zustandNehmen();
    const journal = neueJournalEintraege(vor, nach);
    const avis = neueMeldungen(vor, nach);
    // DEUX LIGNES, et la seconde est MESURÉE, pas supposée : le constat
    // négatif pose aussi la pénalité de note (`bewertungEinmalig`, −5,
    // repository.js:402). Ma première écriture de cette clause n'en attendait
    // qu'une et elle a rougi — c'est le banc qui m'a appris la seconde.
    expect(journal.map((e) => e.aktion))
      .toEqual(["durchfuehrung_nicht_durchgefuehrt", "bewertung_hinzugefuegt"]);
    expect(avis.map((n) => n.typ)).toEqual(["schicht_nicht_durchgefuehrt"]);
    // Et la positive s'en va avec son fait : « un orphelin ne survit pas à
    // son parent » (n°184), dans les deux sens.
    expect(okCloches(nach).length).toBe(0);
  });

  it("⑦ LA LOI DES DEUX COLONNES, JOUÉE — la porte SŒUR du module se tait pareil", async () => {
    // COORD : « le journal muet reste à instruire séparément, et pour celui-là
    // la règle est : c'est une DÉCISION quand la maison dit POURQUOI et que
    // les portes SŒURS font pareil ; il en manque une, c'est un défaut. »
    // La maison dit pourquoi deux fois, en mots (repository.js:305 pour
    // `setzen`, :202 pour `sakraMeldung` — « un clic qui ne change rien n'est
    // pas un acte », et la MÊME autorité nommée). La seconde colonne ne se
    // lit pas, elle SE JOUE : la sœur, rappelée à l'identique, se tait aussi.
    const g = { weekTag: TAG, bi: 5, d: 3, pi: 0, schichtDatum: "2026-11-26",
      baustelle: GESTE.baustelle, name: GESTE.name, melder: "Sakra",
      status: "anwesend", vorher: null };
    const vor0 = await zustandNehmen();
    const premier = await durchfuehrungRepository.sakraMeldung(g);
    expect(premier).not.toBeNull();
    const nach1 = await zustandNehmen();
    expect(neueJournalEintraege(vor0, nach1).map((e) => e.aktion)).toEqual(["praesenz_sakra_gemeldet"]);
    // Rappelée avec pour « état d'avant » CE QU'ELLE VIENT ELLE-MÊME DE
    // RENDRE — pas une forme que j'aurais devinée. Ma première écriture
    // passait `{ status, grund }` et la clause a rougi : le champ s'appelle
    // `st` (`anwesenVorher`, logic.js:183), ce que la porte rend déjà.
    expect(await durchfuehrungRepository.sakraMeldung({ ...g, vorher: premier })).toBeNull();
    const nach2 = await zustandNehmen();
    expect(neueJournalEintraege(nach1, nach2).map((e) => e.aktion)).toEqual([]);
  });

  it("⑥ LA CAUSE EST LA PRÉCÉDENCE, PAS LE GESTE — le même geste, joué seul, écrit et sonne", async () => {
    const vor = await zustandNehmen();
    await durchfuehrungRepository.setzen({ ...GESTE });
    const nach = await zustandNehmen();
    expect(neueJournalEintraege(vor, nach).length).toBe(1);
    expect(neueMeldungen(vor, nach).length).toBe(1);
  });
});
