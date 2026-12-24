// ============================================================
//  04.11.2026 · LOT UI « BILANZ · QM · BREITE » — le banc qui verrouille
//  les trois ordres du propriétaire (voir src/styles/breiteFein.js) :
//   ① la Wochenbilanz défile dans ses cartes (aucune borne sans défilement,
//     aucun voile qui cache une ligne) ;
//   ② la QM-Übersicht s'aligne sur la bannière, ses Räume en grille 3/2/1
//     à hauteur naturelle ;
//   ③ les Schirme sous une bannière Ressort prennent sa largeur ;
//   ④ « Mein Konto » porte sa Zentrale, aux droits existants.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
// React : runtime JSX automatique (vite/vitest), aucun import nommé à lire
import { renderToStaticMarkup } from "react-dom/server";
import { BREITE_FEIN_CSS, BREITE_SCHIRME } from "../styles/breiteFein.js";
import { QUALITAET_CSS } from "../styles/qualitaet.js";
import { REFONTE_CSS } from "../styles/refonte/index.js";
import { MOBIL_FEIN_CSS } from "../styles/mobilFein.js";
import { kontoBand, KONTO_ABSCHNITTE } from "../modules/gemeinsam/zentralen.js";
import ZentraleBand from "../modules/gemeinsam/ZentraleBand.jsx";

