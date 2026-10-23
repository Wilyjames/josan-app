// ============================================================
//  23.10.2026 · TRAIN 5 · A4 (#3) — LA SAP-NUMMER ET LA SHARE-ID SUR LA FICHE
//  DU MITARBEITER.
//
//  Mot de Wilfrid (22.10, 23 h 55) : « le sap nummer et le share id doivent se
//  retrouver sur la fiche d info de chaque mitarbeiter ». Le train 3 en avait
//  posé la lecture « Schicht » (0e2592a2d : les numéros du JOUR, peints sur la
//  carte de Schicht — ce banc-là reste vert et rien n'y est retiré). L'ordre
//  du train 5 pose l'autre moitié : DEUX CHAMPS D'INFORMATION DE LA FICHE,
//  sur le modèle des autres champs Stammdaten.
//
//  LE MODÈLE SUIVI, PAS RÉINVENTÉ :
//   · QUI ÉCRIT : la Disposition, à l'écran Stammdaten → Mitarbeiter, par la
//     même porte que le téléphone ou l'e-mail (`upd`, App.jsx) — donc la même
//     lecture seule pour qui n'a pas le droit, le même `mitarbeiter_geaendert`
//     au Verlauf (vorher → nachher, `details.feld`), le même refus nommé.
//   · COMMENT ÇA SE SAUVEGARDE : dans la fiche (`app:stammdaten` →
//     `mitarbeiter[]`). En régime tables, la ligne `mitarbeiter` n'a pas de
//     colonne pour eux : ils voyagent dans `weitere` (jsonb) À L'IDENTIQUE —
//     `stammdatenTeilen` / `ficheAusZeile` le font déjà pour tout champ sans
//     colonne. Aucune migration, aucun droit touché.
//   · QUI LIT : le Mitarbeiter, sur SA fiche (« MEINE DATEN »), en lecture
//     seule. Une valeur absente se dit « — », jamais inventée (F2).
//
//  Les deux libellés sont ceux du dictionnaire (« SAP-Nr. », « Share-ID »),
//  présents dans les cinq blocs : la fiche parle la langue de son lecteur.
// ============================================================
import { clean } from "./format.js";

/** Les deux champs, dans l'ordre de la fiche. `feld` est la clé de la fiche,
 *  `label` la clé du dictionnaire. */
export const MA_KENNUNGEN = Object.freeze([
  Object.freeze({ feld: "sapNr", label: "SAP-Nr.", anker: "sapnr" }),
  Object.freeze({ feld: "shareId", label: "Share-ID", anker: "shareid" }),
]);

/** Une saisie devient une valeur de fiche : bords retirés, blancs intérieurs
 *  ramenés à un seul. Rien d'autre — un numéro ne se « corrige » pas. */
export const kennungWert = (v) => clean(v);

/** Les deux lignes nommées d'une fiche, valeur vide quand la fiche ne les
 *  porte pas (l'écran dit alors « — »). */
export function maKennungen(ma) {
  return MA_KENNUNGEN.map((k) => ({ ...k, wert: kennungWert(ma && ma[k.feld]) }));
}
