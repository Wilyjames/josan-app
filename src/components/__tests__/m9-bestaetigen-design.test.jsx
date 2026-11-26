// ============================================================
//  M9 · Bestaetigen « aérée » (bus aq4q, planche « Bestätigungen ») — sous la clé tagesbericht:design SEULE.
//   ① clé AUS (absente, « aus », design sans le module, carte illisible) : les OCTETS d'hier — empreintes sha256 prises
//      sur le code d'avant (df25e5eebc, Bestaetigen.jsx inchangé jusqu'à a5a3607a81) par CE banc (BESTAETIGEN_AUFNEHMEN=1 BESTAETIGEN_DATEI=<fichier>) ;
//   ② clé AN : data-design="tb", la feuille dans la boîte, l'icône et le bouton sans style en ligne (data-art, data-gefahr) ;
//      geheimnis et wort gardent leurs gardes ;
//   ③ la feuille : discipline de modulPremium.js (aucun hex, rgb, dégradé, z-index, position fixe/collante, transform,
//      nom de couleur — « gold » compris), tout sous .frage-bg[data-design="tb"], padding 32, rayon 16, texte 15 px / 1.6,
//      boutons ≥ var(--tap), focus doux ;
//   ④ VorschlagPanel : « Abschalten » n'est pas un acte grave sous la clé design seule (gefahr false) ; AUS, rien ne change.
//  Mutants (rouges) : la garde de la clé retirée (design toujours) → ① ; data-gefahr retiré → ② ; un hex dans la feuille → ③.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import Bestaetigen from "../Bestaetigen.jsx";
import { BESTAETIGEN_DESIGN_CSS } from "../bestaetigenDesign.js";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
afterEach(() => karte(undefined));
const leer = () => {};
const FAELLE = {
  tagedit: { titel: "Diesen Text endgültig schwärzen?", text: "Er wird gelöscht und kann nicht wiederhergestellt werden.", okLabel: "Schwärzen", gefahr: true },
  geplant: { titel: "3 geplante Punkte als erledigt übernehmen?", okLabel: "Übernehmen", gefahr: false },
  loeschen: { titel: "Schicht löschen?", text: "Die Schicht verschwindet.", details: "Nord · 23.11.", gefahr: true },
  wort: { titel: "Alle Wochen löschen?", text: "Nicht umkehrbar.", wort: "LÖSCHEN", gefahr: true },
  eingabe: { titel: "Ablehnen?", eingabe: { label: "Grund", pflicht: true, mehrzeilig: true }, okLabel: "Ablehnen", gefahr: false },
  geheimnis: { titel: "Neues Passwort", geheimnis: { label: "Passwort", wert: "banc-wert-1" }, gefahr: true },
};
const html = (f) => renderToStaticMarkup(<Bestaetigen {...FAELLE[f]} abbrechenLabel="Abbrechen" onOk={leer} onAbbrechen={leer} />);

/** Mesurées sur le code d'avant (df25e5eebc) par ce banc, BESTAETIGEN_AUFNEHMEN=1. */
const EMPREINTEN = {
  tagedit: "3cf1856a96f2bfc2a17c3ec8e7c3c7c72320b2e675ee571a2994d780f1e8041a",
  geplant: "ec712fa2a6f1929e7024f8c528eb4780493397221f87f0f4ffde26054c8324bb",
  loeschen: "2c76aeca8471d14d93b8aed2739b11fbf7028d7db75788b4fc114c2bc448f4f5",
  wort: "2463c4e2aa6fba4fc4ead4f314f44a19a60379dd42d91050d04401476e3426f3",
  eingabe: "d7ca66885574ae9a5c868cbb5de2478d5a46c57dc33f67eebb91602d31aeda72",
  geheimnis: "1ccab73519be9a90c84c2d79eaa9ba1b15c58bc7312f26fc67ee3ae5d1e20105",
};

describe("① clé AUS : les octets d'hier", () => {
  if (process.env.BESTAETIGEN_AUFNEHMEN === "1") {
    it("AUFNAHME", () => { karte(undefined); fs.writeFileSync(process.env.BESTAETIGEN_DATEI, JSON.stringify(Object.fromEntries(Object.keys(FAELLE).map((f) => [f, sha(html(f))])))); });
    return;
  }
  const KARTEN = [["sans carte", undefined], ["design absente", { "tagesbericht:modul": "an" }], ["design « aus »", { "tagesbericht:modul": "an", "tagesbericht:design": "aus" }],
    ["design « true »", { "tagesbericht:modul": "an", "tagesbericht:design": "true" }], ["design sans le module", { "tagesbericht:design": "an" }]];
  for (const [name, k] of KARTEN) {
    it(`${name} : six boîtes, les empreintes d'hier`, () => {
      karte(k);
      for (const f of Object.keys(FAELLE)) expect(sha(html(f)), f).toBe(EMPREINTEN[f]);
    });
  }
  it("carte illisible (le lecteur jette) : AUS", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(sha(html("tagedit"))).toBe(EMPREINTEN.tagedit);
  });
});

