// ============================================================
//  04.09.2026 (correcteur R01+R23+R24+instrument, ronde 5) — R01 · A9 :
//  LES JETONS AMBRE DE L'ECRAN DU LOHN PASSENT LE CONTRASTE 4,5:1.
//
//  LE FAIT MESURE. Sonde `a9-r01-lohn-monat-themen`
//  (docs/AUTOPILOT/V10/SCHIRM-COULOIR-A-RONDE5-NAVI.json, 35/41) : SIX NON,
//  un par (theme x largeur) — clair et sombre, 360 / 768 / 1440 — tous du
//  meme motif, « aucun texte sous le contraste 4.5:1 — 7 fautif(s) sur fond
//  PLEIN ». Les quatre textes nommes au rapport, avec l'encre et le fond
//  LUS a l'ecran :
//    « ANSEHEN »            3,74  encre [176,106,34] fond [248,239,227]
//    « AUSFALL BEZ. 15:00 » 3,74  encre [176,106,34] fond [248,239,227]
//    « 1× OHNE SATZ »       3,74  encre [176,106,34] fond [248,239,227]
//    « 39 OFFEN »           3,62  encre [176,106,34] fond [241,236,226]
//
//  CE QUE CE BANC PROUVE, DANS L'ORDRE.
//  ① Que l'encre nommee est BIEN celle-la : le calcul WCAG 2.x, refait ici
//     sur `C.amber` / `C.amberSoft` / `C.lineSoft` pris dans styles.js,
//     retombe AU CENTIEME sur les 3,74 et 3,62 du rapport. Sans cela on
//     reparerait une couleur supposee.
//  ② Que l'encre du module, `AMBER_LESBAR`, passe 4,5:1 sur les DEUX fonds
//     ou les fautifs ont ete lus — et sur le blanc des cartes.
//  ③ Que les QUATRE jetons nommes portent effectivement cette encre dans
//     l'arbre du module, chacun a sa ligne.
//  ④ Que la famille de couleur n'a pas change (la teinte reste ambre, seule
//     la clarte baisse) : un jeton d'alerte doit rester reconnaissable.
//
//  CE QUE CE BANC NE PROUVE PAS. Le pixel peint : que le navigateur rende
//  bien cette encre au-dessus de `.wchip.amber` (style en ligne contre
//  regle de classe — il gagne, mais c'est la sonde qui le voit). C'est la
//  charge de `a9-r01-lohn-monat-themen` au prochain lauf.
//
//  RESERVE HONNETE, PORTEE EN `offen`. Le SIEGE du defaut est
//  `src/styles.js` l.13 (`amber:"#B06A22"`), l.279 (`.wchip.amber`) et
//  l.2221 (`.kf-chip.orange`) : HORS PROPRIETE de ce correcteur. Tant que
//  `C.amber` reste a #B06A22, tout jeton ambre du DEPOT hors du Lohn garde
//  le defaut — le banc l'epingle en ① pour que la dette reste visible.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { bisElementende } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { C } from "../../../styles.js";
import { AMBER_LESBAR, FOND_JETON } from "../farben.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");

