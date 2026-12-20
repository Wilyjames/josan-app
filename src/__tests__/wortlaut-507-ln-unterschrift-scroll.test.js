// ============================================================
//  WORTLAUT 507 · 08.10.2026 — AU TÉLÉPHONE, LE DÉFILEMENT BUGUE, SURTOUT À
//  LA SIGNATURE DU LEISTUNGSNACHWEIS.
//
//  « sur lentelephone dans l app beugue ..on arrive pas a scroller
//  normalement » puis « surtout au niveau de unterschreiben le
//  leistungsnachweis ca beugue..on arrive pas a scroller » (Proprietaire, CEO,
//  08.10.2026, 12 h 55 et 12 h 58, sur son téléphone, app en ligne).
//
//  CE QUI A ÉTÉ MESURÉ (docs/AUTOPILOT/LN-507/MESSUNG.md), à 390 x 844 en
//  émulation tactile :
//   ① sur l'écran du document (là où vit « Unterschreiben »), un glissé du
//     doigt parti d'une liste de 442 (ul.dka-liste, 226 px de haut pour
//     226 de contenu) ne faisait RIEN : scrollTop 0 avant, 0 après,
//     pointercancel sans aucun événement scroll. La cause : la recette 442
//     posait overscroll-behavior:contain sur des corps DANS la page ; un
//     corps qui ne déborde pas, ou qui est au bout, gardait le doigt pour
//     lui. La moitié de l'écran était morte au toucher.
//   ② le lecteur 475 déplaçait la feuille par transform depuis des pointer
//     events sous touch-action:none ; une feuille couchée ouverte à la
//     hauteur de l'écran ne bougeait pas sous un glissé vertical.
//
//  CE QUE CE BANC TIENT (la règle, pas le pixel) :
//   · le corps du lecteur (.dle-flaeche) défile lui-même : overflow auto,
//     touch-action pan-x pan-y, hauteur bornée par un cadre de 100dvh sous
//     621 px, en-tête et pied fixes ;
//   · le verrou .dle-offen se retire au démontage, jamais posé deux fois,
//     compté entre deux lecteurs ;
//   · les corps de liste DANS la page laissent le doigt continuer sur la page
//     (overscroll-behavior:auto), au téléphone comme au bureau ; les voiles
//     fixes gardent contain ;
//   · le lecteur rendu porte les boutons plus et moins, et aucune feuille
//     déplacée par transform.
//  Un banc n'est pas un navigateur : la mesure du geste vit dans MESSUNG.md.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../styles.js";
import { TABLET_CSS } from "../styles/tablet.js";
import { QUALITAET_CSS } from "../styles/qualitaet.js";
import { CSS_RESPONSIVE_GESAMT } from "../styles/responsive-gesamt.js";
import { MOBIL_A_CSS } from "../styles/mobilA.js";   // rouges-1202 : MOBIL-A ferme la feuille (30.11)
import { resolveur, ohneKommentare } from "./_kaskade.js";
import { dleVerrouNehmen, dleVerrouZaehler } from "../components/leserVerrou.js";
import DokumentLeser from "../components/DokumentLeser.jsx";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const el = (tag, classes = [], attrs = {}) => ({ tag, classes, attrs });
const HTML = el("html");
const R = resolveur(css);
const wert = (pile, breite, prop) => {
  const m = R.rechnen([HTML, ...pile], { thema: "hell", breite });
  const g = m.get(prop);
  return g ? g.wert : null;
};
const LESER = [el("div", ["dle-voile"]), el("div", ["dle-rahmen"])];

