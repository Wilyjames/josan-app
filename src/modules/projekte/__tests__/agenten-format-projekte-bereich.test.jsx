// ============================================================
//  04.09.2026, 17 h 20 — RONDE « FORMATAGE » · TERRITOIRE PROJEKTE.
//
//  Proprietaire, capture de production sous les yeux : « PROJEKTE & NACHTRÄGE (8)
//  doit être mieux formaté. » Ce que l'écran montrait, huit fois :
//
//      📁 P-TEST8-A Netzabriss  [P-TEST8]          0 Schichten · 0.0 h
//      Kein Budget gesetzt
//
//  Trois défauts dans deux lignes :
//
//   ① « 0.0 h » — un POINT décimal, dans une maison où `euro` écrit
//      « 1750,00 € » et `prozent` « 7,1 % » depuis le n°90. Les heures
//      étaient le dernier nombre à échapper au format allemand : elles
//      sortaient du `toFixed(1)` brut de JavaScript, à cinq endroits.
//
//   ② « 0 Schichten · 0.0 h » — deux faits collés sur une ligne, tout au
//      bout de la carte, en gris. La loi de la maison dit : « un chiffre-clé
//      = SA ligne (grand), son étiquette au-dessus, sa sous-ligne EN DESSOUS
//      en `.fns` — jamais collé sur la même ligne que le grand chiffre. »
//
//   ③ RIEN n'était alignable d'une carte à la suivante : huit lignes de
//      longueurs différentes, aucune colonne. On ne pouvait comparer aucun
//      projet à son voisin — et c'est précisément à quoi sert une liste.
//      Et le seul chiffre du projet (« Kein Budget gesetzt ») était une
//      phrase grise sous le titre, pas un état.
//
//  Ce banc RÉELLEMENT REND l'écran — la carte d'un projet chiffré — et lit
//  ce qui en sort. Ce que le rendu ne peut pas dire (l'absence de pixels et
//  de couleurs en dur dans le JSX), il le lit dans le texte de la source,
//  comme le font déjà les bancs voisins de ce module.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { stunden, euro, prozent } from "../../../lib/format.js";
import { PROJEKTE_QK } from "../repository.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";

// Le chemin part du FICHIER : `process` n'existe pas dans le lint du dépôt.
const SRC = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..",
  "components", "ProjekteBereich.jsx"), "utf8");

// Un projet CHIFFRÉ, sans un seul Einsatz dans le plan : l'Ist vient de la
// correction à la main (n°109), ce qui donne des heures et des euros non nuls
// sans avoir à fabriquer douze semaines de plan pour un banc de FORMAT.
//   Soll 10 h · Ist 12,5 h → Abweichung +2,5 h
//   12,5 h × 80 €/h = 1000,00 € consommés sur 1200,00 € → 83 % (warnung)
const PROJEKT = {
  id: "p1", titel: "Netzabriss Nord", kunde: "DB Netz", pnr: "P-TEST8",
  budget: { gesamt: 1200 },
  sollStunden: { "100 SI": 10 },
  preise: { "100 SI": 80 },
  istKorrektur: { "100 SI": 12.5 },
  baustellen: [], anrs: [],
};
// Un second projet SANS budget ni Soll : c'est la carte de la capture.
const PROJEKT_LEER = { id: "p2", titel: "P-TEST8-B Neustart", pnr: "P-TEST8-B", budget: {}, baustellen: [], anrs: [] };

const rendre = () => {
  queryClient.setQueryData(PROJEKTE_QK, {
    projekte: [PROJEKT, PROJEKT_LEER], nachtraege: [], kataloge: {},
  });
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <ProjekteBereich data={{ weeks: [] }} drole="master" toast={() => {}} />
    </QueryClientProvider>,
  );
};