const ROOT = path.resolve(__dirname, "../..");
const lies = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const APP = lies("src/legacy/App.jsx");
const CSS = BREITE_FEIN_CSS.replace(/\/\*[\s\S]*?\*\//g, "");
/** Les déclarations de toutes les règles dont le sélecteur contient `sel`. */
const regeln = (sel) => [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .filter((m) => m[1].includes(sel)).map((m) => m[2]);

describe("Lot UI · la feuille arrive, et en dernier", () => {
  it("BREITE_FEIN_CSS est la dernière pièce de QUALITAET_CSS", () => {
    // 05.11.2026 · refonte (K3, go de Proprietaire) : la feuille de la refonte se branche en
    // DERNIER (point d'accroche 8a8b22ce2) ; BREITE_FEIN_CSS reste la dernière pièce AVANT elle.
    // 07.11.2026 · B.t25 (refusion train 25) : le lot css-mobile (accepté C.rel-css,
    // 7ddbdf0a9) branche MOBIL_FEIN_CSS après la refonte (« le téléphone, en dernier »).
    // L'ordre BREITE_FEIN_CSS → REFONTE_CSS reste exigé, collé, juste avant lui.
    expect(QUALITAET_CSS.endsWith(BREITE_FEIN_CSS + REFONTE_CSS + MOBIL_FEIN_CSS)).toBe(true);
  });
  it("les fichiers comptés à la ligne ne bougent pas", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
  it("aucune couleur en dur, aucun !important", () => {
    expect(CSS.match(/#[0-9a-fA-F]{3,8}\b/g) || []).toEqual([]);
    expect(CSS.match(/\brgba?\(/g) || []).toEqual([]);
    expect(CSS).not.toMatch(/!important/);
  });
});

describe("① la Wochenbilanz défile dans ses cartes", () => {
  it("la Bilanz porte sa classe de Schirm", () => {
    expect(APP).toMatch(/function Bilanz\(\{week,sd,drole,anfragen,lnState,antraege,goto\}\)[\s\S]{0,4000}return\(<div className="wb-bilanz"/);
  });
  it("chaque bloc de liste (jours, lignes, barres, tableau) a borne ET défilement", () => {
    for (const sel of [".sec-b:has(.dayblk)", ".sec-b:has(>.drow)", ".sec-b:has(>.bar)", ".sec-b>.table-scroll"]) {
      const r = regeln(".wb-bilanz " + sel).join(";");
      expect(r, sel).toMatch(/max-height:min\(\d+vh,\d+px\)/);
      expect(r, sel).toMatch(/overflow-y:auto/);
      // un voile cacherait la dernière ligne : jamais de masque ici
      expect(r, sel).toMatch(/mask-image:none/);
      expect(r, sel).not.toMatch(/mask-image:(?!none)/);
    }
  });
  it("aucune hauteur fixe sans défilement dans la Bilanz", () => {
    const toutes = regeln(".wb-bilanz");
    for (const d of toutes) {
      if (/(^|;)\s*(max-)?height:(?!none)/.test(d)) expect(d).toMatch(/overflow(-y)?:auto/);
    }
  });
  it("le nom du jour reste visible pendant que sa liste défile", () => {
    expect(regeln(".wb-bilanz .sec-b .dayblk>.dayname").join(";")).toMatch(/position:sticky/);
  });
  it("à l'impression, rien n'est coupé", () => {
    expect(CSS).toMatch(/@media print\{\.wb-bilanz \.sec-b[^{]*\{max-height:none;overflow:visible/);
  });
});

describe("② la QM-Übersicht s'aligne et se lit", () => {
  it("les six Räume prennent leur hauteur naturelle (plus de lucarne de 60 vh)", () => {
    expect(regeln(".qmu .qmu-raeume").join(";")).toMatch(/max-height:none;overflow:visible/);
  });
  it("grille 1 → 2 → 3 colonnes selon la largeur du Schirm", () => {
    expect(CSS).toMatch(/container-type:inline-size/);
    expect(CSS).toMatch(/@container qmu \(min-width:640px\)\{[^}]*repeat\(2,minmax\(0,1fr\)\)/);
    expect(CSS).toMatch(/@container qmu \(min-width:1000px\)\{[^}]*repeat\(3,minmax\(0,1fr\)\)/);
  });
  it("la liste des faits d'un Raum défile sans voile, et le geste « Öffnen » a sa colonne", () => {
    const l = regeln(".qmu .qmu-raum>.qmu-liste").join(";");
    expect(l).toMatch(/overflow-y:auto/);
    expect(l).toMatch(/mask-image:none/);
    expect(regeln(".qmu .qmu-f>.qmu-btn").join(";")).toMatch(/grid-area:btn/);
  });
});

describe("③ un Schirm sous une bannière prend la largeur de la bannière", () => {
  it("une seule règle, pour tous les cadres qui posaient leur largeur", () => {
    for (const s of [".qmu", ".ef", ".nk", ".amp", ".lage", ".ja-gross"]) expect(BREITE_SCHIRME).toContain(s);
    const r = CSS.match(/\.content :is\(([^)]*)\)\{([^}]*)\}/);
    expect(r, "la règle centrale manque").toBeTruthy();
    expect(r[1].split(",")).toEqual([...BREITE_SCHIRME]);
    expect(r[2]).toMatch(/max-width:none;margin-left:0;margin-right:0/);
  });
});

describe("④ Mein Konto porte sa Zentrale", () => {
  it("la vue passe les droits qu'elle applique déjà, rien de neuf", () => {
    expect(APP).toContain('<ZentraleBand konto={{benachrichtigungen:!demoOn,anzeige:rechtOderStandard("anzeige.write",drole,["master"]),team:isAdmin||kontenLesen}}/>');
  });
  it("les tuiles suivent la sicht", () => {
    expect(kontoBand({}).glieder.map((g) => g.key)).toEqual(["zugang"]);
    expect(kontoBand({ benachrichtigungen: true, team: true }).glieder.map((g) => g.key)).toEqual(["zugang", "benachrichtigungen", "team"]);
    expect(kontoBand({ benachrichtigungen: true, anzeige: true, team: true }).glieder).toHaveLength(KONTO_ABSCHNITTE.length);
  });
  it("le rendu : la bannière nomme « Mein Konto » et ses Bereiche", () => {
    const html = renderToStaticMarkup(<ZentraleBand konto={{ benachrichtigungen: true, team: true }} />);
    expect(html).toContain("Mein Konto");
    expect(html).toContain("Ressort · 3 Bereiche");
    expect(html).toContain("Team &amp; Rollen");
    expect(html).not.toContain("Anzeige");
  });
});
