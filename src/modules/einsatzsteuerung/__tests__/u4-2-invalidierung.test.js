// ============================================================
//  E4 · U4.2 — INVALIDÉE QUAND UNE ADRESSE CHANGE. JAMAIS EN BLOC.
//
//  Contrat, verbatim :
//
//      « invalidated when an address changes. never rebuilt wholesale on
//        screen open. »
//
//  POURQUOI « JAMAIS EN BLOC » N'EST PAS UNE COQUETTERIE.
//  Un remplissage coûte 1 appel / 1100 ms. Pour 69 Mitarbeiter et une
//  dizaine de chantiers, la matrice se compte en centaines de cases — donc
//  en HEURES d'horloge. Reconstruire à l'ouverture d'un écran, ce serait
//  recommencer ces heures à chaque clic, et cogner Nominatim au passage.
//
//  LE PIÈGE QUE CE BANC FERME.
//  Une « modification » d'adresse n'en est pas toujours une : une espace
//  ajoutée, une majuscule, un point retiré. La normalisation les ramène à la
//  même clé — donc rien ne doit être jeté. Une invalidation qui comparerait
//  les chaînes BRUTES viderait la matrice pour une espace en trop.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  changer une adresse retire ses cases — et RIEN d'autre.
//   F2  une modification cosmétique ne jette RIEN : la clé est la même.
//   F3  la clé est PARSÉE, pas cherchée en sous-chaîne : « Hauptstr. 1 »
//       ne doit pas invalider « Hauptstr. 12 ».
//   F4  les deux sens sont atteints : `von` comme `nach`.
//   F5  jamais en bloc — le compte des survivantes est vérifié, pas supposé.
//   F6  une clé qu'on ne sait pas relire n'est PAS jetée : on ne détruit
//       pas ce qu'on ne comprend pas.
//   F7  après invalidation, la file redemande exactement les cases retirées.
//   F8  invalider deux fois de suite ne retire rien la seconde fois.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  MATRIX_ART, LAGE, matrixSchreiben, matrixLesen, matrixInvalidieren,
  adresseGeaendert, adresseAktualisieren, distanzSchluesselTeile,
  fehlendeStrecken,
} from "../logic.js";

const DOM_A = "Beispielweg 7, 64546 Rodgau";
const DOM_B = "Lindenstr. 3, 63069 Offenbach";
const BAU_1 = "Hauptstr. 1, 64546 Rodgau";
const BAU_12 = "Hauptstr. 12, 64546 Rodgau";      // piege du F3
const BAU_M = "Bahnhofstr. 9, 55116 Mainz";

const km = (m, art, von, nach, v) =>
  matrixSchreiben(m, { art, von, nach }, { km: v, lage: LAGE.BERECHNET });

/** Une matrice peuplée : 2 domiciles × 3 chantiers + les paires. */
const plein = () => {
  let m = {};
  for (const d of [DOM_A, DOM_B])
    for (const b of [BAU_1, BAU_12, BAU_M]) m = km(m, MATRIX_ART.MA_BAU, d, b, 10);
  m = km(m, MATRIX_ART.BAU_BAU, BAU_1, BAU_12, 1.2);
  m = km(m, MATRIX_ART.BAU_BAU, BAU_1, BAU_M, 40);
  m = km(m, MATRIX_ART.BAU_BAU, BAU_12, BAU_M, 41);
  return m;
};