describe("① le corps du lecteur défile lui-même, en-tête et pied fixes", () => {
  const flaeche = [...LESER, el("div", ["dle-flaeche"])];
  for (const b of [375, 412]) {
    it(`à ${b} px : overflow auto, touch-action pan-x pan-y, cadre de 100dvh`, () => {
      expect(wert(flaeche, b, "overflow-y")).toBe("auto");
      expect(wert(flaeche, b, "overflow-x")).toBe("auto");
      expect(wert(flaeche, b, "touch-action")).toBe("pan-x pan-y");
      expect(wert(flaeche, b, "-webkit-overflow-scrolling")).toBe("touch");
      expect(wert(flaeche, b, "min-height")).toBe("0");
      expect(wert(flaeche, b, "flex")).toBe("1 1 auto");
      expect(wert(LESER, b, "height")).toBe("100dvh");
      expect(wert([el("div", ["dle-voile"])], b, "position")).toBe("fixed");
    });
  }
  it("l'en-tête et le pied ne se compriment pas, la feuille est un bloc centré", () => {
    expect(wert([...LESER, el("header", ["dle-kopf"])], 375, "flex")).toBe("0 0 auto");
    expect(wert([...LESER, el("footer", ["dle-fuss"])], 375, "flex")).toBe("0 0 auto");
    const blatt = [...flaeche, el("div", ["dle-blatt"])];
    expect(wert(blatt, 375, "position")).toBe("relative");
    expect(wert(blatt, 375, "margin-left")).toBe("auto");
    expect(wert(blatt, 375, "margin-right")).toBe("auto");
    expect(wert(blatt, 375, "transform")).toBeNull();
  });
  it("la page derrière reste verrouillée tant qu'un lecteur est ouvert", () => {
    expect(css).toMatch(/\.dle-offen,\.dle-offen body\{overflow:hidden/);
  });
});

describe("② le verrou .dle-offen : posé une fois, rendu à chaque démontage", () => {
  const vorher = globalThis.document;
  const faux = () => {
    const klassen = new Set();
    return {
      documentElement: {
        classList: { add: (k) => klassen.add(k), remove: (k) => klassen.delete(k), contains: (k) => klassen.has(k) },
      },
      klassen,
    };
  };
  afterEach(() => { globalThis.document = vorher; });
  it("deux lecteurs : le verrou tombe au DERNIER démontage, et jamais deux fois", () => {
    const d = faux();
    globalThis.document = d;
    const z0 = dleVerrouZaehler();
    const a = dleVerrouNehmen();
    const b = dleVerrouNehmen();
    expect(d.klassen.has("dle-offen")).toBe(true);
    expect(dleVerrouZaehler()).toBe(z0 + 2);
    a();
    expect(d.klassen.has("dle-offen")).toBe(true);
    a();
    expect(dleVerrouZaehler()).toBe(z0 + 1);
    b();
    expect(d.klassen.has("dle-offen")).toBe(false);
    expect(dleVerrouZaehler()).toBe(z0);
  });
  it("sans document (rendu serveur), rien ne casse", () => {
    globalThis.document = undefined;
    const frei = dleVerrouNehmen();
    expect(typeof frei).toBe("function");
    frei();
  });
  it("le composant prend le verrou dans un effet et REND sa fonction de retrait", () => {
    const src = lies("src/components/DokumentLeser.jsx");
    expect(src).toMatch(/useEffect\(\(\) => dleVerrouNehmen\(\), \[\]\);/);
    expect(src).not.toMatch(/classList\.add\("dle-offen"\)/);
    expect(src).not.toMatch(/transform: `translate/);
    expect(src).not.toMatch(/setPointerCapture/);
  });
});

describe("③ les corps de liste DANS la page rendent le doigt à la page", () => {
  const MA = [el("div", ["maapp"]), el("div", ["macontent"])];
  const faelle = {
    "ul.dka-liste (écran du document)": [...MA, el("div", ["dka"]), el("section", ["dka-block"]), el("ul", ["dka-liste"])],
    "ul.dka-versionen": [...MA, el("div", ["dka"]), el("section", ["dka-block"]), el("ul", ["dka-versionen"])],
    ".lage-liste": [el("div", ["content"]), el("div", ["lage-liste"])],
    ".ef-liste": [el("div", ["content"]), el("div", ["ef-liste"])],
    ".bubbles (chat du Mitarbeiter)": [...MA, el("div", ["bubbles"])],
    ".dispo-falte-koerper (474)": [el("div", ["content"]), el("div", ["dispo-falten"]), el("details", ["dispo-falte"]), el("div", ["dispo-falte-koerper"])],
    ".dc-liste": [el("div", ["content"]), el("div", ["dc-liste"])],
  };
  for (const [nom, pile] of Object.entries(faelle)) {
    for (const b of [375, 1280]) {
      it(`${nom} à ${b} px : overflow-y auto et overscroll-behavior auto`, () => {
        expect(wert(pile, b, "overflow-y")).toBe("auto");
        expect(wert(pile, b, "overscroll-behavior")).toBe("auto");
      });
    }
  }
  it("les voiles fixes gardent contain : le lecteur, le mode client, le tiroir", () => {
    expect(wert([el("div", ["dle-voile"]), el("div", ["dle-rahmen"]), el("div", ["dle-flaeche"])], 375, "overscroll-behavior")).toBe("contain");
    expect(wert([el("div", ["kmo-voile"])], 375, "overscroll-behavior")).toBe("contain");
    expect(wert([el("div", ["side-schleier"])], 375, "overscroll-behavior")).toBe("contain");
  });
  it("la recette 442 ne porte plus contain, ni au bureau ni au téléphone", () => {
    const code = ohneKommentare(css);
    const a = code.indexOf("WORTLAUT 442 et 443");
    const z = code.indexOf("fin WORTLAUT 442", a);
    const bloc = a > 0 && z > a ? code.slice(a, z) : code.slice(code.indexOf("--voile-fin:linear-gradient"), code.indexOf("--voile-fin:linear-gradient") + 6000);
    expect(bloc).not.toMatch(/\.dka-liste[^{]*\{[^}]*overscroll-behavior:contain/);
  });
});

describe("④ le lecteur rendu : plus et moins, aucune feuille déplacée", () => {
  const SEITE = { nr: 1, bild: "data:image/png;base64,AA==", pdfBreite: 842, pdfHoehe: 595 };
  const html = renderToStaticMarkup(createElement(DokumentLeser, { seiten: [SEITE], t: (s) => s, onSchliessen: () => {} }));
  it("les deux boutons de 44 px, avec leurs ancres", () => {
    expect(html).toContain('data-anker="dokument.leser-zoom-plus"');
    expect(html).toContain('data-anker="dokument.leser-zoom-minus"');
    expect(css).toMatch(/\.dle-knopf\{[^}]*min-height:var\(--tap\)/);
  });
  it("la feuille est un bloc à l'échelle, sans transform", () => {
    expect(html).toMatch(/class="dle-blatt" style="width:[^"]*;height:[^"]*"/);
    expect(html).not.toMatch(/transform:translate/);
  });
});

describe("⑤ le bloc 507 en fin de feuille, jetons seulement", () => {
  const a = css.indexOf("WORTLAUT 507, 08.10.2026");
  const z = css.indexOf("fin WORTLAUT 507 ---- */");
  it("après le bloc 495, puis seulement des blocs WORTLAUT plus récents, puis la fin", () => {
    // Chaîne 13 : le banc exigeait que rien ne suive le bloc 507 ; la clause
    // 511 a posé son bloc (la feuille de JosanWahl) après lui, comme la maison
    // le veut (blocs de fin étiquetés, le plus récent en dernier), et le banc
    // rougissait sans que 507 ait bougé. La règle gardée, comme pour le banc
    // 474 à la chaîne 8 : après 507, rien que des blocs WORTLAUT de numéro
    // supérieur, ouverts par un commentaire, et la feuille se ferme sur un
    // bloc fermé.
    expect(a).toBeGreaterThan(css.indexOf("fin WORTLAUT 495"));
    expect(z).toBeGreaterThan(a);
    // R35 3.5 : l appendice Tablette (src/styles/tablet.js) ferme la feuille ; il est
    // garde par r35-tablet-touch-und-satzmatrix.test.js et ne compte pas comme bloc.
    // r363.6 (Auflage K1-PRÜFER-R7 6540393702 B1) : dahinter der Qualitäts-Anhang
    // (src/styles/qualitaet.js), bewacht in r35-tablet-touch-und-satzmatrix ⑥ ; kein Block.
    // 15.11.2026 (gel 41, M4 gfbh, remède (i) au 42) : P87 (845d5629fa) pose devant elle la feuille R311
    // (src/styles/responsive-gesamt.js), toute portée par html[data-r311] sous la clé AUS ui:responsive_gesamt et
    // gardée par r311-responsive-gesamt.test.js ; ses blocs ferment sur « fin (a) » à « fin (e) », pas sur « fin
    // WORTLAUT N ». Comme QUALITAET, c est une annexe, pas un bloc WORTLAUT.
    // rouges-1202 (02.12, demande M3) : MOBIL-A (src/styles/mobilA.js, 30.11) ferme la feuille après QUALITAET (« le téléphone,
    // en tout dernier ») ; annexe aussi, pas un bloc WORTLAUT. styles.js n'est pas touché.
    const ANHANG = CSS_RESPONSIVE_GESAMT + "\n" + TABLET_CSS + QUALITAET_CSS + MOBIL_A_CSS;
    expect(css.endsWith(ANHANG)).toBe(true);
    const reste = css.slice(z + "fin WORTLAUT 507 ---- */".length, css.length - ANHANG.length).trim();
    if (reste !== "") {
      expect(reste.startsWith("/*")).toBe(true);
      expect(reste).toMatch(/fin WORTLAUT \d+ ---- \*\/$/);
    }
    const nummern = [...reste.matchAll(/WORTLAUT (\d+)\b/g)].map((m) => Number(m[1]));
    for (const n of nummern) expect(n).toBeGreaterThan(507);
  });
  it("aucune couleur en dur, aucun !important, aucun accent grave, aucune interpolation", () => {
    const bloc = ohneKommentare(css.slice(css.lastIndexOf("/*", a), z));
    expect(bloc).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(bloc).not.toMatch(/rgba?\(/);
    expect(bloc).not.toContain("!important");
    expect(bloc).not.toContain("`");
    expect(bloc).not.toContain("${");
  });
});
