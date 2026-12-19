// ============================================================
//  C2-ECHT-13-19 (I158c, compte 2, 19.12.2026) — l'outil commun des bancs « vraies données » §13.1 → §19.3.
//  Règle C1 (incident 04:50Z) : une exigence n'est « getestet » que si un banc vert joue les VRAIES données — la clé
//  concept:v2_echte_daten_1217 posée à « an » (une CHAÎNE) et la valeur réelle simulée DANS LE LECTEUR (jamais dans la
//  Kopie). Ce fichier ne contient aucun test : il juge un rendu (texte + nombre de nœuds [data-v2-kopie]).
//  Chemins de paie : aucun n'est importé ni lu ici.
// ============================================================
export const ECHTE_DATEN = "concept:v2_echte_daten_1217";

/** Nombre de nœuds marqués data-v2-kopie dans un HTML statique. */
export const kopieImHtml = (html) => (String(html).match(/data-v2-kopie=/g) || []).length;
/** Nombre de nœuds marqués data-v2-kopie dans un arbre du mini-rendu (mod-1111-mini : r.finde). */
export const kopieImBaum = (r) => r.finde((k) => !!k && !!k.props && Object.prototype.hasOwnProperty.call(k.props, "data-v2-kopie")).length;

/**
 * Le juge « vraies données ». → liste des fautes (vide = vert).
 *  · echt : chaque valeur de `zeigt` est à l'écran, aucune de `nie` (les valeurs de la Kopie), 0 [data-v2-kopie] ;
 *  · fehlt : « nicht gelesen » (ou `leer`) est à l'écran, 0 [data-v2-kopie], aucune valeur de `nie`.
 */
export function echtPruefen({ text, kopie }, { zeigt = [], nie = [], leer = null } = {}) {
  const f = [];
  if (kopie !== 0) f.push(`${kopie} nœud(s) [data-v2-kopie]`);
  for (const z of zeigt) if (!String(text).includes(z)) f.push(`valeur réelle absente : « ${z} »`);
  for (const n of nie) if (String(text).includes(n)) f.push(`valeur de la Kopie affichée : « ${n} »`);
  if (leer != null && !String(text).includes(leer)) f.push(`« ${leer} » absent`);
  if (/\b(undefined|null|NaN)\b|Invalid Date|\[object Object\]/.test(String(text))) f.push("donnée manquante affichée brute");
  return f;
}

/** Texte visible d'un HTML statique (balises et <style> retirés). */
export const htmlText = (html) => String(html).replace(/<style[^>]*>[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim();
