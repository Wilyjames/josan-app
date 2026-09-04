// ============================================================
//  BANC DE FORMAT — « WELCHES FAHRZEUG » ET SON « SCHLIESSEN » (04.09.2026)
//
//  CE QU'IL MESURE, ET POURQUOI IL EXISTE. Wilfrid, 04.09.2026, 17 h 20 :
//  « WELCHES FAHRZEUG … Schließen doit être mieux formaté. »
//
//  CE QUI ÉTAIT MESURÉ AVANT LE GESTE, dans ce seul panneau
//  (src/modules/fuhrpark/components/FuhrparkBereich.jsx, `FahrzeugVorschlag`) :
//   · « Schließen » était un `.linkbtn` nu, poussé au bout de l'en-tête par un
//     `<span className="grow">` — pendant que la section juste au-dessus
//     (FUHRPARK — FAHRZEUGE) pose son action en `.btn-ghost.sm` ;
//   · SIX tailles en px vivaient en style de ligne : `marginBottom:10`,
//     `marginTop:8` (deux fois), `marginTop:10`, `maxWidth:90`, `maxWidth:110`,
//     `gap:8` — alors que la maison nomme ses largeurs en `ch` depuis R8 ;
//   · les raisons d'un véhicule sortaient en UNE phrase `gruende.join(" · ")` :
//     la ligne d'un seul tenant que la loi L1 interdit ;
//   · leurs nombres portaient le POINT décimal de JavaScript (« 7.5 l/100 »,
//     « ~9.75 l für 130 km ») au milieu d'un écran allemand à la virgule ;
//   · places et consommation, deux faits chiffrés, n'avaient AUCUNE ligne à
//     eux : ils ne vivaient que noyés dans cette phrase.
//
//  CE QUE CE BANC TIENT — rendu réel (react-dom/server) pour l'état fermé et
//  pour une ligne de proposition, puis lecture de la SOURCE du seul territoire
//  concerné (l'état ouvert dépend d'un clic, et la suite n'a ni jsdom ni
//  testing-library : le panneau ouvert se prouve donc au texte du composant,
//  comme le font ses bancs voisins n331 / n408).
//  Aucun octet de logique n'est touché : `fahrzeugEmpfehlung` continue de
//  filtrer, classer et compter les points — ce banc ne juge que la mise en page.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { FahrzeugVorschlag, FahrzeugVorschlagZeile } from "../components/FuhrparkBereich.jsx";

const QUELLE = new URL("../components/FuhrparkBereich.jsx", import.meta.url);
const SRC = readFileSync(QUELLE, "utf8");

/** Le fichier porte SIX menus : on ne juge que le territoire de la ronde —
 *  du helper de virgule jusqu'à la carte de Zuordnung qui suit. */
const TERRITOIRE = (() => {
  const a = SRC.indexOf("const kommaZahl");
  const b = SRC.indexOf("function ZuordnungKarte");
  expect(a).toBeGreaterThan(0);
  expect(b).toBeGreaterThan(a);
  return SRC.slice(a, b);
})();

/** Une proposition telle que `fahrzeugEmpfehlung` la rend (effizienz.js l.215) :
 *  la consommation est un NOMBRE, les raisons sont des phrases déjà chiffrées
 *  au point décimal. */
const VORSCHLAG = {
  fahrzeugId: "fz-1", kennzeichen: "GG-JS 700", sitze: 5, verbrauch: 7.5, punkte: 37,
  gruende: ["Größe passt (4/5)", "7.5 l/100", "~9.75 l für 130 km"],
  text: "GG-JS 700: …",
};

const zeile = (rang) =>
  renderToStaticMarkup(<FahrzeugVorschlagZeile v={VORSCHLAG} rang={rang} />);

