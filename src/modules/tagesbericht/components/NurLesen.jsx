// ============================================================
//  TAGESBERICHT · Design TB.2 n° 12 — « Nur lesen » par onglet pour l'Administration (clé tagesbericht:design).
//
//  L'Administration (sonder.vollzugriff SANS être la GF) lit tout, mais n'écrit ni Rückmeldung ni ne ferme un point
//  « Braucht GF ». La règle n'est PAS refaite ici : elle se lit là où vit le droit réel, au serveur —
//  tagesbericht_dialog_gf(auth.uid()), rendu par tagesbericht_gf_punkte_offen sous `darf_schliessen` (la même règle
//  que `rolle: "admin"` de tagesbericht_dialog_lesen). Lecture par usePunkteOffen : le MÊME cache que « Offene Punkte »
//  (le Cockpit l'a déjà lue à l'ouverture : aucune requête de plus). Aucun droit neuf, aucune écriture.
//   · darf_schliessen === false → l'Admin : les onglets où il n'écrit rien portent « Nur lesen » ;
//   · true (la GF), absent, illisible, refusé : RIEN — le repère ne s'affiche jamais pour la GF, ni au doute.
//  Montée SEULEMENT sous la clé design ET la clé dialog (sans dialog, personne n'écrit de Rückmeldung : rien à dire).
// ============================================================
import { useEffect } from "react";
import { tt } from "../../../i18n.js";
import { usePunkteOffen } from "../hooks.js";

/** Les onglets où l'Administration n'écrit rien (Cockpit : fermer les points ; Lesen : la Rückmeldung). Le Stamm n'y
 *  est PAS : le serveur (tagesbericht_stamm_schreiben, tagesbericht_konto() = 'leitung') l'ouvre aussi à l'Admin. */
export const NUR_LESEN_REITER = Object.freeze(["cockpit", "lesen"]);

/** Remonte `true` seulement si le serveur dit que ce compte de la leitung n'est pas la GF. Ne rend rien. */
export function AdminLeseQuelle({ onStand }) {
  const { offen } = usePunkteOffen({ an: true });
  const admin = !!offen && typeof offen === "object" && offen.darf_schliessen === false;
  useEffect(() => { if (typeof onStand === "function") onStand(admin); }, [admin, onStand]);
  return null;
}

/** Le petit repère, à côté du titre de l'onglet. */
export function NurLesenMarke() {
  return <span className="tb-nur-lesen" data-anker="tagesbericht.team.nurlesen">{tt("Nur lesen")}</span>;
}
