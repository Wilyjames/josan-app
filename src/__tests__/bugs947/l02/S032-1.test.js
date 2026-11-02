// ============================================================
//  BUGS-947 · L02 · S032-1 — route tardivement par la coordination.
//  LE PLAFOND DU PINCAGE OUBLIAIT LE ZOOM `HOEHE`.
//
//  LE FAIT. `leserGrenzen` posait :
//
//      const min = leserSkala(LESER_ZOOM.SEITE, …);
//      const breite = leserSkala(LESER_ZOOM.BREITE, …);
//      return { min, max: Math.max(LESER_MAX_SKALA, breite) };
//
//  Trois echelles d'ouverture existent — `SEITE`, `BREITE` et `HOEHE` — et la
//  ligne n'en accordait son egard qu'a deux. Or `HOEHE` n'est pas un zoom
//  exotique : c'est celui que `AUTO` CHOISIT pour une feuille COUCHEE sur un
//  appareil DEBOUT (`leserModus`), le cas du Leistungsnachweis tenu au
//  telephone, qui est la raison d'etre du lecteur (Wortlaut 475).
//
//  Quand `h / H` depasse `LESER_MAX_SKALA`, le lecteur s'ouvre donc AU-DESSUS
//  de `max`. `DokumentLeser` ne borne pas l'ouverture — il lit
//  `leserSkala(modus, …)` tant que le mode n'est pas `FREI` — mais des que le
//  doigt se pose, le mode passe a `FREI` et `leserBegrenzen` rabat la feuille
//  sur `max`. On pince pour AGRANDIR, et la feuille RETRECIT d'un coup.
//
//  CE QUE CE BANC NE FAIT PAS : monter une digue. `LESER_MAX_SKALA` vaut
//  toujours 6, et le ① le mesure. Rien ne permet de pincer plus loin qu'avant
//  sur une feuille ordinaire (③). Le plafond redevient seulement coherent avec
//  les echelles que le lecteur emploie lui-meme pour ouvrir — l'egard que la
//  ligne d'origine accordait DEJA a `BREITE`.
//
//  LE NUMERO DE LIGNE DU RAPPORT NE TOMBAIT PAS DESSUS : il cite L64-68, ou
//  vit `leserKlemmen`. La fonction a ete trouvee PAR SON NOM et par le texte
//  decrit (L52-56 sur cette base). Le rapport de lot le signale.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  LESER_ZOOM, LESER_MAX_SKALA, leserSkala, leserModus,
  leserGrenzen, leserBegrenzen, leserQuer,
} from "../../../components/leserGeometrie.js";

/** Le terrain mesure : une feuille COUCHEE et petite, un telephone DEBOUT.
 *  200 x 100 points a 375 x 812 px donne `h / H` = 8,12 — au-dessus du
 *  plafond de 6, ce qu'il faut pour que le defaut se voie. */
const TEL = { w: 375, h: 812 };
const KLEIN = { B: 200, H: 100 };
/** Et une vraie page : un Leistungsnachweis A4 couche. Rien ne doit bouger. */
const A4_QUER = { B: 842, H: 595 };

const ouverture = (f, p) => leserSkala(LESER_ZOOM.AUTO, f, p.B, p.H);
const grenzen = (f, p) => leserGrenzen(f, p.B, p.H);

// ------------------------------------------------------------
//  ① LE TERRAIN, ET LA DIGUE QUI N'A PAS BOUGE.
// ------------------------------------------------------------
describe("① le terrain se prouve avant de mesurer", () => {
  it("`LESER_MAX_SKALA` vaut toujours 6 — aucune digue n'est montee", () => {
    expect(LESER_MAX_SKALA).toBe(6);
  });

  it("`AUTO` choisit bien `HOEHE` pour une feuille couchee sur un appareil debout", () => {
    expect(leserQuer(KLEIN.B, KLEIN.H), "la feuille est couchee").toBe(true);
    expect(TEL.h > TEL.w, "l'appareil est debout").toBe(true);
    expect(leserModus(LESER_ZOOM.AUTO, TEL, KLEIN.B, KLEIN.H)).toBe(LESER_ZOOM.HOEHE);
  });

  it("et cette ouverture-la depasse le plafond : sans quoi ce banc ne mesurerait rien", () => {
    expect(ouverture(TEL, KLEIN)).toBeCloseTo(8.12, 5);
    expect(ouverture(TEL, KLEIN), "il faut un rapport fenetre/page extreme")
      .toBeGreaterThan(LESER_MAX_SKALA);
  });
});