// ============================================================
//  ① L'EN-TÊTE : ICÔNE, TITRE, ACTION À DROITE — JAMAIS UN LIEN PERDU
// ============================================================
describe("① l'outil garde son en-tête de section, ouvert comme fermé", () => {
  it("fermé, il rend une vraie section .sec avec .sec-n, .sec-t et son action en .sec-act", () => {
    const h = renderToStaticMarkup(
      <FahrzeugVorschlag fahrzeuge={[{ id: "fz-1", kennzeichen: "GG-JS 700", typ: "auto" }]} />);
    expect(h).toContain('class="sec');
    expect(h).toContain('class="sec-h"');
    expect(h).toContain('class="sec-n"');
    expect(h).toContain('class="sec-t"');
    expect(h).toContain('class="sec-act"');
    // l'action est un bouton de la maison, pas un lien nu
    expect(h).toContain('class="btn-ghost sm"');
    expect(h).not.toContain("linkbtn");
  });

  it("sans aucun véhicule, l'outil se tait (aucune barre vide à l'écran)", () => {
    expect(renderToStaticMarkup(<FahrzeugVorschlag fahrzeuge={[]} />)).toBe("");
  });

  it("« Schließen » est un .btn-ghost.sm posé dans le .sec-act de l'EN-TÊTE, jamais en bas du corps", () => {
    const enTete = TERRITOIRE.slice(TERRITOIRE.indexOf('<span className="sec-act no-print">'));
    const bouton = enTete.slice(0, enTete.indexOf("</span>"));
    expect(bouton).toContain('className="btn-ghost sm"');
    expect(bouton).toContain('tt("Schließen")');
    // et le Schließen ne se trouve NULLE PART ailleurs dans le territoire
    expect(TERRITOIRE.match(/tt\("Schließen"\)/g)).toHaveLength(1);
    // l'en-tête ouvert porte le jeton du véhicule choisi
    expect(TERRITOIRE).toContain('className="kf-chip gruen">★ {best.kennzeichen}');
  });
});

// ============================================================
//  ② UNE PROPOSITION = UNE LIGNE : JETON DE RANG, PLAQUE, VALEUR À DROITE
// ============================================================
describe("② la ligne d'une proposition porte chip / texte / valeur", () => {
  it("le rang est un jeton de largeur fixe, la plaque replie, les points sont en tabulaire", () => {
    const h = zeile(1);
    expect(h).toContain('class="wchip gold"');            // ★ 1 — la maison, pas une couleur en dur
    expect(h).toContain('class="kf-item-t"');             // .kf-item-t : overflow-wrap:anywhere
    expect(h).toContain('class="kf-chip grau mono"');     // .mono = font-variant-numeric:tabular-nums
    expect(h).toContain("37");
    expect(h).toContain("Punkte");
    expect(h).toContain('class="kf-chip gruen"');         // « Empfehlung » sur le premier
  });

  it("les rangs suivants portent le jeton bleu, pas l'or, et pas la mention Empfehlung", () => {
    const h = zeile(3);
    expect(h).toContain('class="wchip blue"');
    expect(h).not.toContain("wchip gold");
    expect(h).not.toContain("Empfehlung");
    expect(h).toContain(">3<");
    expect(h).toContain('class="kf-item grau"');
  });
});

// ============================================================
//  ③ LES FAITS CHIFFRÉS ONT LEUR LIGNE — ÉTIQUETTE .fns / VALEUR
// ============================================================
describe("③ places et consommation ne sont plus noyées dans une phrase", () => {
  it("chacune est une .drow : étiquette .w150.fns d'un côté, valeur .grow.mono de l'autre", () => {
    const h = zeile(1);
    expect(h).toContain('<div class="drow"><span class="w150 fns">Plätze</span><span class="grow mono">5</span></div>');
    expect(h).toContain('<div class="drow"><span class="w150 fns">Verbrauch</span><span class="grow mono">7,5 l/100 km</span></div>');
    // l'étiquette et la valeur sont DEUX éléments distincts — jamais collées
    expect(h).not.toContain("Plätze 5");
    expect(h).not.toContain("Verbrauch 7");
  });

  it("un chiffre inconnu se dit par un tiret, jamais par un zéro inventé", () => {
    const h = renderToStaticMarkup(
      <FahrzeugVorschlagZeile v={{ ...VORSCHLAG, sitze: 0, verbrauch: 0 }} rang={2} />);
    expect(h).toContain('<span class="grow mono">—</span>');
    expect(h).not.toContain("0 l/100 km");
  });
});

