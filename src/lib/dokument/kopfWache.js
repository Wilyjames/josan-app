// ============================================================
//  K3-SCHALTER-D2 · 29.10.2026 (#20 6500331232) — UNE TÊTE NE REMPLACE JAMAIS
//  UNE FICHE.
//
//  Sous read_from["kvs:dokumente"] = tables, les vues de liste lisent les
//  TÊTES (koepfe.js#dokumentKopf : sans `tabellen`, `felder` réduits à
//  KOPF_FELDER). `ablage.speichern` remplace la fiche ENTIÈRE : rangée depuis
//  une tête, elle effacerait le contenu. La garde compare à la fiche rangée :
//  tables perdues, ou felder réduits aux seuls champs de tête → refus. Une
//  fiche complète (kv, ou chargée par dokument_lesen) passe comme avant.
//  Banc : src/__tests__/schalter/d2-kopf-wache.test.js
// ============================================================

/** Les champs de `felder` qu'une tête garde (= 20261029160610). */
export const KOPF_FELDER = Object.freeze(["anr", "lnNr", "baustelle"]);

const schluessel = (o) => (o && typeof o === "object" && !Array.isArray(o) ? Object.keys(o) : []);

/** Vrai quand `neu` (normalisé) n'est que la tête de `alt` (normalisé, rangé). */
export function kopfStattDokument(neu, alt) {
  if (!neu || !alt) return false;
  if (schluessel(alt.tabellen).length > 0 && schluessel(neu.tabellen).length === 0) return true;
  const altInhalt = schluessel(alt.felder).filter((k) => !KOPF_FELDER.includes(k));
  const neuInhalt = schluessel(neu.felder).filter((k) => !KOPF_FELDER.includes(k));
  return altInhalt.length > 0 && neuInhalt.length === 0;
}
