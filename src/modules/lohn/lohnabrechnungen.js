// ============================================================
//  P12 (train 40, couloir paie) — « Abgelegte Abrechnungen » : le groupement des
//  Lohnabrechnungen, en fonction PURE. Source : m2/zero-p098-3-lohn-gruppe-1111 @a3f63c7349,
//  réécrite pour suivre À L'IDENTIQUE le code en ligne d'App.jsx du gel 39 (056-1 / P098-3,
//  l.13880–13926) : l'appel d'App.jsx (au 41, une ligne remplacée) ne change rien à l'écran.
//    · la clé du groupe reste l'identifiant (`l.maId || l.name`) ;
//    · le TITRE et le FILTRE lisent le nom de la fiche Stammdaten (`m.id === clé`), sinon le
//      nom porté par la première fiche de paie, sinon la clé ;
//    · groupes triés par titre (localeCompare), fiches du mois le plus récent au plus ancien.
//  Ne modifie ni la liste ni les fiches. Une entrée vide rend [].
// ============================================================

/**
 * @param {Array<{id, maId?, name?, monat?}>} lohn  fiches de paie déposées
 * @param {Array<{id, name?}>} mitarbeiter          Stammdaten
 * @param {string} suche                            texte de recherche (vide = tout)
 * @returns {Array<{key: string, titel: string, liste: Array}>}
 */
export function lohnabrechnungenGruppen(lohn, mitarbeiter, suche = "") {
  const mas = Array.isArray(mitarbeiter) ? mitarbeiter : [];
  const kopfName = (k, list) => (mas.find((m) => m && m.id === k) || {}).name || (list[0] && list[0].name) || k;
  const grouped = {};
  for (const l of Array.isArray(lohn) ? lohn : []) {
    if (!l) continue;
    const k = l.maId || l.name;
    (grouped[k] = grouped[k] || []).push(l);
  }
  const q = suche == null ? "" : String(suche);
  const passt = (n) => !q || String(n || "").toLowerCase().includes(q.toLowerCase());
  return Object.entries(grouped)
    .filter(([k, list]) => passt(kopfName(k, list)))
    .sort(([a, la], [b, lb]) => kopfName(a, la).localeCompare(kopfName(b, lb)))
    .map(([key, list]) => ({ key, titel: kopfName(key, list), liste: [...list].sort((a, b) => String(b.monat || "").localeCompare(String(a.monat || ""))) }));
}
