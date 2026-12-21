// ============================================================
//  M8 · nuit 21.11.2026 — n°148, complément (bus pvbk / le05 / t3ps) : le juge maId de `ln/logic.js`, PUR.
//  `ln/logic.js` est dans le graphe de la règle (T40 : lib/lohn.js → … → ln/logic.js) ; il ne doit atteindre
//  ni `data/backendFlag.js` ni `lib/lohn.js` (import circulaire mesuré : zeit:zf_mineurs et la cloche Krank-retour
//  tombaient sous AUS). Ce module n'importe que `format.js`. La CLÉ ma:sakra_maid_1121 n'y est PAS lue :
//  l'appelant (ln/hooks.js `useMaLnOffen`) ne passe un maId que clé « an » ; maId vide = le NOM, comme avant.
//  La règle de case est celle du Plan (`einsatzsteuerung/meineSchicht.js` `istMeineSchicht`) : les deux maId
//  décident seuls ; sinon le nom. Le banc du lot vérifie l'égalité des deux sur les mêmes cas.
// ============================================================
import { clean, gleicherName } from "./format.js";

/** La règle de `istMeineSchicht`, sans dépendance : maId de la case ET de la fiche → eux seuls ; sinon le nom. */
export function istMeineZelle(e, maId, name) {
  if (!e) return false;
  const zelle = clean(e.maId || ""), fiche = clean(maId || "");
  if (zelle && fiche) return zelle === fiche;
  return gleicherName(e.name, name);
}
/** Ma case dans l'équipe d'un Kasten (`sakraSchichten`). */
export const meineZelleImTeam = (team, name, maId) => (team || []).find((e) => istMeineZelle(e, maId, name));
/** `istLnZustaendig` jugé au maId : un ou plusieurs Sakras → eux seuls ; aucun → toute l'équipe. */
export function lnZustaendigPerson(team, name, maId, sakrasDesTeams) {
  if (!team || !name) return false;
  const sakras = sakrasDesTeams(team);
  const ich = (e) => istMeineZelle(e, maId, name);
  return sakras.length ? sakras.some(ich) : team.some(ich);
}