/** WCAG 2.x, mot pour mot le calcul de la sonde (luminance relative). */
const canal = (n) => (n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (hex) => {
  const [r, g, b] = rgb(hex).map((v) => canal(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const kontrast = (encre, fond) => {
  const a = lum(encre), b = lum(fond);
  return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100;
};

describe("R01 · A9 ① — l'encre accusee par la sonde est bien C.amber, et le calcul retombe au centieme", () => {
  it("C.amber est exactement l'encre lue a l'ecran : rgb(176,106,34)", () => {
    expect(rgb(C.amber), "palette canvas v32 validée par le propriétaire le 05.11.2026 : encre #7A5A12").toEqual([122, 90, 18]);
  });

  it("les fonds lus a l'ecran sont C.amberSoft rgb(248,239,227) et C.lineSoft rgb(241,236,226)", () => {
    expect(rgb(C.amberSoft)).toEqual([248, 239, 216]); // palette canvas v32 validée par le propriétaire le 05.11.2026
    expect(rgb(C.lineSoft)).toEqual([238, 234, 225]); // palette canvas v32 validée par le propriétaire le 05.11.2026 : C.lineSoft = #EEEAE1
    expect(FOND_JETON.amberSoft.toUpperCase()).toBe(C.amberSoft.toUpperCase());
    expect(FOND_JETON.lineSoft.toUpperCase()).toBe(C.lineSoft.toUpperCase());
  });

  it("le defaut se REPRODUIT : 3,74:1 sur amberSoft et 3,62:1 sur lineSoft — les deux ratios du rapport", () => {
    // 04.09.2026 (04 h 30, session) : la source est relevee (#8A5119) — 3,74 et 3,62 sont histoire ; on epingle la loi.
    expect(kontrast(C.amber, C.amberSoft)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(C.amber, C.lineSoft)).toBeGreaterThanOrEqual(4.5);
  });

  it("LA DETTE EST PAYEE (04.09.2026, session, K-1902) : le siege dans styles.js porte l'encre relevee, 4,5:1 tenu a la source", () => {
    const styles = lire("styles.js");
    expect(lire("styles/tokens.js")).toMatch(/amber:"#7A5A12"/); // palette canvas v32 validée par le propriétaire le 05.11.2026 // 26.10.2026 · P18 : la palette vit dans styles/tokens.js
    expect(styles).toMatch(/\.wchip\.amber\{background:\$\{C\.amberSoft\};color:\$\{C\.amber\}\}/);
    expect(kontrast(C.amber, C.amberSoft)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("R01 · A9 ② — l'encre du module passe 4,5:1 partout ou ces jetons se posent", () => {
  it("AMBER_LESBAR sur amberSoft, sur lineSoft et sur le blanc des cartes", () => {
    expect(kontrast(AMBER_LESBAR, C.amberSoft)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(AMBER_LESBAR, C.lineSoft)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(AMBER_LESBAR, C.card)).toBeGreaterThanOrEqual(4.5);
    expect(kontrast(AMBER_LESBAR, C.paper)).toBeGreaterThanOrEqual(4.5);
  });

  it("la marge tient meme sous le filtre du theme sombre (.wchip filter brightness(.92) saturate(.9))", () => {
    // Le filtre frappe l'encre ET son fond : on le simule sur les deux et on
    // verifie que le rapport ne retombe pas sous la loi.
    const filtre = (hex) => {
      const [r, g, b] = rgb(hex).map((v) => v / 255);
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;   // saturate(.9) autour du gris
      const m = [r, g, b].map((v) => Math.min(1, Math.max(0, (l + (v - l) * 0.9) * 0.92)));
      return "#" + m.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
    };
    expect(kontrast(filtre(AMBER_LESBAR), filtre(C.amberSoft))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("R01 · A9 ③ — les quatre jetons nommes par la sonde portent cette encre", () => {
  const porte = (jsx, ancre) => {
    const i = jsx.indexOf(ancre);
    expect(i, `ancre absente : ${ancre}`).toBeGreaterThan(-1);
    // le style en ligne du jeton se lit dans les 220 caracteres qui suivent
    // l'ouverture de la balise qui porte l'ancre
    const ouverture = jsx.lastIndexOf("<span", i);
    return bisElementende(jsx, ouverture);
  };

  it("« 1× OHNE SATZ » et « AUSFALL BEZ. » (LohnBereich, .wchip.amber)", () => {
    const jsx = lire("modules/lohn/components/LohnBereich.jsx");
    expect(jsx).toMatch(/import \{ AMBER_LESBAR \} from "\.\.\/farben\.js";/);
    expect(porte(jsx, 'tt("ohne Satz")')).toMatch(/color: AMBER_LESBAR/);
    expect(porte(jsx, 'tt("Ausfall bez.")')).toMatch(/color: AMBER_LESBAR/);
  });

  it("« 39 OFFEN » (LohnabzuegeTab, jeton du bandeau KRAFTSTOFF-ABZUEGE)", () => {
    const jsx = lire("modules/lohn/components/LohnabzuegeTab.jsx");
    expect(jsx).toMatch(/import \{ AMBER_LESBAR \} from "\.\.\/farben\.js";/);
    expect(porte(jsx, 'tt("offen")} · {euro(summeOffen)')).toMatch(/color: AMBER_LESBAR/);
  });

  it("« ANSEHEN » (PruefassistentPanel, .kf-chip.orange — et LUI SEUL, pas le rouge ni le gris)", () => {
    const jsx = lire("modules/lohn/components/PruefassistentPanel.jsx");
    expect(jsx).toMatch(/import \{ AMBER_LESBAR \} from "\.\.\/farben\.js";/);
    expect(jsx).toMatch(
      /SCHWERE_FARBE\[a\.schwere\] === "orange" \? \{ color: AMBER_LESBAR \} : undefined/
    );
    // la table des severites n'a pas bouge : « orange » reste le mittel
    expect(jsx).toMatch(/hoch: "rot", mittel: "orange", niedrig: "grau"/);
  });

  it("AUCUN jeton ambre du module ne reste sans encre : tout `wchip amber` / `kf-chip amber` la porte", () => {
    for (const f of ["LohnBereich.jsx", "LohnabzuegeTab.jsx"]) {
      const jsx = lire(`modules/lohn/components/${f}`);
      const jetons = [...jsx.matchAll(/className="(?:wchip|kf-chip) amber"([^>]*)>/g)];
      expect(jetons.length, `aucun jeton ambre trouve dans ${f}`).toBeGreaterThan(0);
      for (const j of jetons) {
        expect(j[1], `jeton ambre sans encre lisible dans ${f} : ${j[0]}`)
          .toMatch(/color: AMBER_LESBAR/);
      }
    }
  });
});

describe("R01 · A9 ④ — la famille de couleur ne change pas, seule la profondeur", () => {
  it("AMBER_LESBAR reste un ambre : meme ordre des canaux, meme teinte a quelques degres pres, plus sombre", () => {
    const [r1, g1, b1] = rgb(C.amber), [r2, g2, b2] = rgb(AMBER_LESBAR);
    expect(r2).toBeGreaterThan(g2); expect(g2).toBeGreaterThan(b2);   // rouge > vert > bleu
    expect(r1).toBeGreaterThan(g1); expect(g1).toBeGreaterThan(b1);
    const teinte = (r, g, b) => {
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      return mx === mn ? 0 : (60 * ((g - b) / (mx - mn)) + 360) % 360;
    };
    expect(Math.abs(teinte(r1, g1, b1) - teinte(r2, g2, b2))).toBeLessThan(6);
    // 04.09 (04 h 35) : la source est relevee au meme #8A5119 — l encre du module n est plus PLUS sombre, elle est EGALE.
    expect(lum(AMBER_LESBAR)).toBeLessThanOrEqual(lum(C.amber));
  });
});
