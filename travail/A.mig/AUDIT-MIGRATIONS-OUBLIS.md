# AUDIT — les migrations des branches « oubliées » (A.mig, 14.11.2026 04:52Z, lecture seule)

Source : travail/M4/OUBLIS-PAR-CONTENU.md (version 04:42Z) : 56 branches avec mig > 0, soit 170 fichiers de migration qui ne sont pas dans la prod git @86cba9abef sous le même contenu.
Méthode : pour chaque fichier, comparaison par contenu (blob git) avec la prod @86cba9abef et avec le 39 (a/train39b-1113 @536a7f2678), puis recoupement avec NUMEROS.md, E7-verdicts.md et AUDIT-TRAIN1-37.md.
Ce tableau ne juge que la PARTIE MIGRATION d'une branche. Le reste (fichiers d'app) revient aux trieurs (M5 : m1/, m2/, a/ ; M3 : m3/, coord/, le reste).

## Bilan
- **89 fichiers (A) : DÉJÀ POSÉS sous le même nom, mais la branche en porte une AUTRE version.** NE JAMAIS fusionner ces fichiers (règle : une migration posée ne se réécrit pas). Liste plus bas.
- **6 fichiers (B) : DÉJÀ POSÉS sous un autre numéro, contenu identique** (renumérotés au 37 ou au 38).
- **3 fichiers (C) : déjà dans le 39 sous un autre numéro, contenu identique.**
- **72 fichiers (D) : jamais posés sous ce contenu.** Détail par sujet ci-dessous. Une fois les doublons entre branches retirés : 52 noms de fichier.
  - 38 sont DÉJÀ couverts (une autre migration posée ou au 39 fait la même chose, ou plus récente), ou ABANDONNÉS par décision écrite.
  - 3 sont À REPRENDRE (programme d'après l'audit).
  - 2 posent une question de dérive staging/git.
  - Le reste est LAISSÉ, avec sa raison.

