// ============================================================
//  05.09.2026 · S69 — LE TEMPS DU JOURNAL SE COMPTE EN CALENDRIER, PAS EN
//  FENÊTRES QUI GLISSENT.
//
//  Le sélecteur « Zeitraum » du Verlauf offrait `heute / 7 Tage / 31 Tage /
//  alles` : trois fenêtres ancrées sur l'instant d'ouverture de l'écran.
//  Personne ne relit un journal ainsi. Le scénario S69 le dit mot pour mot —
//  Jörg filtre le **jour** 30.09.2026, puis Wilfrid la **semaine KW40**, puis
//  le **mois 09/2026**, et « KW40 ⊇ 30.09 ; 09/2026 ⊇ KW40, sans doublon ».
//  Avec des fenêtres glissantes ces trois lectures n'existent pas : « 31
//  Tage » lu le 04.11 ne contient plus le 30.09, et rien ne permet de
//  DÉSIGNER la KW40.
//
//  L'unité choisie donne donc DEUX BORNES DE CALENDRIER (`von` / `bis`), et
//  ces bornes partent telles quelles à `verlaufSuchen` — la SEULE recherche
//  de la maison (§12.3, konsequenzen.js). L'écran ne refait aucun tri : il
//  nomme une période, rien de plus. L'inclusion devient alors une propriété
//  des bornes et non un hasard : le jour est un point du calendrier, la
//  semaine ISO le contient, le mois contient chaque jour UNE seule fois.
//
//  Ce fichier ne rend rien : il est ici, et pas dans VerlaufView.jsx, parce
//  qu'un fichier de composant qui exporte aussi des fonctions perd le
//  rechargement à chaud (react-refresh) — la maison le refuse au lint.
// ============================================================
import { isoDay, isoWeek } from "../../lib/dates.js";

/** Le lundi de la semaine ISO `kw` de l'année ISO `jahr`.
 *
 *  Le 4 janvier appartient TOUJOURS à la KW1 (ISO 8601) : on part de lui et
 *  on recule jusqu'à son lundi. Compter « 1er janvier + 7×(kw−1) » se
 *  décalerait d'une semaine cinq années sur sept.
 */
export function montagDerKW(jahr, kw) {
  const vierter = new Date(Number(jahr), 0, 4);
  if (isNaN(vierter)) return null;
  const montagKW1 = new Date(vierter);
  montagKW1.setDate(vierter.getDate() - ((vierter.getDay() + 6) % 7));
  const m = new Date(montagKW1);
  m.setDate(montagKW1.getDate() + (Number(kw) - 1) * 7);
  m.setHours(0, 0, 0, 0);
  return isNaN(m) ? null : m;
}

/** La valeur d'un `<input type="week">` : `AAAA-Www`.
 *
 *  L'année est celle du JEUDI de la semaine — l'année ISO, qui n'est pas
 *  toujours celle du lundi : le lundi 31.12.2029 ouvre la KW1 de **2030**.
 */
export function isoWochenWert(d) {
  const t = new Date(d);
  if (isNaN(t)) return "";
  t.setHours(0, 0, 0, 0);
  t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
  return `${t.getFullYear()}-W${String(isoWeek(d)).padStart(2, "0")}`;
}

/** Les deux bornes ISO (`{von, bis}`, incluses) d'une période de calendrier.
 *
 *  `{}` = aucune borne : « alles », une unité inconnue, ou un champ que
 *  l'ouvrier a vidé. Dans ce dernier cas on ne cache RIEN plutôt que de
 *  montrer un journal vide sans dire pourquoi.
 */
export function verlaufSpanne(periode, { tag, woche, monat, jahr } = {}) {
  if (periode === "tag") {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(tag || "")) ? { von: tag, bis: tag } : {};
  }
  if (periode === "woche") {
    const m = /^(\d{4})-W(\d{1,2})$/i.exec(String(woche || "").trim());   // mod-verlauf 11.11 : « 2026-w46 » tapé à la main (Firefox et Safari de bureau n'ont pas de champ semaine : c'est un champ texte)
    if (!m) return {};
    const kw = Number(m[2]);
    if (kw < 1 || kw > 53) return {};
    const mo = montagDerKW(Number(m[1]), kw);
    if (!mo || new Date(mo.getFullYear(), mo.getMonth(), mo.getDate() + 3).getFullYear() !== Number(m[1])) return {};   // mod-verlauf 11.11 : une KW53 qui n'existe pas cette année-là (« 2025-W53 ») montrait en silence la KW01 de l'année suivante
    const so = new Date(mo); so.setDate(mo.getDate() + 6);
    return { von: isoDay(mo), bis: isoDay(so) };
  }
  if (periode === "monat") {
    const m = /^(\d{4})-(\d{1,2})$/.exec(String(monat || "").trim());
    if (!m) return {};
    const mm = Number(m[2]);
    if (mm < 1 || mm > 12) return {};
    const a = new Date(Number(m[1]), mm - 1, 1);
    const b = new Date(Number(m[1]), mm, 0);
    return { von: isoDay(a), bis: isoDay(b) };
  }
  if (periode === "jahr") {
    const j = /^(\d{4})$/.exec(String(jahr || "").trim());
    return j ? { von: `${j[1]}-01-01`, bis: `${j[1]}-12-31` } : {};
  }
  return {};
}