// ------------------------------------------------------------
//  ② LE DEFAUT, ET SON TEMOIN.
// ------------------------------------------------------------
describe("② ⭐ le premier pincage ne rabat plus la feuille", () => {
  it("TEMOIN — l'ancien plafond oubliait `HOEHE`, et le saut est mesure", () => {
    // L'ANCIENNE ligne, mot pour mot.
    const ancien = Math.max(LESER_MAX_SKALA, leserSkala(LESER_ZOOM.BREITE, TEL, KLEIN.B, KLEIN.H));
    expect(ancien, "le plafond d'avant").toBe(6);
    const o = ouverture(TEL, KLEIN);
    expect(o, "l'ouverture le depassait").toBeGreaterThan(ancien);
    const rabattue = leserBegrenzen(o, { min: 0, max: ancien });
    expect(o - rabattue, "on pince pour agrandir, et la feuille retrecit de 2,12")
      .toBeCloseTo(2.12, 5);
  });

  it("⭐ le plafond corrige accueille l'ouverture, et le pincage ne saute plus", () => {
    const o = ouverture(TEL, KLEIN);
    const g = grenzen(TEL, KLEIN);
    expect(g.max).toBeGreaterThanOrEqual(o);
    expect(leserBegrenzen(o, g), "la feuille reste exactement ou elle etait").toBe(o);
  });

  it("⭐ l'ouverture tient pour TOUTE feuille couchee, a toute taille d'ecran", () => {
    // Le motif, pas le cas : aucune combinaison ne doit ouvrir au-dessus du
    // plafond, sinon le premier doigt pose rabat la feuille.
    const fautes = [];
    for (const w of [320, 375, 414, 768, 1280]) {
      for (const h of [568, 812, 1024, 1366, 3600]) {
        for (const B of [100, 200, 595, 842, 1684]) {
          for (const H of [50, 100, 595, 842]) {
            const f = { w, h }, p = { B, H };
            const o = ouverture(f, p), g = grenzen(f, p);
            if (o > 0 && o > g.max + 1e-9) fautes.push(`${w}x${h} / ${B}x${H} : ${o} > ${g.max}`);
          }
        }
      }
    }
    expect(fautes, "une ouverture au-dessus du plafond = un saut au premier doigt").toEqual([]);
  });

  it("les deux autres zooms d'ouverture tiennent aussi — personne n'est oublie", () => {
    for (const z of [LESER_ZOOM.SEITE, LESER_ZOOM.BREITE, LESER_ZOOM.HOEHE]) {
      const s = leserSkala(z, TEL, KLEIN.B, KLEIN.H);
      const g = grenzen(TEL, KLEIN);
      expect(leserBegrenzen(s, g), `${z} se fait rabattre`).toBeCloseTo(s, 10);
    }
  });
});

// ------------------------------------------------------------
//  ③ CE QUI NE DEVAIT PAS BOUGER — et c'est l'essentiel.
// ------------------------------------------------------------
describe("③ sur une vraie page, rien ne change : le plafond reste 6", () => {
  it("un Leistungsnachweis A4 couche au telephone garde le plafond de la maison", () => {
    expect(grenzen(TEL, A4_QUER).max, "aucune digue montee sur le cas reel").toBe(6);
  });

  it("une page DEBOUT garde le plafond, quelle que soit la fenetre", () => {
    for (const f of [{ w: 375, h: 812 }, { w: 1280, h: 900 }, { w: 768, h: 1024 }])
      expect(leserGrenzen(f, 595, 842).max, JSON.stringify(f)).toBe(6);
  });

  it("le plancher n'a pas bouge : c'est toujours la feuille ENTIERE", () => {
    expect(grenzen(TEL, KLEIN).min).toBe(leserSkala(LESER_ZOOM.SEITE, TEL, KLEIN.B, KLEIN.H));
    expect(grenzen(TEL, A4_QUER).min).toBe(leserSkala(LESER_ZOOM.SEITE, TEL, A4_QUER.B, A4_QUER.H));
  });

  it("le plancher ne depasse jamais le plafond", () => {
    for (const w of [320, 375, 1280]) for (const h of [568, 812, 3600])
      for (const B of [100, 595, 842]) for (const H of [50, 595, 842]) {
        const g = leserGrenzen({ w, h }, B, H);
        expect(g.min, `${w}x${h} / ${B}x${H}`).toBeLessThanOrEqual(g.max);
      }
  });

  it("on ne pince toujours PAS plus loin que le plafond sur une feuille ordinaire", () => {
    const g = grenzen(TEL, A4_QUER);
    expect(leserBegrenzen(999, g), "la digue tient").toBe(6);
    expect(leserBegrenzen(6.5, g)).toBe(6);
  });

  it("une fenetre ou une page abimee rend des bornes nulles, sans lever", () => {
    for (const f of [null, undefined, { w: 0, h: 0 }, { w: -5, h: 10 }])
      for (const p of [{ B: 0, H: 0 }, { B: 842, H: 0 }, { B: NaN, H: NaN }]) {
        const g = leserGrenzen(f, p.B, p.H);
        expect(g.min, "aucune mesure : plancher a 0").toBe(0);
        expect(g.max, "et le plafond de la maison").toBe(LESER_MAX_SKALA);
      }
  });
});