## D. Jamais posés — verdict par sujet
| fichier(s) | branche(s) | verdict | preuve |
|---|---|---|---|
| 20261027000400…001000 kvs_ist / verf / antraege / warueck / elkontrolle / fuelwk / tankbelegzuordnung | fix/w2-kv3 | DÉJÀ (remplacés) | la série posée 20261027020000…020700 (kvs_ist 020000, elkontrolle 020100, warueck 020200, verf 020400, fuelwk 020500, antraege 020700) ; tankbelegzuordnung : E7-verdicts A (remplacée, NE JAMAIS POSER) |
| 20261027040000 tankbeleg_zuordnung_nur_eigene | fix/w2-rls-tbz-2 | DÉJÀ (remplacée) | E7-verdicts A : NE JAMAIS POSER |
| 20261028050000 r32_feldprojektion_eigen_tuer | fix/r32-basis-gruen | DÉJÀ (couverte) | E7-verdicts A : 20261029180600 |
| 20261031099650 koll_rest_eintraege ; 099800 w1b_ma_projektion ; 110400 k4_k05_plan_schreiben ; 121000 k3_waechter_glocken_recht | fix/koll-rest, fix/w1b-ma-projektion, fix/cockpit-k4-k05…, fix/k3-waechter-server | DÉJÀ (remplacées) | E7-verdicts A : les poser écraserait des corps plus récents |
| 20261031110100 luecke_g20 ; 110210 k4_g28 | fix/luecken-dokumente, fix/luecken-aufgaben | DÉJÀ (couvertes) | E7-verdicts A : 20261109070000 / 20261109070100 |
| 20261031110200 k4_g24 (enum storniert) ; 141700 qcm_a5 | fix/luecken-aufgaben, feat/qcm-los-a2 | ABANDON (décision) | E7 : banc corbeille de a3-sql = condition de M4 …hbwx remplie (21:50Z) |
| 20261031110500 k4_k26 + 110700 qcm_k26_7d | fix/cockpit-k4-k26…, feat/qcm-nb1 | DÉJÀ AU 39 (repris) | 20261113432970 (OUI A.mig v2) |
| 20261031110800 qcm_k27_15b | feat/qcm-nb1 | DÉJÀ (couverte) | E7-verdicts A : 20261107132500 |
| 20261031110900 qcm_k27_6b | feat/qcm-nb1 | DÉJÀ AU 39 (repris) | 20261113432980 |
| 20261031142900 qcm_w1d1 | feat/qcm-los-b2 | DÉJÀ AU 39 (repris) | 20261113432990 |
| 20261031110600 k1_ma_schutz_kontotyp + 136600 k1_nach_sakra + 120300 k3_sakra (part ma_sitzung) | fix/ma-schutz-mitarbeiter, feat/sakra-ln-aendern | DÉJÀ AU 39 (repris) | 20261113433010 (OUI FINAL) ; la part « droit ln.sakra_aendern » de 120300 : ABANDON (droit sans lecteur, E7 D) |
| 20261031120100 k3_reparatur_freigabe_recht ; 131500 c2_ln_postfach_recht | fix/k3-reparatur-freigabe, feat/qcm-los-l2 | ABANDON (décision) | E7 D : droits sans lecteur (M4 …hbwx) |
| 20261031123100 k3_meine_dokumente | fix/k3-ma-dokumente | DÉJÀ AU 39 (repris) | 20261113433050 |
| 20261031123400 qcm_d12_backfill_nur_leere | feat/qcm-los-d2 | ABANDON (décision) | M4 …hbwx |
| 20261101570100 / 570150 zeile_c_blob_aus (+delta) ; 570200 zeile_d_freigabe_azk | feat/r3638-zeile-c, feat/r3638-zeile-d | LAISSÉ (hors train) | E7 C : changement d'architecture, liste M4 avec D8 ; à mettre au programme d'après l'audit, PAS en l'état |
| 20261103180395 s2_idle_in_transaction_timeout | audit/vorschlag-g4a-tote-tabellen | DÉJÀ (geste hors migration) | E1 v3 (a/mig-1111 @5893dce5b7) ; le fichier est dans supabase/vorschlaege/ exprès (AUD-BACK-G6-030) : NE JAMAIS le remettre en migration |
| 20261106150500 wa_ohne_schluessel (corps 67660d7a ; la variante 3521459c de coord/hotfix-schicht-x-mae est plus ancienne) | 11 branches coord/hotfix-schicht-*, coord/ma-erreichbarkeit*, coord/mae-*, coord/notif-a3 | REPRIS AU 39 (D5) | 20261113432940 (git mv, corps 67660d7a) — sur m1/ba-22-d5-39-1113, pas encore monté |
| 20261106150700 wa_ohne_umbenennen | 7 branches coord/* | REPRIS AU 39 (D5), PAS tel quel | 20261113432950 (redéfinit mitarbeiter_umbenennen depuis le corps 20261112418520) |
| 20261107135300 + 135400 t1 koordination garde | coord/koord-garde-t1, coord/gf-projekte-t25b | REPRIS AU 39 (D3) | 20261113432920 v2 (corps final de 135400, inclut 135300) |
| 20261107155100 lohn_mineurs_lohnfreigabe_ohne_brutto ; 190100 lohn_ouverts_ld7_freigabe_ohne_betrag | coord/lohn-mineurs, coord/lohn-ouverts | REPRIS (L-D7 v2) | 20261113433000 ld7_lohnfreigabe_brutto_recht (m4/r-paie-ld7-39-1113, OUI tient) — à confirmer par r-paie : 433000 couvre-t-elle les deux ? |
| 20261107157500 zf_m4_ist_zeiten_ma_direktschreiben_zu | coord/zf-mineurs | DÉJÀ (couverte) | AUDIT-TRAIN1-37 l.81 : 20261111420200 S-PAIE-07 (policies restrictives) + paie_spiegel_nur_server = ein |
| 20261108201000 kraftstoff_rueckzahlung_nur_genehmigt | coord/rueckzahlung-garde | DÉJÀ AU 39 (repris) | 20261113432930 |
| 20261108270900 waechter_uk_bedarf_berlin | coord/b-rouges-sondes | DÉRIVE À VÉRIFIER | en-tête : « posé en STAGING par A seul » ; pas dans la prod git ; _uk_js_berlin_tag en prod contient déjà « Europe/Berlin ». Question : la ligne est-elle dans schema_migrations du staging ? Si oui, une dérive staging ↔ dépôt à déclarer (pas de pose prod : changement de commentaire seulement, réponse inchangée) |
| 20261111404700 f94_gf_fuehrerschein_standard | a/l-f47-f94-1111 | **À REPRENDRE** (numéro neuf) | DÉFAUT RÉEL : prod rechte_katalog.standard de sonder.fuehrerschein_pflegen = {master,fuhrpark} (copie prod) alors que 20261111308000 (posée) donne le droit à geschaeftsfuehrung (DECISIONS-1111 n°30) → « Standard wiederherstellen » le lui reprendrait. Ajout seul au standard, aucun droit retiré. |
| 20261111429970 plan_woche_archivieren | a/u-app3-archiv-1112 | DÉJÀ (remplacée) | 20261112402100 t21_plan_woche_archivieren + 20261113432890 garde (posées) |
| 20261112401800 t18_sicherung (8cf5fe02) | a/t18-1112 | DÉJÀ (renumérotée, version suivante) | 20261113432690 (posée au 38, md5 696cbf22) |
| 20261112431200 m3_verlauf_seite_brut | a/w1-verlauf-lib-1112 | LAISSÉ (perf, côté client absent) | aucun appel à verlauf_seite_brut dans src de la prod ; revient avec le lot perf client, sous un numéro neuf (431200 est dans la réserve M2) |
| 20261112431340 t38_tabellen_klassen | a/chef-uniques-t38-klassen-1112 | DÉJÀ (couverte) + NUMÉRO EN COLLISION | classes audit_kette / pruefer_zugang = system déjà en prod (432340) ; 431340 est le numéro de ketten-500 (posée) : NE JAMAIS POSER |
| 20261113433070 … 433110 (D8) | a/d8-1114 | 433070 et 433080 POSÉES en prod (03:24Z, 04:44Z) mais ABSENTES de la prod git @86cba9abef ; 433090 v2, 433100, 433110 prêtes, HALTE | **DÉRIVE git ↔ prod** : la prochaine mise à jour du git de la prod doit porter 433070 + 433080 (a/d8-1114) |

## Points pour le programme (M4)
1. **F94 (À REPRENDRE)** : une migration d'ajout seul au standard du catalogue. C'est un défaut réel sur l'écran des droits.
2. **Dérive git ↔ prod** : 433070 et 433080 sont posées en prod mais absentes du git de la prod.
3. **Dérive staging** à vérifier : 20261108270900 (et, si E3 est joué un jour, les 2 tables de sauvegarde).
4. **Reprises du 39 encore sur leurs branches** (normal avant le gel, à monter quand la HALTE est levée) : 432940 et 432950 (D5, m1/ba-22-d5-39-1113), 432970 à 432990 (E7), 433000 (L-D7), 433010, 433050. Aucune n'est encore dans a/train39b @536a7f2678.
5. **L-D7** : 433000 couvre-t-elle 155100 ET 190100 ? r-paie doit confirmer.
6. **zeile_c/d** : un lot d'architecture, à décider. Pas en l'état.
7. Les 89 fichiers (A) et les fichiers « remplacés » : aucune branche ne doit les fusionner. Le trieur d'une branche qui les porte écrit « DÉJÀ (migration posée, version de branche ignorée) » pour la partie migration.

## A. Déjà posés sous le même nom, version de branche différente (89 fichiers, 28 noms)
- 20261024120000_sim5_teamleiter_nur_lesen_standard.sql (27 branches)
- 20261106120500_droits_fuites_b2_verwaltung_medizin.sql (7 branches)
- 20261106120400_droits_fuites_team_kontakte.sql (7 branches)
- 20261106120300_droits_fuites_ma_dokumente_meta.sql (7 branches)
- 20261106120100_droits_fuites_glocke_zurueckziehen.sql (7 branches)
- 20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql (7 branches)
- 20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql (4 branches)
- 20261107120000_notif_gelesen_sonnt_nicht.sql (2 branches)
- 20261030400100_ext33_s03_schreib_quittung.sql (2 branches)
- 20261112431120_m2_t38_r16_pruefer_zugang.sql (1 branches)
- 20261112431110_m2_t38_r10_audit_kette.sql (1 branches)
- 20261111107000_lot_g_nummer_ziehen.sql (1 branches)
- 20261111104000_lot_d_feld_merge_kern.sql (1 branches)
- 20261108209810_pj02_nachtraege_schreiben_nachtrag.sql (1 branches)
- 20261108209800_gf03_koordination_zuweisen_qm.sql (1 branches)
- 20261106150400_dispoteam_dispomsgs_garde.sql (1 branches)
- 20261106150100_dispoteam_gruppe.sql (1 branches)
- 20261106120600_lauf4_bestaetigung_erinnerung.sql (1 branches)
- 20261104060000_audit_g4a_relationale_kopien_obsolet.sql (1 branches)
- 20261103171100_lotb_dokumente_blob_nachzug.sql (1 branches)
- 20261103171000_lotb_dokumente_kopf_je_fiche.sql (1 branches)
- 20261028030300_w4_qm_alles_lesend.sql (1 branches)
- 20261028030000_w4_rechte_einheit.sql (1 branches)
- 20261028020400_r32_feldprojektion_stammdaten.sql (1 branches)
- 20261027040800_app_state_gesundheit_dateien_scharf.sql (1 branches)
- 20261027040700_app_state_gesundheit_dateien.sql (1 branches)
- 20261027000200_kvs_unterkunft_entscheidungen.sql (1 branches)
- 20260912160000_ln_und_rechnungen_prozesstabellen.sql (1 branches)

## B / C. Même contenu, autre numéro
- B (posés) : 402170 → 432310 ; 418410 → 432230 ; 418450 → 432320 ; 418460 → 432240 (a/chef-uniques-t38-klassen-1112) ; 20261027110000 → 20261028040000 (fix/stundenkonto-vertrag) ; 20261027040000_w4 → 20261027035900 (fix/w4-rls-gesundheit).
- C (au 39) : 418470 → 432760 ; 431250 → 432730 ; 431260 → 432740.
