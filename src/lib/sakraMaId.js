// ============================================================
//  M8 · nuit 21.11.2026 — n°148 · LE RÔLE SAKRA ET « LN fehlt » SE JUGENT AU maId.
//  `read_from["ma:sakra_maid_1121"] = "an"`, STANDARD AUS (OUI M3 yh6f) : absent ou toute autre
//  valeur → le NOM, comme aujourd'hui (`gleicherName(sak.name, name)`, `istLnZustaendig`, `lnZiel`).
//  Sous la clé, et seulement quand la session porte un maId : la règle du Plan (`istMeineSchicht`) —
//  le maId de la case et celui de la fiche décident seuls ; une case sans maId se juge au nom.
//  Lecteurs : ma/MaPlan.jsx (sakraHeute, darfLn), maDesign2/plan/Plan.jsx (lnZeile, binSakra),
//  ln/logic.js (sakraSchichten → lnEintraege → lnOffenFuerMa), ma/lnZiel.js.
//  Aucun droit, aucune écriture. Fiche : docs/schalter/ma-sakra-maid-1121.md
// ============================================================
import { schalterAn } from "../data/backendFlag.js";
import { clean, gleicherName } from "./format.js";
import { isSakraFn } from "./lohn.js";
import { istMeineSchicht } from "../modules/einsatzsteuerung/meineSchicht.js";

export const SAKRA_MAID = "ma:sakra_maid_1121";
export function sakraMaIdAn() {
  try { return schalterAn(SAKRA_MAID) === true; } catch { return false; }
}
/** Vrai quand le juge maId s'applique : clé « an » ET un maId de session. */
export const sakraMaIdAktiv = (maId) => !!clean(maId || "") && sakraMaIdAn();

/** « Suis-je le Sakra de CE Kasten ? » — `sak` = le retour de `sakraOf` (son premier Sakra).
 *  AUS ou sans maId : `gleicherName(sak.name, name)`, comme aujourd'hui. Sous la clé : la MÊME case
 *  (le premier Sakra du Kasten, filtre de `sakraOf`), jugée par `istMeineSchicht`. */
export function sakraBinIch(sak, { eins = [], block, tag } = {}, name, maId) {
  if (!sak) return false;
  if (!sakraMaIdAktiv(maId)) return gleicherName(sak.name, name);
  const erster = (eins || []).find((x) => x && x.block === block && x.tag === tag && (isSakraFn(x.funktion) || isSakraFn(x.zweitfunktion)));
  return !!erster && istMeineSchicht(erster, { id: clean(maId) }, name);
}

/** Ma case dans l'équipe d'un Kasten (`sakraSchichten`), par la règle du Plan. */
export const meineZelleImTeam = (team, name, maId) => (team || []).find((e) => istMeineSchicht(e, { id: clean(maId) }, name));
/** `istLnZustaendig` jugé au maId : un ou plusieurs Sakras → eux seuls ; aucun → toute l'équipe. */
export function lnZustaendigPerson(team, name, maId, sakrasDesTeams) {
  if (!team || !name) return false;
  const sakras = sakrasDesTeams(team);
  const ich = (e) => istMeineSchicht(e, { id: clean(maId) }, name);
  return sakras.length ? sakras.some(ich) : team.some(ich);
}

/** « Cette case est-elle la mienne ? » pour l'équipe du Sakra (Anwesenheit). AUS ou sans maId :
 *  `gleicherName(x.name, name)`, comme aujourd'hui (un homonyme collègue disparaissait de la liste). */
export function istIchZelle(x, name, maId) {
  if (!sakraMaIdAktiv(maId)) return gleicherName(x && x.name, name);
  return istMeineSchicht(x, { id: clean(maId) }, name);
}
