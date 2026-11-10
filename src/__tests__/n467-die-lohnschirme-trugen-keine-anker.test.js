// ============================================================
//  n°467 — LES ÉCRANS DE LA PAIE NE PORTAIENT AUCUNE ANCRE : LEURS PORTES
//  N'ÉTAIENT ATTEIGNABLES QUE PAR UNE RECETTE ÉCRITE À LA MAIN.
//
//  Trouvé le 12.10.2026 en passant les gestes du lot K8 au juge de l'écran
//  (`scripts/v10/lauf4/ecran/pruefen.mjs`), par mesure et non par opinion :
//  une seule `data-anker` dans tout `LohnBereich.jsx` (`lohn.export-gesamt`),
//  aucune dans `NachweisTab.jsx`, aucune pour le Monatsabschluss, aucune pour
//  le compte de congés de la Verwaltung, aucune pour la période de la
//  Statistik.
//
//  POURQUOI C'EST UN DÉFAUT DE L'APP, et pas de l'outil de test. Une ancre
//  n'est pas une commodité de test : c'est le NOM STABLE d'un élément de
//  l'écran. Sans elle, ce qui veut désigner « le bouton qui libère la paie »
//  n'a que la classe CSS et le libellé traduit : les deux changent à la
//  première refonte ou au premier mot corrigé, et la Seitenabdeckung les
//  nomme pourtant par un id (`lohn-freigeben`, `kanal: "anker"`) que le
//  balisage ne portait nulle part. Les 788 recettes de la campagne cherchaient
//  donc `tr.lm-row` et le texte « 💶 Lohn freigeben » : une preuve d'écran
//  tenue par une chaîne de caractères d'interface.
//
//  LE CORRECTIF. Les portes que le LAUF 4 doit atteindre portent l'id que la
//  Seitenabdeckung leur donne déjà. Rien d'autre ne change : une `data-anker`
//  est un attribut de plus, aucun comportement n'en dépend.
//
//  CE BANC lit le source des écrans, parce que ce qui est en cause est le
//  balisage rendu, et qu'il doit tenir même pour les écrans que les bancs de
//  rendu de la maison ne montent pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const RACINE = join(import.meta.dirname, "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

/** Les ancres que le LAUF 4 doit pouvoir saisir, et l'écran qui les porte. */
const ANKER = [
  ["lohn-monat-ouvrir", "src/modules/lohn/components/LohnBereich.jsx"],
  ["lohn-freigeben", "src/modules/lohn/components/LohnBereich.jsx"],
  ["lohn-freigabe-zurueck", "src/modules/lohn/components/LohnBereich.jsx"],
  ["lohn-export-datev", "src/modules/lohn/components/LohnBereich.jsx"],
  ["lohn-nachweis-azk", "src/modules/lohn/components/NachweisTab.jsx"],
  ["lohn-abschluss-schliessen", "src/modules/abschluss/components/MonatsAbschluss.jsx"],
  ["lohn-abschluss-erzwungen", "src/modules/abschluss/components/MonatsAbschluss.jsx"],
  ["verwaltung-urlaub-dossier-wahl", "src/modules/verwaltung/components/VerwaltungBereich.jsx"],
  ["verwaltung-urlaubskonto-bearbeiten", "src/modules/verwaltung/components/VerwaltungBereich.jsx"],
];

describe("n°467 · les portes de la paie portent leur ancre", () => {
  it("① chaque ancre attendue est posée, une seule fois, dans son écran", () => {
    for (const [anker, datei] of ANKER) {
      const src = lies(datei);
      const n = [...src.matchAll(new RegExp(`data-anker="${anker}"`, "g"))].length;
      expect(n, `${anker} dans ${datei}`).toBe(1);
    }
  });

  it("② l'ancre est posée sur l'élément qui agit, pas sur un décor", () => {
    // La balise ouvrante se lit autour de l'ancre : son « > » de fin ne se
    // cherche pas au plus proche, puisqu'une flèche `() =>` en porte un.
    const balise = (src, anker) => {
      const i = src.indexOf(`data-anker="${anker}"`);
      expect(i, `${anker} posée`).toBeGreaterThan(0);
      return src.slice(src.lastIndexOf("<", i), i + 220);
    };
    const lohn = lies("src/modules/lohn/components/LohnBereich.jsx");
    for (const [anker, erwartet] of [["lohn-freigeben", "onFreigeben"], ["lohn-freigabe-zurueck", "onFreigabeZurueck"], ["lohn-export-datev", "onClick={datev}"]]) {
      const b = balise(lohn, anker);
      expect(b, `${anker} porte son geste`).toContain(erwartet);
      expect(b.startsWith("<button"), `${anker} est sur un bouton`).toBe(true);
    }
    const ab = lies("src/modules/abschluss/components/MonatsAbschluss.jsx");
    expect(balise(ab, "lohn-abschluss-schliessen")).toContain("schliessen(false)");
    expect(balise(ab, "lohn-abschluss-erzwungen")).toContain("schliessen(true)");
    const nw = lies("src/modules/lohn/components/NachweisTab.jsx");
    expect(balise(nw, "lohn-nachweis-azk").startsWith("<ZahlFeld ")).toBe(true);   // audit2 restes R1 : le champ est un ZahlFeld (il pose l'ancre sur son <input> — banc audit2-restes-r1)
  });

  it("③ ces ancres sont celles que la Seitenabdeckung nomme déjà : un seul vocabulaire", () => {
    const registre = JSON.parse(lies("src/diagnose/seiten-abdeckung.json"));
    const bekannt = new Set(registre.zeilen.map((z) => z.anker).filter(Boolean));
    // Les six ids de fonction de la Seitenabdeckung ; les deux ancres de
    // l'Urlaub-Dossier sont propres à l'écran et n'ont pas de ligne de fonction.
    for (const a of ["lohn-monat-ouvrir", "lohn-freigeben", "lohn-freigabe-zurueck", "lohn-export-datev", "lohn-nachweis-azk", "lohn-abschluss-schliessen", "lohn-abschluss-erzwungen", "verwaltung-urlaubskonto-bearbeiten"]) {
      expect(bekannt.has(a), `${a} est un anker de la Seitenabdeckung`).toBe(true);
    }
  });

  it("④ aucune ancre en double dans tout le balisage de l'app", () => {
    // Une ancre nomme UN élément : deux porteurs, et ce que la recette lit
    // dépend de l'ordre du rendu. Le relevé se fait sur les écrans touchés ici.
    const dateien = [...new Set(ANKER.map(([, d]) => d))];
    const gezaehlt = new Map();
    for (const d of dateien) for (const m of lies(d).matchAll(/data-anker=\{?["`]([^"`$]+)["`]/g)) {
      gezaehlt.set(m[1], (gezaehlt.get(m[1]) || 0) + 1);
    }
    const doppelt = [...gezaehlt].filter(([, n]) => n > 1).map(([a]) => a);
    expect(doppelt).toEqual([]);
  });
});
