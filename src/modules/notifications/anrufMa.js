// ============================================================
//  06.11.2026 · LOT « anrufen-glocke » (partie B) — QUI LA DISPO APPELLE
//  DEPUIS LA CLOCHE.
//
//  La glocke d'une Meldung (ma_notfall, ma_problem, ma_absage) ne porte
//  AUCUN numéro. Le serveur (`glocke_senden`, migration 20261106140200) y
//  pose `daten.anrufen_ma` : le Stammdaten-Schlüssel du MELDER, tiré de la
//  session, jamais du payload (un `anrufen`/`anrufen_ma` envoyé est retiré).
//
//  CONFIANCE. Seule une ligne LUE DANS LA TABLE (`zeileAlsMeldung`) reçoit
//  la clé, et sous un Symbol : aucun JSON — ni la copie `state:notifv2`
//  qu'une session MA peut réécrire, ni un payload — ne peut la produire. Un
//  `anrufen_ma` à plat (forgé dans la copie) n'est jamais lu.
//
//  LE NUMÉRO vient des Stammdaten DÉJÀ CHARGÉES de la Dispo
//  (`mitarbeiter[id].tel`), passées à la cloche par contexte
//  (`AnrufStammdaten`, anrufKontext.js — ce module reste sans React :
//  repository.js le lit). Sans
//  Stammdaten, sans fiche, sans nom ou sans numéro joignable (`anrufHref`) :
//  pas de bouton. « Kontakt öffnen » reste dans tous les cas.
// ============================================================
import { anrufHref } from "../../lib/kontakt.js";

export const ANRUFEN_MA = Symbol("anrufen_ma");
export const ANRUF_TYPEN = Object.freeze(["ma_notfall", "ma_problem", "ma_absage"]);
/** Les champs qu'un payload ou une copie KV ne doivent jamais porter. */
export const ANRUF_FELDER = Object.freeze(["anrufen", "anrufen_ma"]);

/** Une copie sans `anrufen` ni `anrufen_ma` (même objet s'il n'y en a pas). */
export function ohneAnrufFelder(n) {
  if (!n || typeof n !== "object") return n;
  if (!ANRUF_FELDER.some((k) => Object.prototype.hasOwnProperty.call(n, k))) return n;
  const r = { ...n };
  for (const k of ANRUF_FELDER) delete r[k];
  return r;
}

/** Le Melder d'une ligne de la table (`daten.anrufen_ma`), ou "". */
export function melderAusDaten(daten) {
  const v = daten && typeof daten === "object" ? daten.anrufen_ma : null;
  return typeof v === "string" ? v.trim() : "";
}

/** m3 : l'avis « Sakra ohne App-Konto: X — bitte direkt anrufen »
 *  (`sakraHinweisNotifs`, id `…:sakra-<grund>:…`) nomme un autre homme que
 *  le Melder ; le bouton le dit (« 📞 Melder <Name> anrufen »). */
export const istSakraHinweis = (n) => /:sakra-[^:]+:/.test(String((n && n.id) || ""));

/** `{ name, href, melder }` pour le bouton, ou `null`. Le numéro vient de la
 *  fiche des Stammdaten, jamais de la notification. */
export function anrufZiel(n, stammdaten) {
  if (!n || !ANRUF_TYPEN.includes(n.typ)) return null;
  const key = typeof n[ANRUFEN_MA] === "string" ? n[ANRUFEN_MA] : "";
  if (!key) return null;
  const liste = stammdaten && Array.isArray(stammdaten.mitarbeiter) ? stammdaten.mitarbeiter : null;
  if (!liste) return null;
  const fiche = liste.find((m) => m && m.id != null && (String(m.id) === key || "ma:" + String(m.id) === key));
  if (!fiche) return null;
  const name = String(fiche.name || "").trim();
  const href = anrufHref(fiche.tel);
  return name && href ? { name, href, melder: istSakraHinweis(n) } : null;
}
