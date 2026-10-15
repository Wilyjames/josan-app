// ============================================================
//  LAUF 4 · K7 · CE QUI A ÉTÉ PORTÉ DANS LE DREHBUCH, ET RIEN D'AUTRE.
//
//  La table des 159 a été SIGNÉE au train 63 par sa preuve rejouée à la pose
//  (68 résolus, 91 à poser, 0 faute, 0 dérive). Ce banc garde le PORT de ses
//  résolus : qu'ils y soient tous, qu'ils y soient avec leur preuve, et surtout
//  que RIEN D'AUTRE n'ait bougé — ni une ligne « ancre à poser », ni un autre
//  lot, ni un autre champ. Porter une table signée est une écriture dans le
//  Drehbuch : elle se prouve, elle ne se raconte pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { liesDrehbuch } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { ankerPruefen } from "../../../scripts/v10/lauf4/code-anker.mjs";
import { LOTS_K7, dateienFuer } from "../../../scripts/v10/lauf4/leser-anker.mjs";
import { zuTragen, tragen, istPraefix, alsSelektor } from "../../../scripts/v10/lauf4/leser-anker-tragen.mjs";

const TAB = JSON.parse(readFileSync(dateienFuer(LOTS_K7).tabelle, "utf8"));
const { karte, draussen } = zuTragen(TAB);

