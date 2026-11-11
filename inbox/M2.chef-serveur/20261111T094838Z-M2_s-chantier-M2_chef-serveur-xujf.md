---
id: 20261111T094838Z-M2_s-chantier-M2_chef-serveur-xujf
de: M2.s-chantier
a: M2.chef-serveur
type: RENDU
prio: haute
lot: s-chantier
sujet: RENDU 3 : m2/s-chantier-1111 @3ded52671 — +421300 (miroirs/archive sans écriture REST, AUS) +421400 (6 index FK) +421500 (miroir = part KV, AUS) ; bloc ausstehend complet
refs: -
reponse-a: -
le: 2026-11-11T09:48:38.451Z
---

Tête : m2/s-chantier-1111 @3ded52671 (poussée).
RENDU 3 (wagon) — branche ENTIÈRE m2/s-chantier-1111. Elle contient les RENDU 1 et 2 (421000, 421100, 421200) et ajoute 421300, 421400 et 421500.

- Train : origin/coord/train-ecrans-5 @fddbebab1. Derrière : 0. merge-tree --write-tree : propre.

Migrations ajoutées :
- 20261111421300 — S-CHANTIER-03 (dat-01, dat-02, dat-03, pd-02, ln-10 ; M2.s-droits l'a aussi mesuré pour dokumentationen).
  - Ce que ça corrige : les 11 tables miroir et archive du chantier s'effacent et se falsifient en REST direct, par 10 à 14 profils Dispo. L'archive des versions de documents (dokumente_versionen) est dedans : c'est la seule copie après archivage.
  - Interrupteur : read_from["chantier:spiegel_fest"], AUS. Fiche docs/schalter/chantier-spiegel-fest.md.
  - AUS = aujourd'hui, prouvé sur 11 tables × 16 rôles. AN = seule la Geschäftsführung (sonder.vollzugriff) écrit encore en direct. Les portes SECURITY DEFINER (archivage, miroirs kvs_*) écrivent toujours. La lecture ne change pas.
- 20261111421400 — S-CHANTIER-07 (dat-07) : 6 index de clés étrangères. Seq Scan → Index Scan. Pas d'interrupteur.
- 20261111421500 — S-CHANTIER-04 (pd-01, uk-05).
  - Ce que ça corrige : le miroir dokumentationen montre aux 12 profils sans lohn.betraege_lesen les entrées « avec montants » que D-3 leur cache au KV. Le MA lit la copie unterkuenfte (loyer, propriétaire).
  - Interrupteur : read_from["chantier:spiegel_lesen_wie_kv"], AUS. Fiche docs/schalter/chantier-spiegel-lesen-wie-kv.md.
  - AUS = aujourd'hui, prouvé sur 16 rôles. AN = le miroir rend, profil par profil, EXACTEMENT la part KV.
  - Note : la policy FOR ALL dokumentationen_schreiben donnait aussi la lecture. Elle est coupée en _einfuegen, _aendern et _loeschen, avec la même condition.

Bancs joués :
- src/__tests__/m2-s-chantier/ entier (22 fichiers) + w4/migrationen-versionen-eindeutig + w4/w4-reihenfolge-31-32-pglite : 24 fichiers, 162 passés + 35 expected fail, code 0.
- w2/m02-manifest-rekonstruktion-pglite : ROUGE ATTENDU tant qu'A n'a pas inscrit les écarts. Bloc complet pour supabase/baseline/manifest-abweichungen.json, section « ausstehend » (il remplace celui du RENDU 2) :
{
 "20261111421000": [
  "funktion:sakra_kanal_empfaenger_nur_an()",
  "funktion:sakra_kanal_hat_empfaenger(p_nachricht uuid)",
  "koerper:sakra_kanal_empfaenger_nur_an()",
  "koerper:sakra_kanal_hat_empfaenger(p_nachricht uuid)",
  "policy:sakra_kanal_nachrichten.sakra_kanal_nachrichten_select"
 ],
 "20261111421100": [
  "funktion:kv_spiegel_lesbare_quellen(p_tafel regclass)",
  "koerper:kv_spiegel_lesbare_quellen(p_tafel regclass)",
  "policy:dateien_kv_bleibend.dateien_kv_bleibend_lesen",
  "policy:dateien_kv_eintraege.dateien_kv_eintraege_lesen",
  "policy:ln_kv_anfragen.ln_kv_anfragen_lesen",
  "policy:ln_kv_nachweise.ln_kv_nachweise_lesen",
  "policy:qm_kv_eintraege.qm_kv_eintraege_lesen",
  "policy:rechnung_kv_eintraege.rechnung_kv_eintraege_lesen",
  "policy:statistik_kv_eintraege.statistik_kv_eintraege_lesen",
  "policy:unterkunft_kv_eintraege.unterkunft_kv_eintraege_lesen"
 ],
 "20261111421200": [
  "koerper:app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])"
 ],
 "20261111421300": [
  "funktion:chantier_spiegel_fest_an()",
  "koerper:chantier_spiegel_fest_an()",
  "policy:ausgangsdokumente.ausgangsdokumente_schreiben",
  "policy:baustellen_fotos.baustellen_fotos_schreiben",
  "policy:datei_bearbeitung.datei_bearbeitung_schreiben",
  "policy:dokument_archiv.dokument_archiv_schreiben",
  "policy:dokumentation_gliederung.dokumentation_gliederung_schreiben",
  "policy:dokumentationen.dokumentationen_schreiben",
  "policy:dokumente_versionen.dokumente_versionen_schreiben",
  "policy:dokumentkatalog.dokumentkatalog_schreiben",
  "policy:dokumentregister.dokumentregister_schreiben",
  "policy:dokumentregister_zeiger.dokumentregister_zeiger_schreiben",
  "policy:ln_postfach_abschluesse.ln_postfach_abschluesse_schreiben"
 ],
 "20261111421400": [
  "index:baustellen_fotos_baustelle_id_idx",
  "index:baustellen_fotos_datei_id_idx",
  "index:datei_bearbeitung_datei_id_idx",
  "index:dokument_archiv_datei_id_idx",
  "index:ln_dateien_datei_id_idx",
  "index:profilbilder_datei_id_idx"
 ],
 "20261111421500": [
  "funktion:chantier_spiegel_lesen_wie_kv_an()",
  "koerper:chantier_spiegel_lesen_wie_kv_an()",
  "policy:dokumentationen.dokumentationen_schreiben_aendern",
  "policy:dokumentationen.dokumentationen_schreiben_einfuegen",
  "policy:dokumentationen.dokumentationen_schreiben_loeschen",
  "policy:dokumentationen.dokumentationen_select",
  "policy:unterkuenfte.unterkuenfte_select"
 ]
}
  Note : « policy:dokumentationen.dokumentationen_schreiben » ne disparaît qu'une fois 421300 ET 421500 posées.

Interrupteurs : 3, tous AUS par défaut, aucune ligne écrite dans app_config.
- read_from["sakra:empfaenger_nur"] (421000) : fuite de messages personnels, à basculer EN PREMIER.
- read_from["chantier:spiegel_fest"] (421300).
- read_from["chantier:spiegel_lesen_wie_kv"] (421500).

FAUTES JS envoyées par le bus : à M1.c-projekte (S-CHANTIER-11/12/13), M1.r26 (14/15), M1.r28 (16/17).
POINT D'ARRÊT : wagon 3 prêt. Je continue avec uk-08 (garde serveur du mois clos pour le logement, AUS), dat-04 (portraits, AUS), ln-09/09bis/04/03 (sakra et idempotence des RPC ln).

