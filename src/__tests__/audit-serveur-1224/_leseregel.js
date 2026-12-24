// AUDIT-SERVEUR V6 (24.12.2026) : 20261224006400 demande app_state_lesbar une fois par clé (« case quelle when 'k' then (select app_state_lesbar('k')) … »).
// Même droit, autre écriture. nachSchluessel rend le texte d'origine SEULEMENT si chaque branche juge sa propre clé et si le reste passe par la ligne ;
// tout autre texte revient tel quel, et l'essai qui l'attend devient rouge.
const FORM = /^\s*CASE quelle(\s+WHEN '([^']+)'::text THEN \( SELECT app_state_lesbar\('\2'::text\) AS app_state_lesbar\))+\s+ELSE app_state_lesbar\(quelle\)\s+END\s*$/;
export const nachSchluessel = (qual) => (FORM.test(String(qual)) ? "app_state_lesbar(quelle)" : qual);
export const nachSchluesselZeilen = (zeilen) => zeilen.map((z) => ({ ...z, qual: nachSchluessel(z.qual) }));
