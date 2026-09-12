// ============================================================
//  n°438 — L'APERÇU TOMBAIT HORS DE L'ÉCRAN, DEPUIS LA CLOCHE.
//
//  FAMILLE DU n°301, par une autre propriété et un autre ancêtre.
//
//  MESURE À L'ÉCRAN (12.09.2026, staging, réception d'une documentation
//  sous Geschäftsführung, fenêtre 1280×900) :
//    · `.datei-vorschau`      → 1008×820, `top = -376` ;
//    · `.datei-vorschau-h`    → `top = -376` (le nom du fichier, la croix) ;
//    · bouton « ⬇ Herunterladen » → `top = -362`.
//  Le destinataire voyait un fond assombri et le bas d'un iframe : il ne
//  pouvait ni lire le nom, ni télécharger, ni fermer par la croix.
//
//  LA CHAÎNE DES PARENTS, LUE À L'ÉCRAN :
//    `.datei-vorschau-bg` › DIV.nc-aktionen › .nc-main › .nc-item ›
//    .nc-body › .ncenter › .nbell-panel › … › HEADER.mainbar
//  `HEADER.mainbar` porte un `backdrop-filter`. Un `backdrop-filter` crée
//  un BLOC CONTENANT pour ses descendants `position:fixed` : le voile
//  n'était plus ancré à l'écran mais à la barre, mesurée
//  `{top:0, left:236, w:1044, h:68}`. Centrer une boîte de 820 dans 68
//  donne exactement `(68 - 820) / 2 = -376`, le chiffre lu à l'écran.
//
//  POURQUOI AUCUN BANC N'AVAIT RIEN VU : `bouton.click()` atteint un
//  bouton hors écran, et cette suite n'a pas de DOM (ni jsdom, ni
//  testing-library : tout se rend en CHAÎNE, `renderToStaticMarkup`).
//  Un banc n'est pas un navigateur : la position ne se mesure qu'à
//  l'écran, et c'est la recette `rz-dok-empfang` qui l'a mesurée.
//
//  CE QUE CE BANC GARDE, LUI, SANS NAVIGATEUR — les trois pièces du
//  raisonnement, pour qu'aucune ne reparte seule :
//    ① le voile se pose sur `document.body` (le remède est dans le code) ;
//    ② les DEUX ingrédients du défaut vivent toujours dans la maison : la
//       barre est filtrée, le voile est `fixed`. Le portail n'est donc pas
//       décoratif : si quelqu'un le retire, le défaut revient le jour même ;
//    ③ hors navigateur (rendu en chaîne, pas de `document`), le composant
//       rend quand même son voile entier — le portail n'a pas cassé les
//       autres bancs de la maison, ni un éventuel rendu serveur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DateiVorschau from "../DateiVorschau.jsx";
import { css } from "../../styles.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const QUELLE = readFileSync(join(ICI, "..", "DateiVorschau.jsx"), "utf8");
const DATEI = { name: "Josan_Dokumentation.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0=" };

describe("n°438 — l'aperçu se pose sur l'écran, jamais dans le panneau qui l'ouvre", () => {
  it("① le voile se pose sur document.body, et la raison est écrite à côté", () => {
    expect(QUELLE, "le portail vise l'écran").toMatch(/createPortal\(\s*voile\s*,\s*document\.body\s*\)/);
    expect(QUELLE, "il s'importe de react-dom").toMatch(/import \{ createPortal \} from "react-dom"/);
    // Un remède sans sa raison se fait retirer au premier nettoyage.
    expect(QUELLE).toMatch(/backdrop-filter/);
    expect(QUELLE).toMatch(/BLOC[\s/]{1,14}CONTEN(EUR|ANT)/i);
    // Le repli : hors navigateur, on rend le voile tel quel (aucun crash).
    expect(QUELLE).toMatch(/typeof document !== "undefined" && document\.body \? createPortal/);
  });

  it("② les deux ingrédients du défaut vivent toujours : barre filtrée, voile fixed", () => {
    // Si l'un des deux disparaissait, ce banc le dirait — et le portail
    // pourrait alors être rediscuté. Tant qu'ils sont là, il est obligatoire.
    const barre = css.match(/\.mainbar\{[^}]*\}/g) || [];
    expect(barre.length, "la barre existe dans la feuille").toBeGreaterThan(0);
    expect(barre.some((r) => /backdrop-filter/.test(r)), "la barre est filtrée (c'est le dessin de la maison)").toBe(true);
    const voile = (css.match(/\.datei-vorschau-bg\{[^}]*\}/) || [""])[0];
    expect(voile, "le voile existe").toContain("position:fixed");
    expect(voile, "et il se centre — c'est ce centrage qui donnait -376").toMatch(/align-items:center|justify-content:center/);
  });

  it("③ hors navigateur, le voile se rend entier : nom, téléchargement, croix", () => {
    // Cette suite n'a pas de `document` : on emprunte le chemin de repli,
    // celui-là même que prend un rendu en chaîne.
    expect(typeof document, "la suite tourne sans DOM — c'est le fait, pas un vœu").toBe("undefined");
    const html = renderToStaticMarkup(createElement(DateiVorschau, { file: DATEI, name: DATEI.name, onClose: () => {} }));
    expect(html).toContain("datei-vorschau-bg");
    expect(html).toContain("datei-vorschau-h");
    expect(html).toContain("Josan_Dokumentation.pdf");
    expect(html).toContain("Herunterladen");
    expect(html, "la croix est rendue").toContain('class="m-x"');
  });

  it("④ sans fichier, rien n'est rendu du tout", () => {
    expect(renderToStaticMarkup(createElement(DateiVorschau, { file: null, onClose: () => {} }))).toBe("");
  });
});
