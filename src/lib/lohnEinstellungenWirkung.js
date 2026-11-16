// ============================================================
//  14.11.2026 · P1 P49 (train 42, couloir LE-b) — LES LOHN-EINSTELLUNGEN
//  ARRIVENT AU CALCUL.
//
//  Module FEUILLE (comme konditionen.js pour les versions des Konditionen) :
//  le calcul (lnOptimierung.js, lohn.js…) ne lit pas le magasin ; il demande
//  ici la valeur d'un réglage À UNE DATE. La liste des versions est POSÉE par
//  la porte (modules/lohn/einstellungen/repository.js, à chaque lecture et
//  écriture) et par l'hôte au démarrage.
//
//  AUS (read_from["lohn:einstellungen"] ≠ « ein », défaut) : chaque appel rend
//  le STANDARD que l'appelant passe — la constante du code, à l'octet. Rien
//  n'est lu, rien n'est posé.
//  EIN : la version la plus récente dont le mois « gültig ab » (JJJJ-MM) est
//  ≤ au mois demandé ; sans version, ou sans date, ou valeur illisible : le
//  standard. Une date absente ne devine rien (même règle que lib/lohn.js).
//
//  Le cache des Einsätze (einsatzWelt.js) est prévenu quand la liste change.
// ============================================================
import { readFromKarte } from "./schalterKarte.js";
import { einsatzWeltGeaendert } from "./einsatzWelt.js";

export const LOHN_EINSTELLUNGEN_WIRKUNG_SCHALTER = "lohn:einstellungen";

let VERSIONEN = [];
let SIGNATUR = "";

/** Le réglage est-il allumé ? Seul « ein » allume (comme la porte). */
export function lohnEinstellungenWirken() {
  try { const k = readFromKarte(); return !!k && k[LOHN_EINSTELLUNGEN_WIRKUNG_SCHALTER] === "ein"; } catch { return false; }
}

const MONAT = /^\d{4}-(0[1-9]|1[0-2])$/;
const pad = (n) => String(n).padStart(2, "0");
/** Le mois JJJJ-MM d'une date (Date locale, « JJJJ-MM-JJ » ou « JJJJ-MM »), sinon null. */
export function monatVonDatum(d) {
  if (d instanceof Date) return isNaN(d) ? null : `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const m = /^(\d{4}-\d{2})/.exec(String(d == null ? "" : d));
  return m && MONAT.test(m[1]) ? m[1] : null;
}

/** La porte et l'hôte posent ici la liste des versions (append-only). */
export function lohnEinstellungenAnwenden(liste) {
  const neu = Array.isArray(liste) ? liste.filter((v) => v && typeof v.schluessel === "string" && MONAT.test(String(v.gueltigAb || ""))) : [];
  const sig = JSON.stringify(neu.map((v) => [v.schluessel, v.gueltigAb, v.wert, v.ts]));
  VERSIONEN = neu;
  if (sig !== SIGNATUR) { SIGNATUR = sig; try { einsatzWeltGeaendert("lohnEinstellungen", sig); } catch { /* hors calcul */ } }
}

/** La valeur de `schluessel` au jour/mois `datum`, sinon `standard`. AUS = `standard`, toujours. */
export function lohnEinstellungWert(schluessel, datum, standard) {
  if (!lohnEinstellungenWirken()) return standard;
  const m = monatVonDatum(datum);
  if (!m) return standard;
  let best = null;
  for (const v of VERSIONEN) {
    if (v.schluessel !== schluessel || v.gueltigAb > m) continue;
    if (!best || v.gueltigAb > best.gueltigAb || (v.gueltigAb === best.gueltigAb && String(v.ts) > String(best.ts))) best = v;
  }
  if (!best) return standard;
  const w = best.wert;
  if (typeof standard === "number") { const n = Number(String(w).replace(",", ".")); return Number.isFinite(n) ? n : standard; }
  if (typeof standard === "boolean") return w === true || w === false ? w : standard;
  return w == null || w === "" ? standard : w;
}
