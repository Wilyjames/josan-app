// PLANSPIEL-FASSUNG, DIRECT — les clés que lisent les modules du `kern.js` de la page. La page n'a pas la carte des clés : sans cette liste, une correction
// allumée dans l'app (lit, matériel, places comptés deux fois …) serait éteinte dans la page, et les deux donneraient un autre plan pour la même semaine.
// Le Bauer « kern » en transporte les valeurs dans Z_kern.welt.schalter ; lesen-seite.js les pose. Le banc kern-seite.test.js relit les fichiers bâtis : une clé oubliée = rouge.
export const KERN_SCHALTER = Object.freeze([
  'fix:klartext_1223',
  'concept:v2_befund_l2_1218', 'concept:v2_ereignisse_r10_1218', 'concept:v2_identitaet_1222', 'concept:v2_perf_1219', 'concept:v2_personal_1216', 'concept:v2_wochen_ordnung_1219',
  'css:v2_titel_normal_1222', 'css:v2_titel_normal_ma_1222', 'css:v2_ueberschriften_1222',
  'fix:bestand_ungelesen_1219', 'fix:dates_berlin_cache_1220', 'fix:datum_jjjj_1222', 'fix:n91_euro_texte_1220', 'fix:profilziel_wirkt_1223', 'fix:v2_bett_doppelabzug_1222', 'fix:v2_fahrzeug_kette_1223', 'fix:v2_fahrzeug_plaetze_1222', 'fix:v2_fermeture_1219',
  'fix:v2_material_doppelabzug_1222', 'fix:v2_material_transfer_1222', 'fix:v2_panne_je_fahrzeug_1219', 'fix:v2_teilbar_regel_1219',
  'funktion.sipo_425', 'plan.sperre_serveur', 'plansperre.haupt_1223', 'plansperre.je_funktion',   // qui le serveur refuse : sans elles, la page proposerait des personnes bloquées
  'hotfix:abdeckung_1214', 'hotfix:uhrzeit_lesen_1215', 'josan:zwilling_eins_1223', 'leerstand:eine_regel', 'lohn:minuten_seit_basis_berlin', 'planung:tag_mit_personen_sichtbar_1119', 'planspiel:plan_konzept_1222',
  'zwilling:dossier_1225',   // JUMEAU-1 : wer weder Funktion noch Titel hat, springt nicht ein (simkern/ohneFunktion1225.js)
  'standardwerte:rechnen_1223',   // C2-EINSTELLEN W8 : prix et minimum du dépôt
  'unterkunft:miete_anteilig', 'verwaltung:av02_bestandsschutz_erneuerung', 'verwaltung:pruefung_nach_aenderung',
  'perf:start_lesen_1223', 'perf:start_nach_laden', 'perf:profil_merken_5min', 'perf:akte_nur_mit_recht',
  'fix:fahrzeug_ohne_tuev_datum_1224',   // Zug 39: ein Fahrzeug ohne TÜV-Datum wird nicht vorgeschlagen; ohne den Schalter hier schlüge die Stadt es weiter vor
])
// Une règle qui vaut toujours dans la page, même quand l'app ne l'a pas encore allumée : un véhicule sert un engagement par instant.
export const KERN_IMMER = Object.freeze({ 'fix:v2_fahrzeug_kette_1223': 'an' })
/** La carte de l'app réduite à ces clés (les absentes restent absentes : éteintes). */
export const kernSchalter = (karte) => Object.fromEntries(KERN_SCHALTER.filter((k) => karte && karte[k] != null).map((k) => [k, karte[k]]))
