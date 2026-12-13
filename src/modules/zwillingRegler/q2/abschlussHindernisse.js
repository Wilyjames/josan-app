// ============================================================
//  Z1 · Q2 6.L4 (13.12.2026, clé zwilling:q2_konzept_1213) — Abschluss : « ce qui empêche de clore, par titulaire,
//  avec la date de clôture prévue ».
//
//  Entrée : la Prüfung que l'écran a DÉJÀ calculée (`abschlussPruefung`, aucun calcul de plus, aucun montant) et la
//  table des lieux de l'écran (point → vue). Le titulaire d'un point = les profils dont la matrice des droits (live,
//  `profileMitAnsicht`) ouvre la vue où ses cas se traitent — la Geschäftsführung, l'Administrator et le QM, qui ouvrent tout,
//  ne sont nommés que si personne d'autre ne tient la vue. Aucun nom de personne : des profils.
//  La date : l'app ne tient pas de date de clôture saisie ; la seule règle est le mois calendaire
//  (`abschliessbarAb` : le 1er du mois suivant). L'écran le dit.
//  Pur : ni React, ni réseau, ni paie.
// ============================================================
import { profileMitAnsicht as matrix, DROLE_LABEL, DROLE_ORDER } from "../../../lib/roles.js";
import { abschliessbarAb, monatLaeuftNoch } from "../../abschluss/logic.js";

const OBEN = new Set(["chefin", "master", "qm"]);   // ouvrent toutes les vues (direction, système, contrôle qualité) : nommés seulement si personne d'autre ne tient la vue
/** Les points sans vue à eux se traitent sur l'écran Lohn (Prüfassistent, Klärungen). */
const OHNE_VIEW = "lohn";

/** Les titulaires d'une vue : les profils métier qui l'ouvrent, sinon la GF / l'Administrator. */
export function titulareFuer(view, profileMitAnsicht = matrix) {
  let alle = [];
  try { alle = view ? profileMitAnsicht(view) || [] : []; } catch { alle = []; }
  const metier = alle.filter((r) => !OBEN.has(r));
  return metier.length ? metier : alle;
}

const rang = (r) => { const i = DROLE_ORDER.indexOf(r); return i < 0 ? 999 : i; };

/**
 * @param {{ pruefung:object|null, monat:string, heute:string, ziel:Object<string,{view?:string, wo?:string}>,
 *           profileMitAnsicht?:Function }} p
 * @returns {null | { gruppen:[{ drole, label, offen, punkte:[{id,label,offen,wo}] }], ohneTitular:[{id,label,offen,wo}],
 *           offenGesamt:number, ab:string|null, laeuftNoch:boolean, bereit:boolean }}
 *  `null` = pas de Prüfung (l'écran n'a rien compté : rien n'est deviné).
 */
export function abschlussHindernisse({ pruefung = null, monat = "", heute = "", ziel = {}, profileMitAnsicht = matrix } = {}) {
  if (!pruefung || !Array.isArray(pruefung.punkte)) return null;
  const offen = pruefung.punkte.filter((p) => p && +p.offen > 0);
  const gruppen = new Map();
  const ohneTitular = [];
  for (const p of offen) {
    const z = ziel[p.id] || {};
    const eintrag = { id: p.id, label: p.label, offen: +p.offen, wo: z.wo || "" };
    const wer = titulareFuer(z.view || OHNE_VIEW, profileMitAnsicht);
    if (!wer.length) { ohneTitular.push(eintrag); continue; }
    for (const r of wer) {
      if (!gruppen.has(r)) gruppen.set(r, { drole: r, label: DROLE_LABEL[r] || r, offen: 0, punkte: [] });
      const g = gruppen.get(r); g.punkte.push(eintrag); g.offen += eintrag.offen;
    }
  }
  return {
    gruppen: [...gruppen.values()].sort((a, b) => rang(a.drole) - rang(b.drole) || a.label.localeCompare(b.label)),
    ohneTitular,
    offenGesamt: offen.reduce((s, p) => s + +p.offen, 0),
    ab: abschliessbarAb(monat),
    laeuftNoch: monatLaeuftNoch(monat, heute),
    bereit: !!pruefung.bereit,
  };
}