describe("② clé AN : la boîte aérée", () => {
  const AN = { "tagesbericht:modul": "an", "tagesbericht:design": "an" };
  it("data-design, la feuille dans la boîte, aucun style en ligne sur l'icône ni le bouton", () => {
    karte(AN);
    const h = html("tagedit");
    expect(h).toMatch(/^<div class="modal-bg frage-bg" role="dialog" aria-modal="true" data-design="tb">/);
    expect(h).toContain("<style>" + BESTAETIGEN_DESIGN_CSS + "</style>");
    expect(h).toContain('<span class="antrag-ic" data-art="gefahr">⚠</span>');
    expect(h).toMatch(/<button class="btn-prim" data-gefahr=""[^>]*>Schwärzen<\/button>/);
    expect(h).not.toMatch(/antrag-ic" style=|btn-prim" style=/);
  });
  it("un acte non grave : point d'interrogation, bouton de l'accent (sans data-gefahr) ; aucun corps vide rendu visible", () => {
    karte(AN);
    const h = html("geplant");
    expect(h).toContain('<span class="antrag-ic" data-art="frage">?</span>');
    expect(h).toContain('<button class="btn-prim" aria-disabled="false">Übernehmen</button>');
    expect(h).toContain('<div class="frage-b"></div>');
    expect(BESTAETIGEN_DESIGN_CSS).toContain('.frage-bg[data-design="tb"] .frage-b:empty{display:none}');
  });
  it("geheimnis : pas de croix ni d'Abbrechen, le bouton « Notiert » sans data-gefahr ; wort : le bouton reste fermé", () => {
    karte(AN);
    const g = html("geheimnis");
    expect(g).not.toContain('class="m-x"');
    expect(g).not.toContain(">Abbrechen<");
    expect(g).toContain('<button class="btn-prim" aria-disabled="false">Notiert</button>');
    expect(html("wort")).toMatch(/<button class="btn-prim" data-gefahr="" disabled="" aria-disabled="true"/);
  });
});

describe("③ la feuille : discipline de la maison, tout sous la clé", () => {
  const B = '.frage-bg[data-design="tb"]';
  it("aucune couleur en dur, rien qui passe par-dessus les barres", () => {
    const css = BESTAETIGEN_DESIGN_CSS;
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/\b(rgba?|hsla?|hwb|lab|lch)\(/);
    expect(css).not.toMatch(/(linear|radial|conic)-gradient|z-index|!important|position:\s*(fixed|sticky)|transform/);
    postcss.parse(css).walkDecls((d) => {
      if (/^(color|background(-color)?|border(-[a-z-]+)?|outline(-color)?|box-shadow|fill|stroke|accent-color)$/.test(d.prop)) {
        expect(d.value, d.parent.selector + " " + d.prop).not.toMatch(/\b(white|black|red|green|blue|gray|grey|silver|orange|yellow|purple|navy|gold)\b/i);
      }
      if (/^(color|background(-color)?|border-color|outline-color)$/.test(d.prop)) {
        expect(d.value, d.parent.selector + " " + d.prop).toMatch(/var\(--|^transparent$/);
      }
    });
    // chaque sélecteur (virgules hors parenthèses) commence par la garde de la clé, dans un @media aussi
    postcss.parse(css).walkRules((r) => {
      for (const s of r.selector.replace(/\([^)]*\)/g, "()").split(",")) expect(s.trim().startsWith(B), r.selector).toBe(true);
    });
  });
  it("les exigences de la planche : padding 32, rayon 16, ombre douce, texte 15 px / 1.6, boutons ≥ 44 px, focus doux", () => {
    expect(BESTAETIGEN_DESIGN_CSS).toContain(`${B} .frage-box{max-width:480px;border-radius:16px;background:var(--flaeche);box-shadow:var(--sh-2);`);
    expect(BESTAETIGEN_DESIGN_CSS).toMatch(/\.frage-box\{[^}]*padding:32px/);
    expect(BESTAETIGEN_DESIGN_CSS).toContain(".frage-t{margin:0;font-size:var(--fs-lg);line-height:1.6;");   // --fs-lg = 15 px (FS_SKALA)
    expect(BESTAETIGEN_DESIGN_CSS).not.toMatch(/font-size:\d/);   // l'échelle de la maison seule (design.schrift-einheitlich)
    expect(BESTAETIGEN_DESIGN_CSS).toContain(".m-actions>button{min-height:var(--tap);");
    expect(BESTAETIGEN_DESIGN_CSS).toMatch(/:focus-visible\{outline:2px solid color-mix\(in oklab,var\(--fokus\) 60%,transparent\);outline-offset:3px;box-shadow:none\}/);
    // l'accent de la maison pour l'action principale SEULE ; rouge pour l'acte grave
    expect(BESTAETIGEN_DESIGN_CSS.match(/background:var\(--akzent\)/g)).toHaveLength(1);
    expect(BESTAETIGEN_DESIGN_CSS).toContain(".m-actions>.btn-prim[data-gefahr]{background:var(--st-gefahr);color:var(--st-voll-tx)}");
  });
});

describe("④ VorschlagPanel : « Abschalten » sous la clé design n'est pas un acte grave", () => {
  it("la seule ligne ajoutée est gardée par la clé ; AUS, la question d'hier", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/VorschlagPanel.jsx"), "utf8");
    expect(src).toContain('      okLabel: tt("Abschalten"), abbrechenLabel: tt("Abbrechen"),\n');
    expect(src).toContain("      ...(tagesberichtDesignAn() ? { gefahr: false } : {}),\n    });");
    expect(src.match(/gefahr/g)).toHaveLength(1);
  });
});