describe("U4.2 — invalidation ciblée, jamais en bloc", () => {
  it("F1 · changer une adresse retire ses cases, et rien d'autre", () => {
    const m = plein();
    const total = Object.keys(m).length;
    const r = matrixInvalidieren(m, [DOM_A]);
    // DOM_A touchait 3 cases (une par chantier)
    expect(r.entfernt).toHaveLength(3);
    expect(r.unveraendert).toBe(total - 3);
    // celles de DOM_B sont intactes
    expect(matrixLesen(r.matrix, { art: MATRIX_ART.MA_BAU, von: DOM_B, nach: BAU_1 }).km)
      .toBe(10);
    // …et les paires de chantiers aussi
    expect(matrixLesen(r.matrix, { art: MATRIX_ART.BAU_BAU, von: BAU_1, nach: BAU_M }).km)
      .toBe(40);
  });

  it("F2 · une modification cosmétique ne jette RIEN", () => {
    // À 1100 ms la case, vider la matrice pour une espace en trop coûterait
    // des HEURES. On compare ce que la CLE voit, pas ce que l'humain a tape.
    for (const cosmetique of [
      "  Beispielweg 7, 64546 Rodgau ",
      "BEISPIELWEG 7, 64546 RODGAU",
      "Beispielweg 7,  64546  Rodgau",
    ]) {
      expect(adresseGeaendert(DOM_A, cosmetique), cosmetique).toBe(false);
      const r = adresseAktualisieren(plein(), { alt: DOM_A, neu: cosmetique });
      expect(r.geaendert).toBe(false);
      expect(r.entfernt, "rien ne doit partir").toHaveLength(0);
      expect(Object.keys(r.matrix)).toHaveLength(Object.keys(plein()).length);
    }
    // …et un VRAI changement, lui, invalide
    expect(adresseGeaendert(DOM_A, DOM_B)).toBe(true);
    expect(adresseAktualisieren(plein(), { alt: DOM_A, neu: DOM_B }).entfernt)
      .toHaveLength(3);
  });

  it("F3 · la clé est parsée, pas cherchée en sous-chaîne", () => {
    // « Hauptstr. 1 » est contenu dans « Hauptstr. 12 ». Un includes()
    // invaliderait la mauvaise case — ou l'oublierait.
    const m = plein();
    const r = matrixInvalidieren(m, [BAU_1]);
    // BAU_12 survit partout ou il n'est pas avec BAU_1
    expect(matrixLesen(r.matrix, { art: MATRIX_ART.MA_BAU, von: DOM_A, nach: BAU_12 }).km)
      .toBe(10);
    expect(matrixLesen(r.matrix, { art: MATRIX_ART.BAU_BAU, von: BAU_12, nach: BAU_M }).km)
      .toBe(41);
    // …et BAU_1 est bien parti
    expect(matrixLesen(r.matrix, { art: MATRIX_ART.MA_BAU, von: DOM_A, nach: BAU_1 }).km)
      .toBe(null);
  });

  it("F4 · les deux sens sont atteints : `von` comme `nach`", () => {
    const m = plein();
    const r = matrixInvalidieren(m, [BAU_M]);
    // BAU_M est `nach` dans les MA→BAU, et dans les paires il peut etre
    // d'un cote ou de l'autre selon le tri.
    expect(matrixLesen(r.matrix, { art: MATRIX_ART.MA_BAU, von: DOM_A, nach: BAU_M }).km)
      .toBe(null);
    expect(matrixLesen(r.matrix, { art: MATRIX_ART.BAU_BAU, von: BAU_1, nach: BAU_M }).km)
      .toBe(null);
    expect(matrixLesen(r.matrix, { art: MATRIX_ART.BAU_BAU, von: BAU_12, nach: BAU_M }).km)
      .toBe(null);
    // la paire qui ne le contient pas survit
    expect(matrixLesen(r.matrix, { art: MATRIX_ART.BAU_BAU, von: BAU_1, nach: BAU_12 }).km)
      .toBe(1.2);
  });

  it("F5 · jamais en bloc — le compte des survivantes est vérifié", () => {
    // Un ecran qui dit « matrice mise a jour » sans dire COMBIEN doit etre
    // regarde de pres : c'est la que se cache une reconstruction en bloc.
    const m = plein();
    const avant = Object.keys(m).length;
    expect(avant).toBe(9);                       // 2x3 + 3 paires
    const r = matrixInvalidieren(m, [DOM_A]);
    expect(r.entfernt.length + r.unveraendert).toBe(avant);
    expect(r.unveraendert).toBeGreaterThan(0);
    // aucune adresse donnee = rien ne bouge
    const rien = matrixInvalidieren(m, []);
    expect(rien.entfernt).toHaveLength(0);
    expect(rien.unveraendert).toBe(avant);
  });

  it("F6 · une clé qu'on ne sait pas relire n'est pas jetée", () => {
    // On ne detruit pas ce qu'on ne comprend pas — meme doctrine que
    // « sans reference, on ne juge pas » (U3.2), appliquee a une suppression.
    expect(distanzSchluesselTeile("route:49.9,8.6_50.0,8.2")).toBe(null);
    expect(distanzSchluesselTeile("dist:ma_bau:a")).toBe(null);
    expect(distanzSchluesselTeile("")).toBe(null);

    const m = { ...plein(), "route:49.9,8.6_50.0,8.2": { km: 5 }, "autre": 1 };
    const r = matrixInvalidieren(m, [DOM_A, BAU_1, BAU_12, BAU_M, DOM_B]);
    expect(r.matrix["route:49.9,8.6_50.0,8.2"], "etrangere, donc gardee").toBeTruthy();
    expect(r.matrix["autre"]).toBe(1);
  });

  it("F7 · après invalidation, la file redemande exactement ce qui est parti", () => {
    const m = plein();
    const r = matrixInvalidieren(m, [DOM_A]);
    const offen = fehlendeStrecken(r.matrix, {
      mitarbeiter: [{ start: DOM_A }, { start: DOM_B }],
      baustellen: [BAU_1, BAU_12, BAU_M],
    });
    expect(offen.map((x) => x.schluessel).sort()).toEqual([...r.entfernt].sort());
  });

  it("F8 · invalider deux fois ne retire rien la seconde fois", () => {
    const un = matrixInvalidieren(plein(), [DOM_A]);
    const deux = matrixInvalidieren(un.matrix, [DOM_A]);
    expect(deux.entfernt).toHaveLength(0);
    expect(deux.unveraendert).toBe(un.unveraendert);
  });

  it("F-BRANCHE - la porte du depot appelle bien l unite, pas un filtre maison", async () => {
    // POURQUOI CE BANC EXISTE, alors que l unite est deja prouvee au-dessus.
    //
    // Ma premiere version de l appelant filtrait les cles A LA MAIN
    // (`k.includes(schluesselTeil(alt))`) au lieu de passer par
    // `adresseAktualisieren`. Ca marchait. Et c est justement le probleme :
    // deux regles sur la meme question, dont une seule est benchee. Le jour
    // ou `matrixInvalidieren` change d avis — sur les paires bau_bau, sur la
    // normalisation — le filtre maison serait reste en arriere, et il aurait
    // laisse derriere lui des distances calculees depuis un ancien domicile.
    //
    // Un banc sur l unite ne dit rien de QUI l appelle. Celui-ci verifie le
    // contrat de la porte : meme entree, meme sortie que l unite.
    const { adresseAktualisieren } = await import("../logic.js");
    const src = await import("node:fs").then((fs) =>
      fs.readFileSync("src/modules/einsatzsteuerung/repository.js", "utf8"));

    expect(src, "le depot doit appeler l unite").toContain("adresseAktualisieren(");
    // Et il ne doit PAS refaire le choix des cles lui-meme.
    expect(src, "aucun filtre de cle maison dans le depot")
      .not.toMatch(/includes\(\s*schluesselTeil/);

    // Le contrat, sur une matrice reelle : ce que l unite retire, la porte le
    // retire — ni plus, ni moins.
    const m = plein();
    const r = adresseAktualisieren(m, { alt: DOM_A, neu: "Neue Str. 1, 55232 Alzey" });
    expect(r.geaendert).toBe(true);
    expect(r.entfernt.length).toBeGreaterThan(0);
    for (const k of r.entfernt) expect(m[k], "la case existait avant").toBeDefined();
    for (const k of r.entfernt) expect(r.matrix[k], "et elle est partie").toBeUndefined();
    // Les autres n ont pas bouge : on ne reconstruit jamais en bloc.
    const restants = Object.keys(m).filter((k) => !r.entfernt.includes(k));
    for (const k of restants) expect(r.matrix[k]).toEqual(m[k]);
  });
});
