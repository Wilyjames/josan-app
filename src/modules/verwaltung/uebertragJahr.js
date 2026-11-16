// ============================================================
//  AUDIT-1111 · AD-2 (M2, décision du propriétaire 11.11) — UN REPORT ÉCHU LE
//  01.04 RESTE PERDU AU CHANGEMENT D'ANNÉE.
//
//  Le report (`uebertrag`) se jugeait sur `konto.jahr`. Au passage d'année
//  (`jahresUebergang`, logic.js), `jahr` passait à l'année neuve et le report
//  de l'année quittée — déjà échu le 01.04 de SON année — redevenait valable
//  jusqu'au 31.03 suivant.
//
//  LA RÈGLE : un report porte SON année. Quand le compte passe à une année
//  plus récente, le report de l'année quittée garde son année d'origine dans
//  `uebertragJahr` ; `uebertragGueltig` et `uebertragWirksam` le jugent sur
//  cette année-là, donc il reste mort. Sa valeur reste écrite (rien ne se
//  cache), le retour à l'année d'origine lui rend sa place (réversible), et un
//  report NEUF saisi à la fiche appartient à l'année du compte (la marque tombe).
//  Fichier NEUF : logic.js et repository.js sont cités par numéro de ligne.
// ============================================================

/** L'année sur laquelle se juge le report d'un compte. */
export const uebertragJahrVon = (k) => +((k && k.uebertragJahr) || 0) || +((k && k.jahr) || 0) || 0;

/** Les champs du report après une bascule de `k` vers `ziel` (objet à étaler). */
export function uebertragNachBascule(k, ziel) {
  const von = +((k && k.jahr) || 0);
  if (!(von > 0) || !(+ziel > 0) || +ziel === von) return {};
  const herkunft = +(k.uebertragJahr || 0) || von;
  if (+ziel === herkunft) return { uebertragJahr: null };            // retour à l'année du report : il redevient le sien
  if (+ziel > herkunft && +k.uebertrag > 0) return { uebertragJahr: herkunft };   // l'année quittée garde son report, échu
  return {};
}

/** À la fiche (`urlaubSpeichern`) : la marque suit la bascule, et tombe quand
 *  le report écrit n'est plus celui de l'année d'origine (une saisie neuve). */
export function uebertragJahrFeld(bisher, ueb, uebertragNeu) {
  const quelle = ueb && ueb.uebernommen ? ueb.konto : bisher;
  if (!quelle || !("uebertragJahr" in quelle)) return {};
  if (!quelle.uebertragJahr) return { uebertragJahr: null };
  return +uebertragNeu === +((bisher && bisher.uebertrag) || 0) ? { uebertragJahr: quelle.uebertragJahr } : { uebertragJahr: null };
}
