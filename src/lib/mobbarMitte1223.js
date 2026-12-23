// C2-ROLLEN16 23.12.2026 · clé nav:mitte_je_profil_1223 (docs/schalter/nav-mitte-je-profil-1223.md) : au téléphone, la place du milieu de la barre du bas
//  porte le premier écran de travail du profil. Ce qui s'y trouvait passe en tête du menu. AUS : la barre et le menu d'hier. PUR (ne lit que la carte des clés).
import { schalterAn } from "./schalterKarte.js";

export const MITTE_SCHALTER = "nav:mitte_je_profil_1223";
/** Les neuf profils dont une fonction quotidienne était à trois clics (mesuré à 390, scripts/c2-rollen16/ankunft.mjs). Les autres gardent leur barre. */
export const MITTE = Object.freeze({ master: "verlauf", chefin: "entscheidungen", teamleiter: "todosall", einsatzleiter: "plan", verwaltung: "dokumente", material: "material", lohn: "lohn", qm: "qmcockpit", fuhrpark: "fzliste" });

/** Le mot court dans la barre, là où le nom de l'écran se couperait à 360. */
const WORT = Object.freeze({ plan: "Planung", dokumente: "Dokumente", lohn: "Lohn", fzliste: "Fuhrpark" });

export function mitteFuer(drole, lies = schalterAn) {
  try { return lies(MITTE_SCHALTER) === true && Object.prototype.hasOwnProperty.call(MITTE, drole) ? MITTE[drole] : ""; } catch { return ""; }
}
/** La barre d'hier avec `mitte` à la deuxième place. Un écran absent du menu (droit retiré) : la barre d'hier. */
export function mitMitte(leiste, alle, mitte, anzahl) {
  const m = mitte ? alle.find((it) => it[0] === mitte) : null; if (!m || anzahl < 2) return leiste;
  const rest = leiste.filter((it) => it[0] !== mitte);
  return [...rest.slice(0, 1), WORT[mitte] ? [m[0], WORT[mitte], ...m.slice(2)] : m, ...rest.slice(1)].slice(0, anzahl);
}
/** Ce que la place du milieu portait sur l'écran d'arrivée : `ohne`, `mit` = la barre sans et avec la clé. */
export const verdraengt = (ohne, mit) => ohne.filter((it) => !mit.some((x) => x[0] === it[0]));