describe("LAUF 4 · le port des résolus de la table signée", () => {
  it("① tout ce que la table demande de porter EST porté", () => {
    const r = tragen(karte, { schreiben: false });
    expect(r.citations, `${r.citations} citation(s) restent à porter`).toBe(0);
  });

  it("② chaque citation portée nomme son ancre ET sa preuve", () => {
    // ATTENTION À L'IDENTITÉ : cinq résolus se résolvent vers EUX-MÊMES (les
    // tables gelées, `chefin-digest` -> « chefin-digest »). Leur nom ne change
    // pas ; ce qui prouve le port est la PREUVE ajoutée, pas un nom différent.
    // Et une ancre cible peut être citée par un geste qu'on n'a jamais touché :
    // on ne lui réclame donc pas de preuve. Ce qui se vérifie est : toute
    // preuve présente est bien formée, et il y en a au moins autant que portées.
    const { gesten } = liesDrehbuch();
    let avecPreuve = 0, tablesGelees = 0;
    for (const g of gesten) {
      if (!LOTS_K7.includes(g.quelle)) continue;
      for (const l of Array.isArray(g.lesen) ? g.lesen : []) {
        if (!l || !l.ankerQuelle) continue;
        avecPreuve++;
        expect(l.ankerQuelle, `${g.id} : preuve mal formée`).toMatch(/^src\/.+:\d+/);
        // TROIS FORMES DE PREUVE, et la troisième est une asymétrie connue.
        //  · un sélecteur CSS (`.chat-abt-karte`) : le joueur le consomme tel quel ;
        //  · une ancre du relevé : `ankerPruefen` la rend ;
        //  · une TABLE GELÉE (`D4_ANKER`, `BEFEHLE`) : l'app la pose, le joueur
        //    la trouve, mais `code-anker.mjs` NE LA LIT PAS — refus assumé du
        //    push 18, parce que suivre les imports admettrait du même coup
        //    `REF_TABELLEN`, dont les ancres ne sont jamais rendues. Sa preuve
        //    est donc la PAIRE table + lieu de rendu, et c'est ce que porte
        //    `ankerQuelle` (« …sichten.js:70 (rendu …TeamleiterBereich.jsx:443) »).
        const parTableGelee = / \(rendu src\/.+:\d+\)$/.test(l.ankerQuelle);
        if (!/^[.#[]/.test(l.anker) && !parTableGelee)
          expect(ankerPruefen(l.anker).vorschlag, `${l.anker} doit être au relevé`).toBeUndefined();
        if (parTableGelee) tablesGelees++;
      }
    }
    expect(avecPreuve, "moins de preuves que de citations portées").toBeGreaterThanOrEqual(181);
    // les cinq noms de table gelée (28 citations) sont portés et jouables, et
    // le relevé les appelle pourtant encore « absents » : c'est mesuré ici pour
    // que personne ne prenne ce reste pour une ancre manquante.
    expect(tablesGelees, "les citations de table gelée ont disparu du port").toBeGreaterThanOrEqual(28);
  });

  it("③ les HUIT non portables sont restés dehors, et chacun dit pourquoi", () => {
    // Cinq PRÉFIXES (l'app construit l'ancre, le littéral n'en est que le début)
    // et trois PRISES RÉELLES MAIS NON PORTABLES (une classe CSS, un attribut
    // propre : `selektorVon` les consommerait, mais le répétiteur à sec et le
    // banc ⑩ résolvent au relevé littéral — mesuré, deux gestes du 14.12
    // devenaient ANKER_FEHLT). Deux motifs, aucun au jugé.
    expect(draussen.length).toBe(8);
    const praefixe = draussen.filter((d) => istPraefix(d.anker));
    const selektoren = draussen.filter((d) => /^(?:classe|klasse)\s|^attribut\s/.test(d.anker));
    expect(praefixe.length).toBe(5);
    expect(selektoren.length).toBe(3);
    expect(praefixe.length + selektoren.length).toBe(draussen.length);
    for (const d of draussen) expect(String(d.grund).length, d.nom).toBeGreaterThan(20);
    // ils sont donc encore dans le Drehbuch sous leur nom de fiche
    const { gesten } = liesDrehbuch();
    const restants = new Set();
    for (const g of gesten) {
      if (!LOTS_K7.includes(g.quelle)) continue;
      for (const l of Array.isArray(g.lesen) ? g.lesen : []) if (l && draussen.some((d) => d.nom === l.anker)) restants.add(l.anker);
    }
    expect([...restants].sort()).toEqual(draussen.map((d) => d.nom).sort());
  });

  it("④ les « ancre à poser » n'ont PAS été touchées", () => {
    const aPoser = new Set(TAB.zeilen.filter((z) => z.proposition === "ancre-a-poser").map((z) => z.nom));
    const { gesten } = liesDrehbuch();
    const vus = new Set();
    for (const g of gesten) {
      if (!LOTS_K7.includes(g.quelle)) continue;
      for (const l of Array.isArray(g.lesen) ? g.lesen : []) if (l && aPoser.has(l.anker)) vus.add(l.anker);
    }
    expect(vus.size, "une ligne « ancre à poser » a disparu du Drehbuch").toBe(aPoser.size);
  });

  it("⑤ les autres lots n'ont pas bougé, et le schéma tient", () => {
    const { gesten, fehler } = liesDrehbuch();
    expect(fehler).toEqual([]);
    // PAS DE COMPTE GELÉ ICI. K7 l'a appris à son push 5 : un banc qui fige un
    // nombre rougit au premier train qui ajoute un geste, et le train 63 en a
    // ajouté un (7 281 -> 7 282). Ce qui doit tenir est un PLANCHER et le
    // schéma, pas une égalité de recensement.
    // 7 281 -> 7 278 le 15.10 (K4, `a894b416c`) : `chatRepository` déclare
    //  `abteilungPosteingang` en lecture seule depuis le 23.09.2026 (bloc BE,
    //  tour 3), mais un bloc de commentaire entre l'accolade et `nurLesen`
    //  empêche le découpeur statique qui construit `gate-sweep.json`
    //  (`g8-bildschirm-je-tuer.mjs`) de le voir — vérifié par K4 dans la
    //  source, confirmant le relevé d'A2. Le générateur de kontrolle
    //  continuait donc à présumer ce nom en écriture, et le Drehbuch portait
    //  cinq gestes de passage/essai d'une porte que l'app ne traite plus en
    //  écriture. Leur retrait (`drehbuch/2026-12-05.kontrolle.json`) est une
    //  baisse JUSTE du compte, pas une perte de couverture : le plancher
    //  descend avec elle, daté, plutôt que de rester un chiffre dont plus
    //  personne ne saurait pourquoi il a bougé.
    expect(gesten.length).toBeGreaterThanOrEqual(7278);
    // Aucun nom porté ne subsiste SANS SA PREUVE dans mes lots. Les cinq dont
    // l'ancre est son propre nom gardent ce nom : ce qui les distingue d'un
    // non-porté est la preuve, et c'est elle qu'on exige.
    const portes = new Set(karte.keys());
    for (const g of gesten) {
      if (!LOTS_K7.includes(g.quelle)) continue;
      for (const l of Array.isArray(g.lesen) ? g.lesen : []) {
        if (!l || !portes.has(l.anker)) continue;
        const z = karte.get(l.anker);
        expect(z.anker, `${g.id} : ${l.anker} aurait dû changer de nom`).toBe(l.anker);
        expect(l.ankerQuelle, `${g.id} : ${l.anker} porté sans preuve`).toBe(z.quelle);
      }
    }
    // …ET LES AUTRES LOTS N'ONT PAS BOUGÉ.
    // 14.10.2026 (push 29) — CE CONTRÔLE EXIGEAIT UN RECOUVREMENT, ET IL A
    //  DISPARU. Il demandait qu'au moins un nom PORTÉ soit encore cité hors de
    //  mes lots, pour que la phrase « ils subsistent intacts » porte sur
    //  quelque chose. Depuis que le relevé lit les tables gelées rendues, les
    //  six noms partagés avec `v3` se résolvent seuls : ils ont quitté le tas,
    //  donc la carte du port, et le recouvrement est tombé à zéro. Exiger un
    //  nombre positif, c'était exiger qu'une réparation n'ait pas lieu.
    //  L'INVARIANT, LUI, N'A PAS CHANGÉ, et il se dit mieux sur TOUTE la table
    //  que sur la seule carte du port : le port écrit `ankerQuelle` dans MES
    //  lots et nulle part ailleurs. Mesuré sur l'arbre du jour, cela porte sur
    //  des centaines de citations réelles de `v3`, `kontrolle` et `deckung` —
    //  le contrôle reste plein, et il ne dépend plus d'un hasard de tas.
    const deMaTable = new Set(TAB.zeilen.map((z) => z.nom));
    for (const z of TAB.portees || []) deMaTable.add(typeof z === "string" ? z : z.nom);
    let ailleurs = 0;
    const fautes = [];
    for (const g of gesten) {
      if (LOTS_K7.includes(g.quelle)) continue;
      for (const l of Array.isArray(g.lesen) ? g.lesen : []) {
        if (!l || !deMaTable.has(l.anker)) continue;
        ailleurs++;
        if (l.ankerQuelle) fautes.push(`${g.quelle}/${g.id} : ${l.anker}`);
      }
    }
    expect(ailleurs, "aucune citation hors de mes lots : le contrôle serait vide").toBeGreaterThan(0);
    expect(fautes, "le port a écrit une preuve hors de mes lots").toEqual([]);
  });

  it("⑥ la prose du registre devient le sélecteur que le joueur consomme", () => {
    expect(alsSelektor("classe .lm-det")).toBe(".lm-det");
    expect(alsSelektor("attribut [data-uw-stand]")).toBe("[data-uw-stand]");
    expect(alsSelektor("akte.schirm")).toBe("akte.schirm");
  });
});
