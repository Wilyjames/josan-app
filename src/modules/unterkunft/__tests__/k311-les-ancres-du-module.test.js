// ============================================================
//  01.10.2026 — CLAUSE 311 : LES ANCRES DU MODULE, DANS LES DEUX SENS.
//
//  PROPRIETAIRE, clause 311 : « tout ce qui a ete programmer depui lundi est
//  tellement moche en design que ca soit sur l ordinateur ou sur e tel..tout
//  ca doit etre redesigner d urgence... ».
//
//  POURQUOI DES ANCRES AVANT UN REDESSIN. L'étalon (docs/AUTOPILOT/
//  REDESIGN-311/ETALON.md) interdit de DÉPLACER et de RENOMMER une ancre, et
//  demande que leur compte soit le même avant et après. Relevé le 01.10 :
//  `UnterkunftUebersicht` en portait ZÉRO, `UnterkunftHaeuser` zéro, et le
//  conteneur une seule. Sur ces écrans cette preuve était vide de sens, et
//  une recette ne pouvait viser que des CLASSES — ce qui a fait échouer un
//  tour de campagne sur `.uk-karte` et `.uk-empty`. Elles sont donc posées
//  avant de redessiner, et déclarées dans `anker.js`.
//
//  CE BANC EST LE DÉCLENCHEUR DE CETTE DÉCLARATION. Une liste qu'on dérive du
//  JSX à l'exécution est toujours « juste » et ne garde plus rien : un
//  renommage passerait en silence. La liste est donc écrite à la main, et ce
//  banc croise les DEUX sens, parce qu'un seul laisse la moitié du mensonge
//  possible :
//   ① toute ancre déclarée est vraiment peinte dans son fichier ;
//   ② toute ancre peinte dans ces fichiers est déclarée.
//
//  ET UNE ANCRE N'EST PAS UNE PREUVE D'ÉCRAN : c'est une PRISE. La preuve
//  d'écran (les captures et les mesures à 375 px) reste due.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  UNTERKUNFT_ENTSCHEIDUNG_ANKER, UNTERKUNFT_ENTSCHEIDUNG_GABARIT,
  UNTERKUNFT_UEBERSICHT_ANKER, UNTERKUNFT_HAEUSER_ANKER, UNTERKUNFT_SEG_ANKER, UNTERKUNFT_GAST_ANKER,
} from "../anker.js";

const C = "src/modules/unterkunft/components/";
const ECRANS = [
  { nom: "Entscheidung", fichier: C + "UnterkunftEntscheidung.jsx",
    declarees: UNTERKUNFT_ENTSCHEIDUNG_ANKER, gabarits: UNTERKUNFT_ENTSCHEIDUNG_GABARIT },
  { nom: "Übersicht", fichier: C + "UnterkunftUebersicht.jsx",
    declarees: UNTERKUNFT_UEBERSICHT_ANKER, gabarits: [] },
  { nom: "Häuser", fichier: C + "UnterkunftHaeuser.jsx",
    declarees: UNTERKUNFT_HAEUSER_ANKER, gabarits: [] },
  { nom: "les onglets", fichier: C + "UnterkunftBereich.jsx",
    declarees: UNTERKUNFT_SEG_ANKER, gabarits: [] },
];

/** Ce que le fichier PEINT vraiment. Les valeurs composées à l'exécution
 *  (`data-anker={"…" + x}`) rendent leur préfixe, qui se termine par un point.
 *
 *  DEUX ÉCRITURES, ET IL FAUT LES DEUX. Un attribut JSX (`data-anker="x"`) et
 *  une PROPRIÉTÉ d'objet répandue ensuite (`{..., "data-anker": "x"}`, ce que
 *  fait `drowProps` de la vue d'ensemble pour la ligne d'alerte) arrivent
 *  toutes deux dans le DOM. Ne lire que la première a fait rougir ce banc sur
 *  une ancre bel et bien posée : l'instrument lisait une forme d'écriture, pas
 *  ce qui atteint l'écran. */