// ============================================================
//  ④ LA VIRGULE ALLEMANDE — ET LA FIN DE LA PHRASE D'UN SEUL TENANT
// ============================================================
describe("④ les raisons replient, une par jeton, et leurs nombres portent la virgule", () => {
  it("« 7.5 l/100 » et « ~9.75 l für 130 km » sortent en 7,5 et 9,75", () => {
    const h = zeile(1);
    expect(h).toContain("7,5 l/100");
    expect(h).toContain("~9,75 l für 130 km");
    expect(h).not.toContain("7.5");
    expect(h).not.toContain("9.75");
  });

  it("chaque raison est un élément à elle — la ligne de 200 caractères n'existe plus", () => {
    const h = zeile(1);
    expect(h).toContain('class="kf-item-z"');
    // trois raisons = trois .fns, jamais un seul join(" · ")
    expect(h.match(/<span class="fns">/g)).toHaveLength(3);
    expect(h).not.toContain("Größe passt (4/5) · ");
    expect(TERRITOIRE).not.toContain('gruende.join(" · ")');
  });

  it("la conversion est un formatage d'AFFICHAGE : elle ne touche pas un séparateur de milliers ni une date", () => {
    const h = renderToStaticMarkup(<FahrzeugVorschlagZeile rang={2}
      v={{ ...VORSCHLAG, gruende: ["Stand 04.09.2026", "1.250 km im Monat"] }} />);
    expect(h).toContain("Stand 04.09.2026");   // une date reste une date
    expect(h).toContain("1.250 km im Monat");  // le séparateur de milliers allemand EST le point
    expect(h).not.toContain("04,09");
    expect(h).not.toContain("1,250");
  });
});

// ============================================================
//  ⑤ NI PIXEL, NI COULEUR EN DUR, NI TAILLE DE POLICE DANS LE JSX
// ============================================================
describe("⑤ le territoire ne peint plus rien à la main", () => {
  it("aucun style de ligne ne subsiste dans le panneau WELCHES FAHRZEUG", () => {
    expect(TERRITOIRE).not.toMatch(/style=\{\{/);
  });

  it("aucune taille en px, aucune fontSize, aucune couleur hexadécimale", () => {
    // (les commentaires du territoire citent les px d'AVANT — on ne juge que le code)
    const code = TERRITOIRE.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code).not.toMatch(/\d+px/);
    expect(code).not.toMatch(/fontSize|font-size|fontWeight/);
    expect(code).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });

  it("les champs de saisie prennent une largeur NOMMÉE de la maison (R8, en ch)", () => {
    expect(TERRITOIRE).toContain('className="inp sm w-menge"');
    expect(TERRITOIRE).not.toMatch(/maxWidth/);
  });

  it("tout texte visible passe par tt() — aucune chaîne allemande nue dans le JSX", () => {
    for (const cle of ["WELCHES FAHRZEUG", "Schließen", "Öffnen", "Personen",
      "Strecke (km)", "Punkte", "Plätze", "Verbrauch", "Empfehlung"]) {
      expect(TERRITOIRE).toContain(`tt("${cle}")`);
    }
  });
});

// ============================================================
//  ⑥ LES CLÉS EMPLOYÉES EXISTENT DÉJÀ DANS LES SIX LANGUES
// ============================================================
describe("⑥ la ronde n'a inventé aucune clé : les six langues répondent déjà", () => {
  const I18N = readFileSync(new URL("../../../i18n.auto.js", import.meta.url), "utf8");
  for (const cle of ["WELCHES FAHRZEUG", "Öffnen", "Empfehlung", "Punkte",
    "Plätze", "Verbrauch", "Personen", "Strecke (km)", "Schließen"]) {
    it(`« ${cle} » est traduite cinq fois (fr, en, tr, pl, ro)`, () => {
      const n = (I18N.match(new RegExp(`^    "${cle.replace(/[()]/g, "\\$&")}":`, "gm")) || []).length;
      expect(n).toBe(5);
    });
  }
});
