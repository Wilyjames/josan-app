// ============================================================
//  22.11.2026 · M3.w10, LOT PAIE — lohn:gruppe_maid_1122, LohnBereich : les trois portes encore par NOM.
//  · le compteur de constats ouverts (`konstatOffenJeName`, clé = nom) ;
//  · la Prüfliste DATEV-Personalnummer à l'export (`datevPnrPruefliste(rows → A.name)`) ;
//  · SammelFreigabe / SammelRuecknahme (`maIdVon(A.name)`, sans la ligne) — corrigé dans les deux .jsx.
//  AUS : le chemin d'aujourd'hui, à l'octet. AN : la FICHE de la ligne (son maId) ; deux homonymes = deux lignes ;
//  la ligne sans fiche (« ?nom ») ne prend jamais le constat ni la Personalnummer d'un homonyme.
//  Ici et pas dans lohnGruppeMaId.js : ce module lit logic.js, qui lit lohnGruppeMaId.js.
// ============================================================
import { namensSchluessel } from "../../lib/format.js";
import { konstatOffenJeName } from "./logic.js";
import { lohnGruppeResolver, lohnStammZeile, lohnZeileSchluessel, lohnZeileAnzeigeKey } from "./lohnGruppeMaId.js";

/** Le compteur de constats ouverts du mois. AUS → `konstatOffenJeName(args)` tel quel (clé = nom). AN → les
 *  Einsätze rangés par la clé de ligne de `berechneLohnMonat` (`lohnGruppeResolver(sd).einsatz(e).key`), chaque
 *  groupe compté par la même porte. */
export function konstatJeZeile({ sd = null, ...args } = {}) {
  const G = lohnGruppeResolver(sd);
  if (!G) return konstatOffenJeName(args);
  const gruppen = new Map();
  for (const e of args.einsaetze || []) { if (!e) continue; const k = G.einsatz(e).key; if (!gruppen.has(k)) gruppen.set(k, []); gruppen.get(k).push(e); }
  const je = {};
  for (const [k, liste] of gruppen) { const n = Object.values(konstatOffenJeName({ ...args, einsaetze: liste })).reduce((a, b) => a + b, 0); if (n) je[k] = n; }
  return je;
}

/** Le nombre de constats ouverts d'une LIGNE. AUS → `je[namensSchluessel(A.name)] || 0`, aujourd'hui. AN → la clé
 *  que le résolveur donne aux Einsätze de la fiche de la ligne (« #id » → nom ou « #id », « ?nom » tel quel). */
export function konstatDerZeile(je, sd, A) {
  const G = lohnGruppeResolver(sd);
  if (!G) return (je || {})[namensSchluessel(A && A.name)] || 0;
  return (je || {})[G.name(lohnZeileSchluessel(sd, A)).key] || 0;
}

/** Ce que `datevPnrPruefliste` reçoit pour les lignes exportées. AUS → les noms, aujourd'hui. AN → le nom tant que
 *  la ligne est celle que le nom trouve ; sinon `{ maId, name }` de SA fiche ; la ligne sans fiche est laissée à la
 *  question « sans Personalnummer » (datevOhnePnr), jamais à l'homonyme deviné. */
export function datevPrueflingeZeilen(sd, rows) {
  const liste = rows || [];
  if (!lohnGruppeResolver(sd)) return liste.map((A) => A.name);
  const out = [];
  for (const A of liste) {
    if (lohnZeileAnzeigeKey(sd, A) === (A && A.name)) { out.push(A.name); continue; }
    const st = lohnStammZeile(sd, A);
    if (st && st.ma && st.ma.id) out.push({ maId: st.ma.id, name: A.name });
  }
  return out;
}