describe("① les heures sortent en allemand — le point décimal a disparu", () => {
  beforeEach(() => { queryClient.clear(); });

  it("l'autorité de format.js écrit « 0,0 h », jamais « 0.0 h »", () => {
    expect(stunden(0)).toBe("0,0 h");
    expect(stunden(12.5)).toBe("12,5 h");
    expect(stunden(-2.5), "une Abweichung négative garde son signe").toBe("-2,5 h");
    expect(stunden(null)).toBe("0,0 h");
  });

  it("la carte du projet montre « 12,5 h » — et plus AUCUN « 12.5 h »", () => {
    const html = rendre();
    expect(html).toContain("12,5 h");
    expect(html).toContain("0,0 h");           // le projet sans Ist
    expect(html, "c'est exactement ce que Proprietaire a photographié")
      .not.toMatch(/\d\.\d\s*h\b/);
  });

  it("l'écran n'écrit plus une heure à la main : plus un seul `toFixed`", () => {
    expect(SRC).not.toMatch(/toFixed\s*\(/);
  });

  it("le pourcentage du budget passe lui aussi par l'autorité", () => {
    expect(prozent(83.333)).toBe("83,3 %");
    expect(rendre()).toContain(prozent((1000 / 1200) * 100));
  });
});

describe("② le grand chiffre et sa sous-ligne sont DEUX éléments", () => {
  beforeEach(() => { queryClient.clear(); });

  it("le bloc de droite : un <b> pour le montant, un <span class=fns> dessous", () => {
    const html = rendre();
    const bloc = /<span class="pj-zahl tnum"[^>]*><b>([^<]+)<\/b><span class="fns">([^<]+)<\/span><\/span>/.exec(html);
    expect(bloc, "le bloc de chiffres de la carte a disparu").toBeTruthy();
    expect(bloc[1], "le grand chiffre : le montant consommé").toBe(euro(1000));
    // 04.12 (M11, PROJEKT-FORMAT-1204, M3 « PAS POSABLE », point c) : la liste devient UNE LIGNE PAR PROJET —
    // le montant consommé garde son bloc (b + fns), la sous-ligne dit « von <Budget> · <quote> » ; Soll · Ist ·
    // Abweichung restent des cases `.pj-mz` étiquetées ; « Kein Budget gesetzt » devient le jeton « Budget fehlt ».
    expect(bloc[2], "la sous-ligne : le cadre et la quote")
      .toBe(`von ${euro(1200)} · ${prozent((1000 / 1200) * 100)}`);
    expect(bloc[1] + bloc[2], "jamais collés dans le même élément")
      .not.toBe(bloc[0]);
  });

  it("chaque case de la ligne méta porte son étiquette AU-DESSUS, en `.lbl`", () => {
    const html = rendre();
    const cases = [...html.matchAll(
      /<span class="pj-mz tnum"[^>]*><span class="lbl">([^<]*)<\/span><b>([^<]*)<\/b><\/span>/g)];
    // 04.12 (M11, PROJEKT-FORMAT-1204, M3 « PAS POSABLE », point c) : la liste devient UNE LIGNE PAR PROJET —
    // le montant consommé garde son bloc (b + fns), la sous-ligne dit « von <Budget> · <quote> » ; Soll · Ist ·
    // Abweichung restent des cases `.pj-mz` étiquetées ; « Kein Budget gesetzt » devient le jeton « Budget fehlt ».
    expect(cases.length, "Soll · Ist · Abweichung").toBeGreaterThanOrEqual(3);
    // les quatre PREMIÈRES cases : celles de la première carte (les deux
    // projets portent les mêmes étiquettes — c'est tout l'intérêt d'une liste)
    const lu = Object.fromEntries(cases.slice(0, 3).map((m) => [m[1], m[2]]));
    expect(lu.Soll).toBe(stunden(10));
    expect(lu.Ist).toBe(stunden(12.5));
    expect(lu.Abweichung, "un dépassement se lit avec son signe").toBe("+2,5 h");
  });

  it("un projet SANS Soll écrit « — », jamais « 0,0 h » (qui affirmerait zéro)", () => {
    const html = rendre();
    // la carte du second projet : Budget et Soll inconnus
    expect(html).toContain('<span class="lbl">Soll</span><b>—</b>');
    expect(html, "04.12 (M11) : sans budget, le jeton « Budget fehlt » à la place de la case").toContain('<span class="kf-chip grau">Budget fehlt</span>');
  });
});

describe("③ la liste est une LISTE — mêmes classes, mêmes colonnes", () => {
  beforeEach(() => { queryClient.clear(); });

  it("les cartes vivent dans une `.kf-liste` de `.kf-item` de la maison", () => {
    const html = rendre();
    expect(html).toContain('class="kf-liste');
    expect(html).toMatch(/class="kf-item klickbar (orange|gruen|rot|grau) pj-zeile"/);   // 04.12 (M11) : + la rangée pj-zeile
    expect(html).toContain('class="kf-item-h"');
    expect(html).toContain('class="kf-item-t"');
    expect(html).toContain('class="kf-item-z"');
  });

  it("« Kein Budget gesetzt » est un ÉTAT (un jeton), plus une phrase grise", () => {
    const html = rendre();
    // 04.12 (M11, PROJEKT-FORMAT-1204, M3 « PAS POSABLE », point c) : la liste devient UNE LIGNE PAR PROJET —
    // le montant consommé garde son bloc (b + fns), la sous-ligne dit « von <Budget> · <quote> » ; Soll · Ist ·
    // Abweichung restent des cases `.pj-mz` étiquetées ; « Kein Budget gesetzt » devient le jeton « Budget fehlt ».
    expect(html).toContain('<span class="kf-chip grau">Budget fehlt</span>');
    // …et le projet chiffré porte le degré de son budget sur le liseré de la rangée (83 % → warnung → orange) et dit sa quote
    expect(html).toMatch(/class="kf-item klickbar orange pj-zeile"/);
    expect(html).toContain("83,3 %");
  });

  it("le liseré de la carte, le jeton et la jauge disent le MÊME degré", () => {
    // une seule table (`STUFE_FARBE`), pas trois `? :` recopiés
    expect(SRC).toMatch(/const STUFE_FARBE\s*=/);
    expect(SRC.match(/STUFE_FARBE\[/g).length).toBeGreaterThanOrEqual(2);
  });

  it("le texte d'introduction reste un `.hint`, les tableaux un `.tbl` scrollable", () => {
    const html = rendre();
    expect(html).toContain('class="hint"');
    expect(SRC, "04.12 (M11) : le Register est un tableau tbl-karten (une carte au téléphone)").toContain('className="table-scroll tbl-karten pj-rg-tabelle"');
    expect(SRC, "04.12 (M11) : les tableaux du module sont des tbl-karten (une carte par ligne au téléphone)").toMatch(/<table className="tbl tbl-karten">/);
    expect(SRC, "les colonnes de nombres sont à droite et tabulaires")
      .toContain('className="r tnum"');
  });

  it("les rangées de boutons sont des `.kf-lt-akt` (loi du pouce, 44 px)", () => {
    expect(SRC.match(/className="kf-lt-akt/g).length).toBeGreaterThanOrEqual(3);
    expect(SRC, "plus une rangée de boutons bricolée en flex inline")
      .not.toMatch(/display: "flex"/);
  });

  it("les champs portent les largeurs NOMMÉES de la maison, pas des pixels", () => {
    expect(SRC).toContain("inp cell w-menge");
    expect(SRC).toContain("inp cell w-betrag");
    expect(SRC).toContain("inp w-betrag");
    expect(SRC, "toute date passe par le composant de la maison")
      .toContain("<DatumFeld");
  });
});

describe("④ plus un pixel, plus une couleur en dur dans le JSX", () => {
  it("aucune couleur écrite à la main — ni hexadécimal, ni rgba()", () => {
    expect(SRC).not.toMatch(/#[0-9A-Fa-f]{3,8}\b/);
    expect(SRC).not.toMatch(/rgba?\s*\(/);
    expect(SRC).not.toMatch(/\bcolor:\s*["'{]/);
  });

  it("aucune taille de police posée à la main", () => {
    expect(SRC).not.toMatch(/fontSize/);
    expect(SRC).not.toMatch(/font-size:\s*\d/);
  });

  it("le SEUL `style` qui reste est la largeur de la jauge — un pourcentage", () => {
    const styles = SRC.match(/style=\{\{[^}]*\}\}/g) || [];
    expect(styles, styles.join(" | ")).toHaveLength(1);
    expect(styles[0]).toContain('width: breite + "%"');
    expect(styles[0], "et pas un pixel dedans").not.toMatch(/\d+\s*[,}]/);
  });
});
