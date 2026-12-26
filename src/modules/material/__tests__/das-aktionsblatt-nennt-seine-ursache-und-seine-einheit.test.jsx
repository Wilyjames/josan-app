// ============================================================
//  11.11.2026 · REVUE c-material §17.27 — LA FEUILLE DU COMPTOIR
//  (`MaterialAktionSheet`), DEUX DÉFAUTS MESURÉS À L'ÉCRAN.
//
//  ① UN MOTIF FAUX AU RETOUR. `startModus="rueckgabe"` ouvre le formulaire
//     SANS passer par le bouton d'entrée — c'est le chemin d'un Vorschlag
//     (`MaterialVerfolgung.jsx:1680`), et le radar écrit lui-même la Baustelle
//     d'une position ouverte « `o.baustelle || "—"` » : elle peut donc manquer.
//     Avec `baustelle` vide, le plafond du chantier vaut 0 et l'écran disait :
//       « Rückgabemenge ist höher als die ausgegebene Menge:
//         gewählt 2, möglich 0, zu viel 2. »
//     Rien n'était « plus haut que ce qui est sorti ». On n'avait RIEN choisi.
//     Un motif faux coûte plus cher que le silence que S41 / n°288 / n°394 ont
//     fermé : le magasinier part recompter un Lager qui n'a rien.
//     La cause se nomme maintenant avec le LIBELLÉ DU CHAMP, et à SA place
//     dans le formulaire — exactement comme `!baustelleGueltig` à la sortie.
//
//  ② LES DERNIERS NOMBRES NUS DU MODULE (suite de §17.23 / §17.25). La tuile
//     de tête porte « Einheit: Meter » — mais elle est MASQUÉE sur téléphone
//     (`.mat-sheet-kopf`), et c'est la ligne compacte qui reste : « 50 im
//     Lager · 50 draußen », de quoi ? Idem « Aktuell auf Baustellen : BS-Nord
//     50 », les deux plafonds « max 50 », le choix du chantier au retour
//     « BS-Nord (50) » et le toast de confirmation. Tous par la règle commune
//     `einheitZusatz` : le mot s'écrit, SAUF pour la pièce.
//
//  ③ UNE SEULE AUTORITÉ. La feuille gardait deux copies à la main de la règle
//     du catalogue (`artikel.einheit || tt("Stück")`), qui ne nettoient pas les
//     blancs : une unité écrite « ␣␣ » s'affichait vide au lieu de « Stück ».
//     Les deux lisent `artikelEinheit`.
//
//  CE BANC REND LA FEUILLE. C'est la leçon du §17.26 : mes quatre témoins qui
//  LISAIENT la source sont restés verts pendant que la feuille plantait à
//  chaque rendu. Un témoin qui lit un fichier ne tient pas un écran.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialAktionSheet from "../components/MaterialAktionSheet.jsx";

const SHEET = fs.readFileSync(path.join(process.cwd(),
  "src/modules/material/components/MaterialAktionSheet.jsx"), "utf8");

const artikel = (einheit) => ({ id: "a1", name: "Kabel", einheit, bestand: 100, kategorie: "signalmittel" });
const BEW = [{ id: "b1", artikelId: "a1", typ: "ausgabe", menge: 50, baustelle: "BS-Nord",
  wer: "Lager", empfaenger: "Bertil", datum: "2026-11-01" }];
// 26.12.2026 : das Zeichen ist gezeichnet (zeichen()) statt Emoji ; « § » steht für genau diese Ikone, der Rest bleibt wörtlich geprüft.
const glatt = (h) => h.replace(/<span class="zeichen"[^>]*>.*?<\/span>/g, "§");
const feuille = (einheit, p = {}) => glatt(renderToStaticMarkup(createElement(MaterialAktionSheet, {
  artikel: artikel(einheit), bewegungen: BEW, baustellen: ["BS-Nord"], mitarbeiter: [{ id: "p1", name: "Bertil" }],
  wer: "Lager", mat: { rueckgaben: [] }, onClose: () => {}, toast: () => {}, darfSchreiben: true, ...p })));

const PLAFOND = "Rückgabemenge ist höher als die ausgegebene Menge";
const MANQUE = "Fehlt: Von welcher Baustelle zurück?";

