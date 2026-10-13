// ============================================================
//  LAUF 4 · K4 · LA PASSE DE DROITS (demande coordination, 13.10).
//
//  POURQUOI CE MODULE EXISTE. L'oracle du banc (K3) juge l'état du MONDE
//  après un geste ; il ne peut jamais savoir QUI a joué ce geste, parce que
//  l'acteur n'est écrit que dans le DREHBUCH, jamais dans le monde. Soixante
//  des lignes « non tranchées » de K3 attendent un refus dont le mot dit
//  « Keine Berechtigung : Rolle … » ou « Nur die Administration darf … » :
//  ce que ces refus prouvent, c'est que l'acteur du geste N'AVAIT PAS le
//  droit — un fait qui ne se lit que dans `FAKTEN.recht` (ce fichier) et
//  dans `src/lib/roles.js` (la matrice vraie), jamais dans le monde.
//
//  CE QUE CE MODULE REND, pour UN geste : OUI (l'acteur a le droit), NON
//  (il ne l'a pas) ou INDÉCIDABLE (le genre de droit ne se dérive pas de
//  roles.js seul — une décision propre à la porte, lue ailleurs dans sa
//  fiche). Jamais deviné : seuls deux genres de `recht.art` se dérivent
//  mécaniquement de roles.js, et chaque verdict porte la ligne qui le prouve.
//
//  Ce module est pur : il ne lit que `FAKTEN` et `roles.js`, n'écrit rien,
//  ne joue rien.
// ============================================================
import { FAKTEN, drole, sieht } from "./kontrollen.mjs";
import { darfSchreiben, SCHREIB_BEREICHE } from "../../../src/lib/roles.js";

const PREUVE_MATRIX = Object.freeze(["src/lib/roles.js:1798 (darfSchreiben)", "src/lib/roles.js:1095 (SCHREIB_BEREICHE)"]);
const PREUVE_ANSICHT = Object.freeze(["src/lib/roles.js:198 (DISPO_ALLOW)"]);

/**
 * La passe de droits d'UN geste : croise `akteur.profil` (le Drehbuch) avec
 * `FAKTEN[tor].recht` (ce fichier) et `roles.js` (la matrice vraie).
 * Rend { verdict: "OUI" | "NON" | "INDECIDABLE", motif, preuve: [...lignes] }.
 * @param {{ tor: string, akteur: { profil: string } }} g  un geste (ou un objet qui en a la forme)
 */
export function passeDeDroits(g, { fakten = FAKTEN } = {}) {
  const profil = g && g.akteur && g.akteur.profil;
  if (!profil) return { verdict: "INDECIDABLE", motif: "le geste ne nomme aucun acteur (akteur.profil absent)", preuve: [] };
  const tor = g && g.tor;
  const f = tor && fakten[tor];
  if (!f) return { verdict: "INDECIDABLE", motif: `porte absente de FAKTEN : ${tor || "(tor null)"}`, preuve: [] };
  const r = f.recht;
  if (!r || !r.art) return { verdict: "INDECIDABLE", motif: `${tor} : aucun recht.art posé dans FAKTEN`, preuve: [] };

  if (r.art === "matrix") {
    if (!r.bereich) return { verdict: "INDECIDABLE", motif: `${tor} : recht.art="matrix" sans recht.bereich`, preuve: [] };
    // la matrice de bureau (SCHREIB_BEREICHE) ne décide JAMAIS pour le Mitarbeiter :
    // « le Mitarbeiter répond toujours pour lui-même » (roles.js:1101) — son
    // accès à SES PROPRES objets est une autre logique (la propriété du
    // record), que roles.js seul ne dérive pas. darfSchreiben("bereich",
    // "mitarbeiter") rendrait toujours faux, à tort pour ses propres objets.
    const d = drole(profil);
    if (d === "mitarbeiter") return { verdict: "INDECIDABLE", motif: `${tor} : le Mitarbeiter répond pour lui-même (roles.js:1101) — la matrice de bureau ne le décide pas`, preuve: PREUVE_MATRIX };
    const standard = SCHREIB_BEREICHE[r.bereich];
    if (!standard) return { verdict: "INDECIDABLE", motif: `${tor} : bereich "${r.bereich}" absent de SCHREIB_BEREICHE`, preuve: PREUVE_MATRIX };
    const a = darfSchreiben(r.bereich, d);
    return {
      verdict: a ? "OUI" : "NON",
      motif: `darfSchreiben("${r.bereich}", "${d}") = ${a} (${profil} → ${d})`,
      preuve: PREUVE_MATRIX,
    };
  }

  if (r.art === "ansicht") {
    if (!r.ansicht) return { verdict: "INDECIDABLE", motif: `${tor} : recht.art="ansicht" sans recht.ansicht`, preuve: [] };
    // même garde que « matrix » : DISPO_ALLOW ne porte aucune entrée
    // « mitarbeiter » (son app a ses propres onglets, hors de ce registre).
    if (drole(profil) === "mitarbeiter") return { verdict: "INDECIDABLE", motif: `${tor} : DISPO_ALLOW ne décide pas pour le Mitarbeiter (app distincte)`, preuve: PREUVE_ANSICHT };
    const a = sieht(profil, r.ansicht);
    return {
      verdict: a ? "OUI" : "NON",
      motif: `sieht("${profil}", "${r.ansicht}") = ${a}`,
      preuve: PREUVE_ANSICHT,
    };
  }

  // eigen, feststellung, kaskade, ohne, system, tatsache : une décision propre
  // à la porte (lue dans sa propre fiche, pas dans roles.js) — jamais devinée.
  return { verdict: "INDECIDABLE", motif: `${tor} : recht.art="${r.art}" ne se dérive pas de roles.js seul`, preuve: [] };
}

/** La passe de droits de tous les gestes d'un Drehbuch lu (liesDrehbuch). Rend un tableau parallèle. */
export function passeDeDroitsFenster(gesten, opts) {
  return gesten.map((g) => ({ id: g.id, ...passeDeDroits(g, opts) }));
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  const { liesDrehbuch } = await import("./geste-schema.mjs");
  const { gesten } = liesDrehbuch();
  const r = passeDeDroitsFenster(gesten);
  const compte = { OUI: 0, NON: 0, INDECIDABLE: 0 };
  for (const x of r) compte[x.verdict]++;
  console.log(`la passe de droits · ${r.length} geste(s) : OUI ${compte.OUI}, NON ${compte.NON}, INDÉCIDABLE ${compte.INDECIDABLE}`);
}
