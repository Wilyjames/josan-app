// ============================================================
//  V2 · Krise · sprache.js (plan 1217, fenêtre C, lot LANGUE, 19.12.2026 ; AUDIT-FINAL-V2 l. 696 et l. 707) — PUR.
//  Les identifiants techniques ne restent pas dans une phrase de l'écran : « Bett-C » dans le titre de 16:40 devient
//  « ein Bett », « V-L erhalten. » devient « Mietwagen V-L erhalten. » (le nom court de l'option).
//  Même texte que concept:v2_krise_finition_1218 (kriseFinition.js), qui reste l'identité sur ces deux points.
//  Clé : celle de l'écran (Krise1640.jsx et KriseChronik.jsx ne sont montés que sous concept:v2_krise_voll_1218 ou
//  l'écran D-2 du Zwilling) — AUS : rien n'est monté, rien ne change. Le moteur (szenario/krise.js) n'est pas touché.
//  Sans lookbehind (iOS < 16.4).
// ============================================================
export const WORTE = Object.freeze({ "Bett-C": "ein Bett", "V-L": "der Mietwagen V-L", "E-A": "die Verstärkung E-A", "E-B": "die Verstärkung E-B" });
const ID = /(^|[^\p{L}\p{N}-])(Bett-C|V-L|E-A|E-B)(?![\p{L}\p{N}-])/gu;
export const NAME = Object.freeze({ "Bett-C": "Bett C", "V-L": "Mietwagen V-L", "E-A": "Verstärkung E-A", "E-B": "Verstärkung E-B" });

/** Un texte, ses identifiants en mots. */
export const inWorten = (t) => (t == null ? t : String(t).replace(ID, (m, vor, w) => vor + WORTE[w]));

/** 16:40 : le titre en mots (le reste de l'image tel quel ; zuTun et bereitsErhalten gardent leurs ids). */
export function titelInWorten(d) {
  if (!d || !d.bild || typeof d.bild.titel !== "string") return d;
  return { ...d, bild: { ...d.bild, titel: inWorten(d.bild.titel) } };
}

/** La chronologie : « <id> erhalten. » → « <nom de l'option> erhalten. » ; les autres étapes telles quelles. */
export function chronikInWorten(c) {
  if (!c || !Array.isArray(c.schritte)) return c;
  const schritte = c.schritte.map((s) => (s.art === "bestaetigt" && s.option && NAME[s.option] && s.text === `${s.option} erhalten.` ? { ...s, text: `${NAME[s.option]} erhalten.` } : s));
  return { ...c, schritte };
}
