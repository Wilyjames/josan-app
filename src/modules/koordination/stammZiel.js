// ============================================================
//  M1.ba-02 · VT2609 #26 (11.11.2026) — LA LIGNE DU COCKPIT VISE LA PERSONNE.
//
//  Règle (2) de le propriétaire (04.09.2026, audit C-17) : « ligne par Mitarbeiter :
//  nom, fonction, heures nettes, note → le profil complet du Mitarbeiter ».
//  La ligne n'envoyait que le nom de vue (`oeffne("stamm")`) : les Stammdaten
//  s'ouvraient sur la liste entière, jamais sur CETTE personne. Le but voyage
//  désormais avec la vue ; l'hôte (App.jsx, `goto`) le pose dans la recherche
//  des Stammdaten (FAUTE à A.u-app1). Un hôte qui ignore le second argument
//  ouvre la vue comme avant : rien ne casse.
// ============================================================
/** Les arguments de `oeffne` pour ouvrir le profil de `m` : `["stamm", { maId, name }]`. */
export function stammZielFuer(m) {
  const name = String((m && m.name) || "").trim();
  const maId = (m && m.id) || null;
  return name || maId ? ["stamm", { maId, name }] : ["stamm"];
}
