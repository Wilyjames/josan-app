// ============================================================
//  22.11.2026 · M3.w12, LOT PAIE — lohn:gruppe_maid_1122 : LES COÛTS D'ENTREPRISE SUIVENT LA FICHE.
//  `firmenSeaue` (firmenkosten.js, seau « kategorien ») parcourait les NOMS : un nom porté par deux fiches ne
//  comptait que la première (`lohnStamm`), avec les Anträge des deux ; la seconde n'était jamais payée.
//  Sous AN, et SEULEMENT pour un nom porté par plusieurs fiches (`fichenMitNamen` sur les Stammdaten COMPLÈTES) :
//  une entrée par fiche — sa vue (taux, contrat : `lohnGruppeResolver(sd).name("#id")`) et SES Anträge / Einsätze,
//  triés sur les Stammdaten complètes (`kategorienQuellenJeFiche`) AVANT l'appel : la vue réduite à une fiche ne
//  voit plus qu'un porteur du nom, la garde ne peut donc pas s'y décider.
//  AUS, nom non partagé, fiche sans id : `null`, l'appelant garde le chemin d'aujourd'hui, octet pour octet.
// ============================================================
import { lohnStamm } from "../../lib/lohn.js";
import { lohnGruppeMaIdAn, fichenMitNamen, lohnGruppeResolver, ausgetreteneNeben } from "../lohn/lohnGruppeMaId.js";
import { kategorienQuellenJeFiche } from "../lohn/lohnGruppeKategorien.js";

/** Les fiches qui portent le nom de `st.ma`, chacune `{ ma, sd }` (sa vue), ou `null` (AUS, nom non partagé…). */
export function firmenFichenGleichName(sd, st, antraege = []) {
  if (!st || !st.ma || !st.ma.id || !lohnGruppeMaIdAn()) return null;
  // MA-2 24.12 : auch eine ausgetretene Person, deren Namen eine aktive trägt — mit eigenem genehmigtem Antrag, wie jede Ausgetretene mit eigenem Namen
  const ids = [...fichenMitNamen(sd || {}, st.ma.name), ...ausgetreteneNeben(sd || {}, st.ma.name).filter((id) => (antraege || []).some((a) => a && a.status === "genehmigt" && String(a.maId || "").trim() === id))];
  if (ids.length < 2) return null;
  const G = lohnGruppeResolver(sd || {}); if (!G) return null;
  const out = [];
  for (const id of ids) {
    const v = id ? G.name("#" + id) : null; if (!v || !v.name) continue;
    const s = lohnStamm(v.sd || {}, v.name);
    if (s && s.ma && String(s.ma.id || "").trim() === id) out.push({ ma: s.ma, sd: s.sd || v.sd });
  }
  return out.length ? out : null;   // aucune fiche résolue : le chemin d'aujourd'hui, jamais un nom compté pour personne
}

/** Les Anträge et Einsätze de CETTE fiche, décidés sur les Stammdaten COMPLÈTES `sdVoll`. */
export function firmenQuellenDerFiche({ ma, antraege, einsaetze, sdVoll }) {
  return kategorienQuellenJeFiche({ ma, antraege, einsaetze, sd: sdVoll }) || { antraege, einsaetze };
}
