// ============================================================
//  M3 HOTFIX 11.12.2026 — LES ÉCRANS « EINGANG » DU LN-POSTFACH, EN PROPRE.
//  Propriétaire : les écrans LN « font grossier » (chips énormes, titres
//  lourds, boîtes vides en pointillés, triple imbrication, « Prüfen » en
//  barre pleine largeur).
//  INTERRUPTEUR : read_from["ln:design_1211"] = "an" ; absent, autre valeur
//  ou carte illisible : AUS, l'écran d'hier à l'octet.
//  AN : la racine de la tafel porte la classe `ln-d1211` ; la feuille
//  lnDesign1211.css ne s'applique que sous elle. Une liste de zustand vide
//  porte en plus `lnd-leer` (une ligne compacte, plus de boîte vide).
//  Les chips Baustelle qui ne diffèrent que par les espaces, la casse ou les
//  parenthèses (« ( FSG ) X » / « (FSG) X ») sont réunies À L'AFFICHAGE ; le
//  filtre de la chip réunie garde TOUTES les variantes. Aucune écriture.
//  Fiche : docs/schalter/ln-design-1211.md
//  Banc : src/modules/ln/__tests__/ln-design-1211.test.jsx
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const LN_DESIGN_1211 = "ln:design_1211";
export function lnDesign1211An() { try { return schalterAn(LN_DESIGN_1211) === true; } catch { return false; } }

/** Le préfixe d'une valeur de filtre « Baustelle réunie ». */
export const BAUSTELLE_GEBUENDELT = "lnd:";

const DIAKRITIKA = new RegExp("[̀-ͯ]", "g");
/** Le libellé rangé : espaces des parenthèses resserrés, espaces simples. La casse reste. */
export function baustelleLabelSauber(v) {
  return String(v == null ? "" : v)
    .replace(/\(\s+/g, "(").replace(/\s+\)/g, ")")
    .replace(/\)(?=[^\s)\],.;:])/g, ") ")
    .replace(/\s+/g, " ").trim();
}
/** La clé de comparaison : le libellé rangé, sans casse ni accents. */
export function baustelleLabelNorm(v) {
  return baustelleLabelSauber(v).toLowerCase().normalize("NFD").replace(DIAKRITIKA, "");
}

/** Le prüfer d'une valeur réunie : vrai si le libellé de la Baustelle de
 *  l'option (`titel` sinon `baustelleKey`, comme baustellenOptionen) a la même
 *  clé normalisée. `null` si la valeur n'est pas une valeur réunie. */
export function gebuendeltPasst(wert, ident, baustelleKey) {
  const w = String(wert == null ? "" : wert);
  if (!w.startsWith(BAUSTELLE_GEBUENDELT)) return null;
  if (!ident || !baustelleKey) return false;
  return baustelleLabelNorm(ident.titel || baustelleKey) === w.slice(BAUSTELLE_GEBUENDELT.length);
}

/** Réunit des options `{ wert, label, anzahl }` de même libellé normalisé.
 *  Chaque chip prend la valeur `lnd:<norm>` (une variante seule aussi : une
 *  seule forme de valeur sous AN) et le libellé le plus fréquent, rangé.
 *  L'ordre reste alphabétique. */
export function optionenBuendeln(optionen) {
  const je = new Map();
  for (const o of Array.isArray(optionen) ? optionen : []) {
    if (!o) continue;
    const n = baustelleLabelNorm(o.label);
    if (!je.has(n)) je.set(n, []);
    je.get(n).push(o);
  }
  const out = [];
  for (const [n, teil] of je) {
    const haeufig = [...teil].sort((a, b) => (b.anzahl || 0) - (a.anzahl || 0))[0];
    out.push({ wert: BAUSTELLE_GEBUENDELT + n, label: baustelleLabelSauber(haeufig.label),
      anzahl: teil.reduce((s, o) => s + (Number(o.anzahl) || 0), 0) });
  }
  return out.sort((a, b) => String(a.label).localeCompare(String(b.label), "de"));
}