const peintes = (fichier) => [...new Set([...readFileSync(fichier, "utf8")
  .matchAll(/data-anker["']?\s*[:=]\s*\{?["'`]([^"'`{]+)/g)].map((m) => m[1]))];

describe("① Toute ancre déclarée est vraiment peinte", () => {
  for (const e of ECRANS) {
    it(`${e.nom} : les ${e.declarees.length} ancres déclarées sont dans le fichier`, () => {
      const p = peintes(e.fichier);
      const manquantes = e.declarees.filter((a) => !p.includes(a));
      expect(manquantes, "déclarées mais jamais posées").toEqual([]);
    });
  }
});

describe("①bis Et posée dans la forme que le juge du registre sait lire", () => {
  // CE CAS EST NÉ D'UN ROUGE DE MON FAIT. J'avais posé l'ancre de la ligne
  // d'alerte comme une PROPRIÉTÉ d'objet (`{..., "data-anker": "…"}`, répandue
  // ensuite par `drowProps`). Elle arrive bien dans le DOM — mais le juge de
  // la maison (`src/__tests__/schirme-nach-abbildung.test.js`, l. 60) cherche
  // la chaîne `data-anker="…"` DANS le fichier : il ne l'aurait pas trouvée,
  // et le registre aurait promis une prise que rien ne prouve. C'est le piège
  // déjà écrit pour `pflichten/anker.js`, rencontré par l'autre bout.
  for (const e of ECRANS) {
    it(`${e.nom} : chaque ancre déclarée est un attribut littéral`, () => {
      const src = readFileSync(e.fichier, "utf8");
      const invisibles = e.declarees.filter((a) => !src.includes(`data-anker="${a}"`));
      expect(invisibles, "posées autrement que par data-anker=\"…\"").toEqual([]);
    });
  }
});

describe("② Toute ancre peinte est déclarée", () => {
  for (const e of ECRANS) {
    it(`${e.nom} : aucune ancre ne vit sans être déclarée`, () => {
      const prefixes = e.gabarits.map((g) => g.praefix);
      // Les INVITÉES : une ancre posée dans mon fichier par un composant d un
      // autre module (la carte « Erfahrung » du socle, 02.10). Elle est nommée
      // dans anker.js sous son propre nom — elle ne passe pas en silence, et
      // elle n entre pas dans la liste du module, dont chaque nom doit
      // commencer par « unterkunft ».
      const nonDeclarees = peintes(e.fichier)
        .filter((a) => !e.declarees.includes(a) && !prefixes.includes(a)
          && !UNTERKUNFT_GAST_ANKER.includes(a));
      expect(nonDeclarees, "posées à l'écran et absentes de anker.js").toEqual([]);
    });
  }
});

describe("La forme des noms, parce qu'un nom mal formé se lit comme une classe", () => {
  const toutes = ECRANS.flatMap((e) => e.declarees);

  it("minuscules, chiffres, point, tiret et rien d'autre", () => {
    for (const a of toutes) expect(a, a).toMatch(/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/);
  });

  it("chacune commence par le nom du module", () => {
    for (const a of toutes) expect(a.startsWith("unterkunft"), a).toBe(true);
  });

  it("aucune n'est déclarée deux fois, ni dans deux écrans à la fois", () => {
    expect(toutes.length).toBe(new Set(toutes).size);
  });

  it("les deux écrans muets ne le sont plus, et le compte est celui du relevé", () => {
    // Le relevé AVANT du redessin (docs/AUTOPILOT/REDESIGN-311) : zéro et zéro.
    expect(UNTERKUNFT_UEBERSICHT_ANKER.length).toBeGreaterThanOrEqual(9);
    expect(UNTERKUNFT_HAEUSER_ANKER.length).toBeGreaterThanOrEqual(6);
    expect(UNTERKUNFT_SEG_ANKER.length).toBe(9);   // K1 30.10.2026 : + seg-woche, seg-adressen ; r363.6 (31.10) : + seg-bedarf ; M2.reste-non-fait 12.11 (Wortlaut 525) : + seg-postfach
    // Les cinq onglets du module, et c'est par là qu'une recette entre.
    for (const s of ["entscheidung", "uebersicht", "haeuser", "zuordnungen", "vertraege"])
      expect(UNTERKUNFT_SEG_ANKER).toContain(`unterkunft.seg-${s}`);
  });

  it("un gabarit se termine par un point, et jamais une ancre littérale", () => {
    for (const g of UNTERKUNFT_ENTSCHEIDUNG_GABARIT) expect(g.praefix).toMatch(/\.$/);
    for (const a of toutes) expect(a.endsWith("."), a).toBe(false);
  });
});

describe("Le registre des écrans promet exactement ces prises", () => {
  const registre = JSON.parse(readFileSync("src/diagnose/schirme-nach-abbildung.json", "utf8"));
  const ecranDu = (id) => (Array.isArray(registre) ? registre : registre.schirme || [])
    .find((s) => s && s.id === id);

  it("l'écran de la décision y est, avec ses 58 ancres et non les 27 d'avant", () => {
    const s = ecranDu("unterkunft-entscheidung");
    expect(s, "l'écran doit être dans le registre").toBeTruthy();
    // La liste du registre AVAIT 27 ancres pendant que l'écran en peignait 58 :
    // le registre promettait moins que ce qui existe, donc des prises
    // invisibles aux recettes.
    expect(s.anker).toEqual([...UNTERKUNFT_ENTSCHEIDUNG_ANKER]);
  });

  it("et ses gabarits sont exactement ceux déclarés, ni plus ni moins", () => {
    const s = ecranDu("unterkunft-entscheidung");
    const promis = (s.ankerGabarit || []).map((g) => g.praefix).sort();
    const declares = UNTERKUNFT_ENTSCHEIDUNG_GABARIT.map((g) => g.praefix).sort();
    // Le registre n'en promettait que DEUX sur cinq : trois familles d'ancres
    // composées (les filtres, les portes de recherche, le retour de séjour)
    // existaient à l'écran sans qu'aucune recette puisse les nommer.
    expect(promis).toEqual(declares);
    for (const g of s.ankerGabarit) expect(g.beispiel.startsWith(g.praefix), g.beispiel).toBe(true);
  });

  it("les deux écrans neufs y sont, avec leur porte", () => {
    for (const [id, liste] of [["unterkunft-uebersicht", UNTERKUNFT_UEBERSICHT_ANKER],
      ["unterkunft-haeuser", UNTERKUNFT_HAEUSER_ANKER]]) {
      const s = ecranDu(id);
      expect(s, `${id} manque au registre`).toBeTruthy();
      expect(s.anker).toEqual([...liste]);
      expect(s.tueren.length, "par où on l'ouvre").toBeGreaterThan(0);
      expect(s.rezepte.length, "une recette au moins, sinon personne ne sait quoi en faire")
        .toBeGreaterThan(0);
      // Et chaque recette NOMME les prises qu'elle joue : une recette qui
      // raconte un geste sans pouvoir le viser n'est pas jouable.
      for (const r of s.rezepte) {
        expect(r.gesten.join(" ") + r.lesen.join(" "), `${r.id} ne cite aucune ancre`)
          .toMatch(/unterkunft[.-]/);
        expect(r.lesen.join(" ").length, `${r.id} : un lesen trop court ne se joue pas`)
          .toBeGreaterThan(80);
      }
    }
  });
});

// ------------------------------------------------------------
//  ⑥ LA LISTE DES INVITÉES N'EST PAS UNE PORTE DÉROBÉE.
//
//  Elle existe pour UNE raison : un composant d'un autre module peint son
//  ancre depuis mon fichier (la carte « Erfahrung » du socle, 02.10). Sans
//  garde, elle deviendrait l'endroit où l'on range ce qu'on ne veut pas
//  déclarer — et le registre ne promettrait plus rien.
// ------------------------------------------------------------
describe("⑥ Les ancres invitées restent des invitées", () => {
  const toutesPeintes = ECRANS.flatMap((e) => peintes(e.fichier));

  it("chaque invitée est VRAIMENT peinte dans un de mes écrans", () => {
    const fantomes = UNTERKUNFT_GAST_ANKER.filter((a) => !toutesPeintes.includes(a));
    expect(fantomes, "nommée invitée mais posée nulle part").toEqual([]);
  });

  it("aucune invitée ne porte le nom de mon module", () => {
    // Sinon la liste deviendrait le moyen d'échapper à « toute ancre du
    // module est déclarée », qui est la promesse de ce registre.
    for (const a of UNTERKUNFT_GAST_ANKER)
      expect(a.startsWith("unterkunft"), a).toBe(false);
  });

  it("et elle n'est pas déclarée des deux côtés à la fois", () => {
    const declarees = ECRANS.flatMap((e) => e.declarees);
    for (const a of UNTERKUNFT_GAST_ANKER) expect(declarees).not.toContain(a);
  });
});
