// ============================================================
//  R15 · KRAFTSTOFF — « GENAU » LAISSE PASSER UNE ADRESSE SANS RUE.
//
//  CE QUI L A FAIT NAITRE. Le Wortlaut porte deux entrees sur ce point
//  precis, et le dossier R15 les nomme comme SES charnieres (A15) :
//
//     (29) LE KRAFTSTOFF SAISIT LES ADRESSES PRECISES DES BAUSTELLEN.
//     (76) ADRESSE CARBURANT : GENAU — STRASSE + ORT OBLIGATOIRES,
//          DEPART ET ARRIVEE.
//
//  `logic.js` l. 307-316 les met en code. La branche « avec virgule » ne
//  verifie qu une chose : qu il y ait au moins deux morceaux, et que le
//  PREMIER et le DERNIER contiennent une lettre.
//
//      const teile = t.split(",").map((x) => clean(x)).filter(Boolean);
//      if (teile.length >= 2 && /[A-Za-zÄÖÜäöüß]/.test(teile[0])
//        && /[A-Za-zÄÖÜäöüß]/.test(teile[teile.length - 1])) return true;
//
//  « Une lettre a gauche, une lettre a droite » n est pas « Strasse +
//  Ort ». « Mannheim, Deutschland » satisfait la condition sans porter
//  la moindre rue. La branche SANS virgule, elle, exige un code postal a
//  cinq chiffres — elle est nettement plus stricte que celle qui la
//  precede, et c est la premiere qui repond.
//
//  Ce n est pas une coquette d ecran : `schrittFehler(2, …)` (l. 326-330)
//  est la SEULE serrure de l etape ② du Stepper, et le message qu il
//  rend promet ce qu il ne verifie pas — « muss genau sein: Strasse +
//  Ort ». Une adresse de depart sans rue traverse le Stepper, part au
//  calcul de route (`km.js`), et le trajet finance est celui d une
//  ville entiere.
//
//  CE QUI EST MESURE ICI. Des adresses que le Wortlaut refuse, passees
//  dans `adresseGenau` et dans la serrure de l etape ②. Rien de tordu :
//  « Mannheim, Deutschland » est ce qu un homme tape a 6 h du matin dans
//  un fourgon.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";
import { adresseGenau, schrittFehler, ersteOffeneStufe } from "../logic.js";

const lies = (...p) => readFileSync(join(process.cwd(), ...p), "utf8");

const ZIEL_OK = "Bahnhofstr. 5, 67346 Speyer";

describe("R15 · le socle de la mesure (la clause et sa serrure)", () => {
  it("KETTE — l entree 76 est bien la clause du lieu, VERBATIM a la source", () => {
    const w = lies("docs", "ANFORDERUNGEN-WORTLAUT.md");
    expect(w, "STRASSE + ORT, depart ET arrivee")
      .toMatch(/STRASSE \+ ORT OBLIGATOIRES, D[ÉE]PART ET ARRIV[ÉE]E/i);
  });

  it("KETTE — la serrure de l etape ② est unique et vit dans le magasin logique", () => {
    const src = lies("src", "modules", "kraftstoff", "logic.js");
    expect(src, "le test avec virgule, tel qu il est ecrit")
      .toMatch(/teile\.length >= 2 && \/\[A-Za-z[^/]*\]\/\.test\(teile\[0\]\)/);
    // 03.09 (17 h 30) : chaine refondue en parties fixes traduisibles. Le
    // message ne vit plus comme un bloc allemand : il s ASSEMBLE de deux clefs
    // de `tt()` avec le meme resultat, au caractere. On mesure donc les deux
    // clefs dans la source ET la phrase rendue par le GESTE.
    expect(src, "la partie fixe de tete est une clef")
      .toMatch(/tt\("Startadresse muss genau sein"\)/);
    expect(src, "et « Strasse + Ort » en est une autre, reutilisable")
      .toMatch(/tt\("Stra[ßs]{1,2}e \+ Ort"\)/);
    expect(schrittFehler(2, { startAdresse: "Mannheim, Deutschland" }),
      "et le message qui promet Strasse + Ort, rendu au caractere")
      .toMatch(/^Startadresse muss genau sein: Stra[ßs]{1,2}e \+ Ort/);
  });
});

describe("R15 · DEFAUT — une adresse sans rue passe pour « genau »", () => {
  it("« Mannheim, Deutschland » n a pas de Strasse : elle doit etre refusee", () => {
    expect(adresseGenau("Mannheim, Deutschland")).toBe(false);
  });

  it("le Stepper bloque une adresse de depart sans rue (entree 76)", () => {
    const e = { startAdresse: "Mannheim, Deutschland", zielAdresse: ZIEL_OK };
    expect(schrittFehler(2, e), "l etape ② doit rendre son motif").toMatch(/genau/);
  });

  it("le Stepper bloque une adresse d ARRIVEE sans rue (« depart ET arrivee »)", () => {
    const e = { startAdresse: ZIEL_OK, zielAdresse: "Speyer, Deutschland" };
    expect(schrittFehler(2, e)).toMatch(/genau/);
  });

  it("un brouillon a l adresse sans rue se rouvre a l etape ②, pas au recap", () => {
    const entwurf = { schichtId: "S1", startAdresse: "Mannheim, Deutschland",
      zielAdresse: ZIEL_OK, umwege: [], fahrzeugTyp: "auto" };
    expect(ersteOffeneStufe(entwurf), "l etape encore invalide").toBe(2);
  });

  it("deux mots et une virgule ne font pas une adresse", () => {
    // La condition ne demande qu une lettre a gauche et une a droite.
    expect(adresseGenau("Hallo, Welt")).toBe(false);
    expect(adresseGenau("a, b")).toBe(false);
  });
});

describe("R15 · SAIN — ce que la clause 76 tient deja", () => {
  it("les deux formes voulues passent : avec virgule et sans virgule", () => {
    expect(adresseGenau("Bahnhofstr. 5, 67346 Speyer")).toBe(true);
    expect(adresseGenau("Bahnhofstr. 5 67346 Speyer")).toBe(true);
  });

  it("vide, PLZ seule, ville seule : refusees", () => {
    expect(adresseGenau("")).toBe(false);
    expect(adresseGenau("   ")).toBe(false);
    expect(adresseGenau("67346")).toBe(false);
    expect(adresseGenau("Speyer")).toBe(false);
  });

  it("l entree manquante est nommee AVANT le controle de precision", () => {
    expect(schrittFehler(2, { startAdresse: "", zielAdresse: ZIEL_OK }))
      .toBe("Startadresse angeben");
    expect(schrittFehler(2, { startAdresse: ZIEL_OK, zielAdresse: "" }))
      .toMatch(/Ziel-Adresse angeben/);
  });

  it("une entree nulle ne fait pas exploser la serrure", () => {
    expect(() => schrittFehler(2, null)).not.toThrow();
    expect(() => adresseGenau(null)).not.toThrow();
    expect(adresseGenau(null)).toBe(false);
  });
});