describe("§17.27 ① le retour sans chantier nomme SA cause, pas une autre", () => {
  const sansChantier = feuille("Meter", { startModus: "rueckgabe", vorgabe: { menge: 2 } });

  it("le bandeau dit ce qui manque — le champ lui-même", () => {
    expect(sansChantier).toContain(`<div class="warnrow" style="grid-column:1 / -1">§ <b>${MANQUE}</b></div>`);
  });

  it("et NE DIT PLUS le faux plafond (« möglich 0, zu viel 2 »)", () => {
    expect(sansChantier, "rien n'était « plus haut que ce qui est sorti » : on n'avait rien choisi")
      .not.toContain(PLAFOND);
  });

  it("la serrure et le motif, terme pour terme (S38) — le bouton porte la même phrase", () => {
    expect(sansChantier).toContain(`<button class="btn-prim" disabled="" title="${MANQUE}">✓ Zurücknehmen</button>`);
  });

  it("TÉMOIN — avec un chantier choisi, le VRAI plafond revient : rien n'a été muselé", () => {
    const html = feuille("Meter", { startModus: "rueckgabe", vorgabe: { baustelle: "BS-Nord", menge: 60 } });
    expect(html).toContain(`§ <b>${PLAFOND}: gewählt 60, möglich 50, zu viel 10.</b>`);
    expect(html).not.toContain(MANQUE);
  });

  it("la cause vit dans la chaîne, APRÈS l'état de l'unité et AVANT le plafond", () => {
    const i = SHEET.indexOf("const rueckgabeWarnung");
    const bloc = SHEET.slice(i, SHEET.indexOf("const geplant ="));
    expect(bloc.indexOf("einheitBsFehler")).toBeLessThan(bloc.indexOf("!clean(baustelle)"));
    expect(bloc.indexOf("!clean(baustelle)")).toBeLessThan(bloc.indexOf("rueckgabeSperre"));
  });

  it("on exige un CHOIX, pas une Baustelle « valide » — un chantier SORTI de la planification rentre quand même", () => {
    // `baustellen` ne contient plus « BS-Zu » (chantier terminé, retiré du plan),
    // mais 50 Meter y sont encore dehors. À la SORTIE la règle est l'inverse
    // (`!baustelleGueltig` : on n'envoie rien sur un chantier qui n'existe pas) ;
    // au RETOUR, exiger la même chose emprisonnerait le matériel sur place.
    const html = renderToStaticMarkup(createElement(MaterialAktionSheet, {
      artikel: artikel("Meter"),
      bewegungen: [{ id: "b1", artikelId: "a1", typ: "ausgabe", menge: 50, baustelle: "BS-Zu",
        wer: "Lager", empfaenger: "Bertil", datum: "2026-11-01" }],
      baustellen: ["BS-Andere"], mitarbeiter: [{ id: "p1", name: "Bertil" }], wer: "Lager",
      mat: { rueckgaben: [] }, onClose: () => {}, toast: () => {}, darfSchreiben: true,
      startModus: "rueckgabe", vorgabe: { baustelle: "BS-Zu", menge: 2 } }));
    expect(html).toContain('<button class="btn-prim" title="">✓ Zurücknehmen</button>');
    expect(html).not.toContain(MANQUE);
    expect(html).not.toContain("warnrow");
  });
});

describe("§17.27 ② la feuille rendue dit de QUOI elle parle", () => {
  const m = feuille("Meter"), s = feuille("Stück");

  it("la ligne du TÉLÉPHONE — là où la tuile « Einheit: … » est masquée", () => {
    expect(m).toContain('<b>50</b> Meter im Lager · <b class="neg">50</b> Meter draußen (auf Baustellen)');
    expect(s, "pour la pièce le mot se tait — la règle commune, §17.23")
      .toContain('<b>50</b> im Lager · <b class="neg">50</b> draußen (auf Baustellen)');
  });

  it("« Aktuell auf Baustellen » — l'unité se pose HORS de la colonne `tnum`, qui garde son alignement", () => {
    expect(m).toContain('<span class="grow">§ BS-Nord</span><b class="tnum">50</b><span class="fns"> Meter</span>');
    expect(s).toContain('<span class="grow">§ BS-Nord</span><b class="tnum">50</b></div>');
  });

  it("les deux plafonds écrits dans un champ de saisie", () => {
    expect(feuille("Meter", { startModus: "ausgabe", vorgabe: { baustelle: "BS-Nord", menge: 2 } }))
      .toContain('placeholder="max 50 Meter"');
    expect(feuille("Meter", { startModus: "rueckgabe", vorgabe: { baustelle: "BS-Nord", menge: 2 } }))
      .toContain('placeholder="max 50 Meter"');
    expect(feuille("Stück", { startModus: "ausgabe", vorgabe: { baustelle: "BS-Nord", menge: 2 } }))
      .toContain('placeholder="max 50"');
  });

  it("le choix du chantier au retour — même geste qu'au §17.23 sur « Baustelle (12) »", () => {
    expect(feuille("Meter", { startModus: "rueckgabe", vorgabe: { baustelle: "BS-Nord", menge: 2 } }))
      .toContain('title="BS-Nord (50 Meter)"');
    expect(feuille("Stück", { startModus: "rueckgabe", vorgabe: { baustelle: "BS-Nord", menge: 2 } }))
      .toContain('title="BS-Nord (50)"');
  });

  it("le toast qui confirme ce qui vient d'être écrit le dit aussi", () => {
    expect(SHEET).toContain('+ " · " + zahlAnzeige(menge) + einheitZusatz(artikel));');
  });
});

describe("§17.27 ③ une seule autorité pour l'unité du catalogue", () => {
  it("plus aucune copie à la main de la règle « sans unité écrite : Stück »", () => {
    expect(SHEET).not.toContain('artikel.einheit || tt("Stück")');
    expect(SHEET).toContain("{artikelEinheit(artikel)}");
  });

  it("et la copie se trompait : une unité faite de blancs s'affichait VIDE", () => {
    const html = feuille("   ");
    expect(html, "`artikelEinheit` nettoie, la copie non").toContain("Einheit: Stück");
  });

  it("l'import est posé en bout de la ligne d'import existante — aucune ligne neuve", () => {
    expect(SHEET).toContain('from "../logic.js"; import { artikelEinheit, einheitZusatz } from "../materialName.js";');
  });
});
