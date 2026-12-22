// ============================================================
//  HOTFIX 14.12.2026 (Proprietaire, Prod, Telefon, 06:52/06:53) — « c est quoi cette merde? »
//  Schalter read_from["hotfix:anzeige_1214"] = "an" ; AUS (absent) = l'app d'hier, bit pour bit.
//   ① Le bandeau du haut (OfflineLeiste : « Wieder online », « Quelle fehlt », saisie garée) prend la charte
//     (bleu nuit, filet et accents dorés, texte crème), des boutons compacts ; plus de moutarde.
//   ② Sur « Profil wählen » (aucun profil encore), la saisie garée qui attend un OK ne s'affiche plus en ligne :
//     ses gestes n'y marchent pas (aucune session). Elle n'est ni envoyée ni perdue : le bandeau la montre
//     dès que le profil est choisi.
//   ③ Leitstand « Diese Woche » : seuls les jours CLOS comptent (jusqu'à hier). Le lundi matin, les heures du jour
//     ne sont plus comptées comme perdues (« 0 % », « − 62,5 Std. » à 06:53).
//   ④ « … Soll: − 62,5 Std.. » : plus de double point après « Std. ».
// ============================================================
import { schalterAn } from "./schalterKarte.js";   // le lecteur pur (posé par data/backendFlag.js) : aucun cercle d'import

export const HOTFIX_ANZEIGE_SCHALTER = "hotfix:anzeige_1214";
export const hotfixAnzeigeAn = () => { try { return schalterAn(HOTFIX_ANZEIGE_SCHALTER) === true; } catch { return false; } };
/** « 62,5 Std. » + « . » → une seule fin de phrase. */
export const satzEnde = (s) => { const t = String(s == null ? "" : s); return /[.!?]$/.test(t) ? t : `${t}.`; };
/** ③ La phrase du réglage « Diese Woche » quand seuls les jours clos comptent. */
export const WOCHE_SATZ_1214 = "Diese Woche, nur abgeschlossene Tage (bis gestern).";
/** ③ Le réglage choisi, avec sa phrase juste. */
export const WOCHE_SATZ_1222 = "Diese Woche bis jetzt: Es zählen die beendeten Schichten.";   // PLAN 1222 (fix:ein_fenster_1222, lib/einFenster1222.js)
const einFenster1222 = () => { try { return schalterAn("fix:ein_fenster_1222") === true; } catch { return false; } };
export const zrHotfix = (zr) => (zr && zr.key === "woche" && einFenster1222() ? { ...zr, satz: WOCHE_SATZ_1222 } : zr && zr.key === "woche" && hotfixAnzeigeAn() ? { ...zr, satz: WOCHE_SATZ_1214 } : zr);
//  ③ bis (14.12, HF-TEXTE, capture DOK pose2b) : un LUNDI, « Diese Woche » n'a encore aucun jour clos — le Leitstand montrait
//     une semaine vide (« nicht gemessen » en grands chiffres verts). Sous la clé : la dernière semaine close, dite en clair.
const wochentag = (iso) => { const d = new Date(`${String(iso || "").slice(0, 10)}T12:00:00Z`); return Number.isNaN(d.getTime()) ? null : d.getUTCDay(); };
/** La semaine en cours n'a aucun jour clos (on est lundi) : « woche » (ou « w:0 » du curseur Q6) devient la semaine d'avant. */
export const wocheOhneTag = (zeitraum, heute) => hotfixAnzeigeAn() && (zeitraum === "woche" || zeitraum === "w:0") && wochentag(heute) === 1;
/** Le réglage de DÉPART : « vorwoche » le lundi (le curseur s'y place, « › » / « Spätere Woche » mènent à la semaine en cours), sinon tel quel. */
export const zeitraumHotfix = (zeitraum, heute) => (wocheOhneTag(zeitraum, heute) ? "vorwoche" : zeitraum); /** Le lundi, « vorwoche » EST la dernière semaine close : le curseur le dit, la phrase aussi (une fois). */ export const vorwocheZu = (zeitraum, heute) => hotfixAnzeigeAn() && zeitraum === "vorwoche" && wochentag(heute) === 1;
/** La semaine ISO (KW) du jour `iso`. */
export const kalenderwoche = (iso) => {
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const j4 = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((d - j4) / 86400000 - 3 + ((j4.getUTCDay() + 6) % 7)) / 7);
};
/** La ligne du lundi : « Letzte abgeschlossene Woche (KW 50) — diese Woche hat noch keinen fertigen Tag. » */
export const vorwocheSatz = (heute) => {
  const d = new Date(`${String(heute).slice(0, 10)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 7);
  return `Letzte abgeschlossene Woche (KW ${kalenderwoche(d.toISOString().slice(0, 10))}) — diese Woche hat noch keinen fertigen Tag.`;
};
