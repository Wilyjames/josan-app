// ============================================================
//  22.11.2026 · M3.w12b, LOT PAIE — lohn:gruppe_maid_1122 : LES RETENUES SUIVENT LA FICHE.
//  `abzuegeJeMitarbeiter` (logic.js) somme les retenues par NOM, et `mitAbzuegen` pose la somme sur la 1re ligne
//  atteinte : deux homonymes — la retenue de l'un tombait sur la ligne de l'autre.
//  Sous AN, et SEULEMENT pour un nom porté par plusieurs fiches (`fichenMitNamen` sur les Stammdaten COMPLÈTES
//  passées à `abzuegeJeMitarbeiter({ sd })`) : chaque retenue (Vorschuss, Kraftstoff, Fuhrpark) est rangée sous
//  une clé propre à SA fiche (« nom #maId ») que `nachId` relie à la ligne de ce maId ; sans maId, elle ne va à
//  aucune ligne : `res.abzuegeOffen`, signalée, jamais devinée. M3.w12e : la fiche n'a AUCUNE ligne ce mois → pas de
//  ligne neuve « nom #id » (maId null) ; la retenue va dans `res.abzuegeOffen` (maId, grund « keine Lohnzeile im Monat »).
//  AUS, `sd` absent, aucun nom partagé : `null`, `mitAbzuegen` garde le chemin d'aujourd'hui, octet pour octet.
// ============================================================
import { lohnGruppeMaIdAn, fichenMitNamen } from "./lohnGruppeMaId.js";
import { namensSchluessel } from "../../lib/format.js";

const rund2 = (x) => Math.round((+x || 0) * 100) / 100;

/** `mitAbzuegen` par fiche, ou `null` (le chemin d'aujourd'hui). `weiter` = `mitAbzuegen` (pas d'import circulaire). */
export function abzuegeJeFiche(res, jeMa, weiter) {
  const sd = jeMa && jeMa.sd, einzeln = jeMa && jeMa.einzeln;
  if (!sd || !Array.isArray(einzeln) || !einzeln.length || !lohnGruppeMaIdAn()) return null;
  const memo = new Map();
  const geteilt = (n) => { const k = namensSchluessel(n); if (!memo.has(k)) memo.set(k, fichenMitNamen(sd, n).length > 1); return memo.get(k); };
  if (!einzeln.some((x) => x.geliefert && geteilt(x.n))) return null;
  const map = new Map(), positionen = new Map(), nachId = new Map(), offen = [];
  const mitZeile = new Set(((res && res.rows) || []).map((A) => String((A && A.maId) == null ? "" : A.maId).trim()).filter(Boolean));   // M3.w12e : les fiches qui ont une ligne ce mois
  for (const x of einzeln) {
    let n = x.n;
    if (x.geliefert && geteilt(n)) {
      if (!x.id) { offen.push({ name: n, maId: null, betrag: rund2(x.b), bezeichnung: x.bezeichnung }); continue; }
      if (!mitZeile.has(x.id)) { offen.push({ name: n, maId: x.id, betrag: rund2(x.b), bezeichnung: x.bezeichnung, grund: "keine Lohnzeile im Monat" }); continue; }   // M3.w12e : jamais de ligne « nom #id », rien n'est retenu
      n = `${n} #${x.id}`;
    }
    map.set(n, rund2((map.get(n) || 0) + x.b));
    if (x.id && !nachId.has(x.id)) nachId.set(x.id, n);
    positionen.set(n, [...(positionen.get(n) || []), { betrag: rund2(x.b), bezeichnung: x.bezeichnung }]);
  }
  Object.defineProperty(map, "nachId", { value: nachId, enumerable: false });
  Object.defineProperty(map, "positionen", { value: positionen, enumerable: false });
  Object.defineProperty(map, "pfaendungen", { value: jeMa.pfaendungen || null, enumerable: false });
  const r = weiter(res, map);
  return offen.length ? { ...r, abzuegeOffen: offen } : r;
}
