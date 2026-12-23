// PLANSPIEL-FASSUNG, DIRECT — les clés que lisent les modules du `kern.js` de la page. La page n'a pas la carte des clés : sans cette liste, une correction
// allumée dans l'app (lit, matériel, places comptés deux fois …) serait éteinte dans la page, et les deux donneraient un autre plan pour la même semaine.
// Le Bauer « kern » en transporte les valeurs dans Z_kern.welt.schalter ; lesen-seite.js les pose. Le banc kern-seite.test.js relit les fichiers bâtis : une clé oubliée = rouge.
export const KERN_SCHALTER = Object.freeze([
  'concept:v2_befund_l2_1218', 'concept:v2_ereignisse_r10_1218', 'concept:v2_identitaet_1222', 'concept:v2_perf_1219', 'concept:v2_personal_1216', 'concept:v2_wochen_ordnung_1219',
  'css:v2_titel_normal_1222', 'css:v2_titel_normal_ma_1222', 'css:v2_ueberschriften_1222',   // la troisième vient de lib/titelV2_1222.js (h96k), bâti dans la page avec les deux autres
  'fix:bestand_ungelesen_1219', 'fix:dates_berlin_cache_1220', 'fix:datum_jjjj_1222', 'fix:n91_euro_texte_1220', 'fix:v2_bett_doppelabzug_1222', 'fix:v2_fahrzeug_kette_1223', 'fix:v2_fahrzeug_plaetze_1222', 'fix:v2_fermeture_1219',
  'fix:v2_material_doppelabzug_1222', 'fix:v2_material_transfer_1222', 'fix:v2_panne_je_fahrzeug_1219', 'fix:v2_teilbar_regel_1219',
  'funktion.sipo_425', 'plan.sperre_serveur', 'plansperre.haupt_1223', 'plansperre.je_funktion',   // qui le serveur refuse : sans elles, la page proposerait des personnes bloquées
  'hotfix:abdeckung_1214', 'hotfix:uhrzeit_lesen_1215', 'josan:zwilling_eins_1223', 'leerstand:eine_regel', 'lohn:minuten_seit_basis_berlin', 'planung:tag_mit_personen_sichtbar_1119', 'planspiel:plan_konzept_1222',
  'unterkunft:miete_anteilig', 'verwaltung:av02_bestandsschutz_erneuerung', 'verwaltung:pruefung_nach_aenderung',
  'zwilling:entscheidungen_einsatzleitung_1223', 'zwilling:nach_planspiel_1223',   // lues par roles.js, zustand.js et leurs voisins, bâtis dans la page : même réponse que l'app, éteintes tant qu'elle les tient éteintes
])
// Une règle qui vaut toujours dans la page, même quand l'app ne l'a pas encore allumée : un véhicule sert un engagement par instant.
export const KERN_IMMER = Object.freeze({ 'fix:v2_fahrzeug_kette_1223': 'an' })
/** La carte de l'app réduite à ces clés (les absentes restent absentes : éteintes). */
export const kernSchalter = (karte) => Object.fromEntries(KERN_SCHALTER.filter((k) => karte && karte[k] != null).map((k) => [k, karte[k]]))
