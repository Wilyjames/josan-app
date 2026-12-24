// ============================================================
//  28.10.2026 · EXT-10 — LA MATRICE JUGEAIT LE REGISTRE, LE PLAN JUGE LA
//  DEMANDE.
//
//  `nichtPlanbar` pose à `maPlanbar` les fonctions INSCRITES d'un homme. Le
//  Wochenplan, lui, pose la fonction DEMANDÉE par la cellule
//  (`darfEingeplantWerden` → `maPlanbar` sur la seule `[funktion]` de la cellule). Sous
//  `auch_fehlend`, un type exigé pour 100 SI que l'homme n'a jamais déposé ne
//  le ferme donc QUE dans le plan : la matrice « Dokumente & Befähigungen »
//  le disait planbar, la cellule refusait « SIM5 … (fehlt) — nicht planbar
//  als SI ».
//
//  ON NE CALCULE RIEN DE NEUF : la même question que la porte, une fois par
//  fonction du catalogue (S24 — une seule règle, jamais recopiée). Les
//  données ne bougent pas (ordre de Proprietaire : les types d'exercice du staging
//  restent tels quels) ; l'écran dit seulement ce que le plan refusera.
//
//  Fichier NEUF : `logic.js` et `VerwaltungBereich.jsx` sont cités par ligne
//  (le 1:1) — tout ce qui est neuf vit ailleurs.
// ============================================================
import { clean } from "../../lib/format.js";
import { FUNKTIONS_KATALOG, funktionsKuerzel } from "../../lib/funktionen.js";
import { tt } from "../../i18n.js";
import { maPlanbar, funktionsSchluessel, sperrGrundText } from "./logic.js"; import { sichereGruende } from "./medizinUrteil.js";

/** Les fonctions du catalogue que la porte du plan fermerait à cet homme, et
 *  pourquoi : `{ funktionen, fehlend, andere }`. `codes` par défaut : tout le
 *  catalogue — le plan peut demander n'importe laquelle. */
export function angefragteSperren(maDokumente, dokumentTypen, now = new Date(), einstellungen = null,
  codes = FUNKTIONS_KATALOG.map((f) => f.code), maId = null) {
  const funktionen = [], fehlend = [], andere = [];
  for (const code of funktionsSchluessel(codes)) {
    const p = maPlanbar(maDokumente, dokumentTypen, [code], now, einstellungen, { maId });   // DROITS-FUITES B2 : la personne, pour le oui / non du serveur
    const gruende = sichereGruende(p.gruende); if (p.planbar || !gruende.length) continue;   // 24.12 : sans réponse, « gesperrt für: tout » serait faux
    funktionen.push(code);
    for (const g of gruende) {
      // la queue « — nicht planbar als … » est déjà dite en tête de phrase
      const t = g.fehlt ? (clean(g.typName) || tt("Dokument")) : sperrGrundText({ ...g, funktionen: [] });
      const ziel = g.fehlt ? fehlend : andere;
      if (!ziel.includes(t)) ziel.push(t);
    }
  }
  return { funktionen, fehlend, andere };
}

/** « gesperrt für: SI, SA (fehlend: SIM5) » — vide quand rien n'est fermé. */
export const angefragteSperrText = (s) => {
  if (!s || !(s.funktionen || []).length) return "";
  const warum = [];
  if ((s.fehlend || []).length) warum.push(`${tt("fehlend")}: ${s.fehlend.join(", ")}`);
  warum.push(...(s.andere || []));
  return `${tt("gesperrt für")}: ${s.funktionen.map(funktionsKuerzel).join(", ")}`
    + (warum.length ? ` (${warum.join("; ")})` : "");
};

/** La matrice, une ligne : ce que le plan fermerait à `maId` aujourd'hui. */
export const angefragteSperrZeile = (vw, maId, now, einstellungen) => angefragteSperrText(angefragteSperren(
  ((vw && vw.maDokumente) || []).filter((d) => d && d.mitarbeiterId === maId && !d.deletedAt),
  (vw && vw.dokumentTypen) || [], now, einstellungen, undefined, maId));
