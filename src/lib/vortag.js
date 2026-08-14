// ============================================================
//  Bloc 6 (mission 48) — « Team vom Vortag » doit UNIQUEMENT être un
//  Vorschlag : il propose, il n'impose jamais.
//
//  Règle exacte (extraite telle quelle d'App.jsx pour être testable —
//  comportement inchangé) : on reprend fonctions + noms du dernier jour
//  actif AVANT d, et on ne remplit QUE les cellules encore vides.
//  Une valeur saisie par l'utilisateur — Mitarbeiter, fonction, horaire,
//  abgerechnet, gemeldet, n'importe quelle colonne — n'est JAMAIS écrasée.
// ============================================================
import { clean } from "./format.js";

/** Le dernier jour AVANT d où cette Baustelle avait un jour actif ET une
 *  équipe (fonction ou nom saisi) — -1 s'il n'y en a pas. */
export function letzterTagMitTeam(block, d) {
  if (!block) return -1;
  for (let x = d - 1; x >= 0; x--) {
    const on = block.days[x] && (block.days[x].uhrzeit || block.days[x].kunde || block.days[x].anr);
    const hat = (block.pers || []).some((pp) => clean(pp.perDay[x]?.gemeldet) || clean(pp.perDay[x]?.funktion));
    if (on && hat) return x;
  }
  return -1;
}

/** Applique le Vorschlag du jour p sur le jour d du MÊME bloc (déjà cloné
 *  par l'appelant). Ne touche QUE les cellules vides ; retourne les noms
 *  effectivement proposés (pour notifier). `darfName` (optionnel, Bloc 9) :
 *  prédicat (name, funktion) — un MA bloqué par ses documents n'est pas
 *  proposé (sa fonction vide est proposée quand même, la ligne reste à
 *  pourvoir). */
export function teamVomVortagAnwenden(block, p, d, { darfName = null } = {}) {
  const namen = [];
  (block.pers || []).forEach((pp) => {
    const von = pp.perDay[p]; const zu = pp.perDay[d];
    if (!von || !zu) return;
    // nom = abgerechnet ∥ gemeldet (même sémantique que weekEinsaetze)
    const nameVon = clean(von.abgerechnet) || clean(von.gemeldet);
    if (!nameVon && !clean(von.funktion)) return;
    if (!clean(zu.funktion)) zu.funktion = von.funktion;
    if (!clean(zu.gemeldet) && !clean(zu.abgerechnet) && nameVon
      && (!darfName || darfName(nameVon, clean(von.funktion)))) {
      zu.gemeldet = nameVon;
      // U0.1 : l'identifiant voyage AVEC le nom. Cette porte écrit par
      // `mut`, hors de `setP` — sans cette ligne, la reprise du team
      // repartait sur un nom seul et le lendemain retombait sur l'homonyme.
      // L'identifiant repris est celui du champ d'où vient le nom.
      zu.maId = clean(von.abgerechnet) ? clean(von.abMaId) : clean(von.maId);
      namen.push(nameVon);
    }
  });
  return namen;
}
