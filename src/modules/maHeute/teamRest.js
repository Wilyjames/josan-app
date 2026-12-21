// ============================================================
//  21.11.2026 · nuit 1121 (M8.ma) — LA PASTILLE TEAM COMPTE TOUS LES FILS DE TEAM.
//  La pastille de l'onglet Team et « Neu in Team · n ungelesen » de Heute additionnaient Disposition + chats de
//  Baustelle + fils d'Abteilung (teamUngelesenSumme, 07.11). Depuis les 08-09.11 la liste de Team porte aussi
//  « Alle Mitarbeiter », les Gruppen (dont l'Unterweisung à confirmer), le « Sakra-Kanal » et le « Schwarzes Brett »
//  (maTeamB1/chatsZeilen.js) : une ligne en gras DANS Team, aucune pastille sur l'onglet.
//  Interrupteur read_from[TEAM_PASTILLE_SCHALTER] = "an" ; AUS (Standard) : l'app d'avant — rien n'est lu, rien n'est compté.
//  Fiche : docs/schalter/team-pastille-vollstaendig-1121.md.
//  Ce « reste » est lu UNE fois, par TeamRestZaehler (monté par l'en-tête du MA, qui connaît la Nur-Ansicht), et rangé
//  ici ; la pastille et les deux cartes « Neu in Team » le lisent (useTeamRest) : un compte, trois lecteurs.
// ============================================================
import { useSyncExternalStore } from "react";
import { schalterAn } from "../../data/backendFlag.js";

export const TEAM_PASTILLE_SCHALTER = "team:pastille_vollstaendig_1121";
export const teamPastilleAn = () => { try { return schalterAn(TEAM_PASTILLE_SCHALTER); } catch { return false; } };

const zahl = (v) => Math.max(0, Number(v) || 0);
/** Les non-lus des fils que l'ancienne somme ne comptait pas — les MÊMES chiffres que les lignes de Team
 *  (maTeamB1/chatsZeilen.js : alle = ni lu ni de moi ; Gruppe = max(ungelesen, offen) ; Sakra = bilanz ; Brett). */
export function teamRestSumme({ alle = null, gruppen = [], sakra = null, brett = null } = {}) {
  const a = alle && Array.isArray(alle.nachrichten) ? alle.nachrichten.filter((n) => n && !n.gelesen && !n.mein).length : 0;
  const g = (gruppen || []).reduce((s, x) => s + (x && x.id ? Math.max(zahl(x.ungelesen), zahl(x.offen)) : 0), 0);
  const s = sakra ? zahl(sakra.bilanz && sakra.bilanz.ungelesen) : 0;
  const b = brett ? zahl(brett.ungelesen) : 0;
  return a + g + s + b;
}

let stand = 0;
const hoerer = new Set();
/** Range le reste (0 quand le compteur se démonte ou que l'interrupteur est AUS). */
export function teamRestSetzen(n) {
  const neu = zahl(n);
  if (neu === stand) return;
  stand = neu;
  hoerer.forEach((f) => { try { f(); } catch { /* un lecteur ne retient pas les autres */ } });
}
export const teamRestStand = () => stand;
const abonnieren = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
/** Le reste à ajouter à teamUngelesenSumme ; 0 tant que rien ne l'a rangé (AUS, Nur-Ansicht sans lecture, banc). */
export function useTeamRest() { return useSyncExternalStore(abonnieren, teamRestStand, teamRestStand); }
