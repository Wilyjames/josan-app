// ============================================================
//  14.11.2026 · TRAIN 42 — « FIN DE BAUSTELLE = CLÔTURE DU PROJET »
//  (décision du propriétaire, QCM n°2 du 14.11 07:29Z).
//
//  CE QUI MANQUAIT. Depuis la décision du 11.11 (bus …sisj, point ii) la fin
//  d'une Baustelle vient de DEUX sources : le dernier jour planifié, et
//  l'archive de la Baustelle dans les Stammdaten (`baustellenArchiv`). La
//  CLÔTURE DU PROJET n'était lue nulle part : `mieteEnde.js` n'importait rien
//  de `modules/projekte`. Un projet clôturé dont la Baustelle n'a pas été
//  archivée à la main ne donnait jamais « Baustelle beendet » — le
//  Mietmaterial resté dehors et la Kaution restée « offen » ne remontaient pas.
//
//  LA TROISIÈME DATE. Le projet porte sa clôture (`archiviert`,
//  `archiviertAm`, `archiviertVon` ; ProjekteBereich, « Archivieren »,
//  réversible, rien n'est supprimé) et la liste des noms de ses Baustellen
//  (`projekt.baustellen`). `projektAbschlussTag` rend le jour de Berlin de
//  cette clôture pour un nom de Baustelle, avec la MÊME norme de nom que
//  `baustelleArchivTag` (espaces resserrées, casse ignorée).
//
//  LA RÈGLE NE CHANGE PAS : le plan l'emporte tant qu'il porte un jour ≥
//  aujourd'hui ; sinon la PLUS ANCIENNE des dates connues — désormais trois.
//  Une clôture reprise (« Aus dem Archiv holen ») retire sa date, comme
//  « Zurückholen » pour la Baustelle.
//
//  INTERRUPTEUR AUS : `material:miete_ende_projekt_abschluss`. AUS, la
//  troisième date n'est pas lue : l'app d'aujourd'hui, au jour près.
//  AUCUNE MIGRATION : rien n'est stocké, c'est une lecture.
// ============================================================
import { berlinTag } from "../../lib/dates.js";
import { schalterAn } from "../../data/backendFlag.js";

export const MIETE_ENDE_PROJEKT_SCHALTER = "material:miete_ende_projekt_abschluss";

/** L'interrupteur, AUS par défaut et sourd à toute panne de lecture. */
export function mieteEndeProjektAbschlussAn() {
  try { return schalterAn(MIETE_ENDE_PROJEKT_SCHALTER); } catch { return false; }
}

const sauber = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const normName = (s) => sauber(s).toLowerCase();

/** Le jour de Berlin où le projet qui porte cette Baustelle a été clôturé, ou
 *  "". Plusieurs projets peuvent porter le même nom de Baustelle : on retient
 *  la clôture la PLUS ANCIENNE, comme partout ailleurs dans ce juge. Un projet
 *  repris de l'archive (`archiviert` faux) ne compte pas. */
export function projektAbschlussTag(projekte, name) {
  const n = normName(name);
  if (!n) return "";
  let fin = "";
  for (const p of Array.isArray(projekte) ? projekte : []) {
    if (!p || !p.archiviert) continue;
    const namen = (Array.isArray(p.baustellen) ? p.baustellen : []).map(normName);
    if (!namen.includes(n)) continue;
    const d = p.archiviertAm ? new Date(p.archiviertAm) : null;
    const t = d && !isNaN(d) ? berlinTag(d) : "";
    if (t && (!fin || t < fin)) fin = t;
  }
  return fin;
}

/** Le lecteur que `mieteEndeLeser` appelle : la clôture du projet si
 *  l'interrupteur est EIN et que les projets lui ont été donnés, sinon "". */
export function projektEndeLeser(projekte) {
  if (!Array.isArray(projekte) || !projekte.length || !mieteEndeProjektAbschlussAn()) return () => "";
  return (name) => projektAbschlussTag(projekte, name);
}
