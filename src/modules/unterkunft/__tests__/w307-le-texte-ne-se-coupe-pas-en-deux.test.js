// ============================================================
//  01.10.2026 — CLAUSE 307 : LE TEXTE BIEN FORMATÉ, MESURÉ À 375 px.
//
//  L'ORDRE DE LE PROPRIÉTAIRE, mot pour mot : « toutceque tu as modifier doit etre
//  mobile responsive et le texte doit etre bien formater et toutdoit suivre ».
//  Il avait vu au téléphone des mots écrits à la verticale.
//
//  CE QUE LA MESURE A TROUVÉ dans l'Unterkunft-Entscheidung, à 375 px, en
//  attribuant chaque caractère à sa boîte de ligne (une boîte étroite peut
//  n'être que celle d'un saut de ligne dur, donc on ne juge que sur le
//  CONTENU d'une ligne) :
//
//   ① « BÜ Wiesloch · 2026-10-01 → 2026-10-02 » dépassait de 5 px, donc se
//      coupait — et un TRAIT D'UNION est une occasion de coupure : la ligne
//      rendait « 2026-10- » puis « 02 » seul. Dix fois sur l'écran. Les points
//      de la forme allemande n'en sont pas une, et la forme allemande est de
//      toute façon celle que le même écran emploie deux lignes plus haut
//      (« am 30.09.2026 »).
//
//   ② « … × 2 × 78.2 km = 469.2 km » laissait « km » SEUL sur sa ligne, et son
//      point décimal jurait avec le « 0,30 €/km » de la formule voisine.
//
//  CE BANC TIENT LA COUCHE PURE. La forme des dates de l'écran vit dans le
//  composant (`tag`) et se mesure au navigateur ; `kmText` vit ici, donc son
//  banc aussi : une phrase que l'homme lit se juge comme un montant.
//
//  Aucune donnée personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { kmText, fahrtKosten } from "../entscheidung.js";

const INSECABLE = " ";

describe("Un nombre et son unité ne se séparent pas", () => {
  it("l'espace avant « km » est INSÉCABLE, et c'est tout l'objet", () => {
    expect(kmText(469.2)).toBe(`469,2${INSECABLE}km`);
    // Et jamais l'espace ordinaire, qui laisse « km » partir à la ligne.
    expect(kmText(469.2)).not.toContain(" km");
  });

  it("le nombre porte la virgule allemande, comme les euros de la maison", () => {
    expect(kmText(78.2)).toBe(`78,2${INSECABLE}km`);
    expect(kmText(0.5)).toBe(`0,5${INSECABLE}km`);
  });

  it("un nombre rond ne traîne pas de décimales mortes", () => {
    expect(kmText(400)).toBe(`400${INSECABLE}km`);
    expect(kmText(4000)).toBe(`4000${INSECABLE}km`);
    // Le zéro d'un nombre entier ne se mange pas au passage.
    expect(kmText(10)).toBe(`10${INSECABLE}km`);
    expect(kmText(100)).toBe(`100${INSECABLE}km`);
    expect(kmText(0)).toBe(`0${INSECABLE}km`);
  });

  it("deux décimales se gardent toutes les deux", () => {
    expect(kmText(70.07)).toBe(`70,07${INSECABLE}km`);
  });

  it("un nombre illisible ne rend pas « NaN km » : il ne rend RIEN", () => {
    for (const faux of [null, undefined, "", "   ", "zweihundert", {}, [], false, true, NaN, Infinity])
      expect(kmText(faux), String(faux)).toBe("");
  });

  it("et un ZÉRO mesuré reste un zéro : l'inconnu seul se taît", () => {
    // La différence est tout l'objet du cas ci-dessus : `null` n'est pas `0`.
    expect(kmText(0)).toBe(`0${INSECABLE}km`);
    expect(kmText("0")).toBe(`0${INSECABLE}km`);
  });
});

describe("La ligne d'hypothèse de la route porte la forme de la maison", () => {
  const REGELN = { fahrtRegel: "km_satz", kmSatzEuro: 0.3 };

  it("elle écrit les deux distances au format, et garde ses mots", () => {
    const r = fahrtKosten({ distanzKm: 78.2, fahrten: 3, regeln: REGELN });
    expect(r.annahmen[0]).toBe(`3 Hin- und Rückfahrten × 2 × 78,2${INSECABLE}km = 469,2${INSECABLE}km`);
    // La forme change, le FAIT ne change pas : 3 × 2 × 78,2 = 469,2.
    expect(r.kmGesamt).toBe(469.2);
  });

  it("et aucune ligne ne laisse une unité derrière elle", () => {
    for (const [d, f] of [[400, 5], [62.3, 2], [10, 1]]) {
      const r = fahrtKosten({ distanzKm: d, fahrten: f, regeln: REGELN });
      expect(r.annahmen[0]).not.toMatch(/ km/);
      expect(r.annahmen[0]).toContain(INSECABLE);
    }
  });

  it("sans distance, il n'y a pas d'hypothèse à écrire", () => {
    const r = fahrtKosten({ distanzKm: null, fahrten: 3, regeln: REGELN });
    expect(r.annahmen).toEqual([]);
    expect(r.betrag).toBeNull();
  });
});
