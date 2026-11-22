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

export { meineZelleImTeam, lnZustaendigPerson } from "./sakraMaIdRein.js";   // complément n°148 : la version pure, lue par ln/logic.js
import { istSakra, traegtLn } from "../modules/ln/logic.js";   // n°457 : sens unique (ln/logic.js n'importe pas ce module — Ergänzung 21.11 abends)
import { weekEinsaetze } from "./woche.js";

/** n°457 · le rôle « Sakra » de la nav MA (App.jsx, « Profil · Sakra »). AUS ou sans maId : `istSakra(data, name)`
 *  (ln/logic.js), comme aujourd'hui. Sous la clé : Sakra si une de MES cases (`istMeineSchicht`, la règle du Plan)
 *  porte une fonction `traegtLn` — un homonyme ne l'hérite plus, une personne renommée le garde. */
export function istSakraRolle(data, name, maId) {
  if (!sakraMaIdAktiv(maId)) return istSakra(data, name);
  if (!data || !name) return false;
  const ich = { id: clean(maId) };
  return (data.weeks || []).some((week) => weekEinsaetze(week).some((e) => istMeineSchicht(e, ich, name) && traegtLn(e.funktion)));
}

/** « Cette case est-elle la mienne ? » pour l'équipe du Sakra (Anwesenheit). AUS ou sans maId :
 *  `gleicherName(x.name, name)`, comme aujourd'hui (un homonyme collègue disparaissait de la liste). */
export function istIchZelle(x, name, maId) {
  if (!sakraMaIdAktiv(maId)) return gleicherName(x && x.name, name);
  return istMeineSchicht(x, { id: clean(maId) }, name);
}
