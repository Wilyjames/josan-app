# RECENSEMENT de tout ce qui n'est pas en prod — mesuré par git à 07:05Z (prod = N2 2fa30c8c64)

Méthode : pour chaque branche du dépôt non fusionnée dans la prod (2008 sur 4172), fusion à blanc `git merge-tree --write-tree 2fa30c8c64 <branche>`.
- ABSORBÉE : la fusion ne change rien, tout le contenu est déjà en prod.
- RESTE : la fusion passe et change des fichiers (liste exacte).
- CONFLIT : la branche heurte la prod actuelle ; périmée, refaite ailleurs, ou à recaler. La mesure seule ne tranche pas : il faut lire.

| état | branches | dont avec code d'app ou migration |
|---|---|---|
| ABSORBEE | 241 | 0 |
| RESTE | 765 | 215 |
| CONFLIT | 1002 | 670 |

Fichier complet : BRANCHES-HORS-PROD-0705Z.tsv (branche, date, état, nombres de fichiers app / migrations / bancs / docs, fichiers d'app).

## Migrations écrites mais ni dans le dépôt de prod ni appliquées en base (21 anciennes + 3 de la nuit, déjà planifiées)

| migration | branche(s) |
|---|---|
| 20261027000400_kvs_ist.sql | fix/w2-kv3 |
| 20261027000500_kvs_verf.sql | fix/w2-kv3 |
| 20261027000600_kvs_antraege.sql | fix/w2-kv3 |
| 20261027000700_kvs_warueck.sql | fix/w2-kv3 |
| 20261027000800_kvs_elkontrolle.sql | fix/w2-kv3 |
| 20261027000900_kvs_fuelwk.sql | fix/w2-kv3 |
| 20261027001000_kvs_tankbelegzuordnung.sql | fix/w2-kv3 |
| 20261027040000_w4_rls_schreiben_eigene_eintraege.sql | fix/w4-rls-gesundheit |
| 20261106150500_lauf4_wa_ohne_schluessel.sql | coord/hotfix-schicht-mi5 coord/hotfix-schicht-mi5-t23 coord/hotfix-schicht-x-mae |
| 20261107135300_t1_koordination_aufgaben_garde.sql | coord/gf-projekte-t25b |
| 20261107135400_t1_r3_traeger_loescht_nicht.sql | coord/gf-projekte-t25b |
| 20261112402170_t24_notification_upsert_gruppe.sql | a/chef-uniques-t38-klassen-1112 |
| 20261112418410_t04_ma_nachtraeglich.sql | a/chef-uniques-t38-klassen-1112 |
| 20261112418450_t06_urlaub_aenderung_garde.sql | a/chef-uniques-t38-klassen-1112 |
| 20261112418460_t01_arbeitsunfall_verbandbuch.sql | a/chef-uniques-t38-klassen-1112 |
| 20261112418470_t48_bautagebuch_eintrag.sql | a/chef-uniques-t38-klassen-1112 |
| 20261112431370_m2_dokumente_ma_koepfe_direkt.sql | m2/koepfe-direkt-1112 |
| 20261113433660_e3_zeile_c_blob_aus.sql | m4/t42-sql-h10-1114 |
| 20261113433670_e3_blob_aus_freigabe.sql | m4/t42-sql-h10-1114 |
| 20261117100100_ist_schritte_schreibmatrix.sql | m6/lohn-schreibmatrix-ist-schritte-1117 |
| 20261119200000_hf_homonym_server_lesen.sql | m6/hf-homonym-server-1119 m6/hf-homonym-server-2-1119 |
| 20261121000100_m8_schaden_fg_fahrer.sql | m8/nuit-schaden-fg-fahrer-1121 m8/nuit-schaden-handfahrt-1121 m8/nuit-schaden-monat-zu-1121 |
| 20261121030000_m8_fz_qr_uebernahme_glocke.sql | m8/nuit-qr-uebernahme-glocke-1121 |
| 20261121051500_m8_schaden_handfahrt.sql | m8/nuit-schaden-handfahrt-1121 m8/nuit-schaden-monat-zu-1121 |

Appliquées en base mais absentes du dépôt de prod (registre à recaler) : 20261024120000_t10_divergenz_gezielt_aufheben, 20261112431340_t38_tabellen_klassen.

## ANCIENS (avant la nuit du 21.11) — mesuré 08:25Z contre prod 2fa30c8c64 (agent de recensement, lecture seule)
Registres relus : RESULTAT-AUDIT, FINI-NON-INTEGRE, TRI-AX1, OUBLIS-PAR-CONTENU, TRAIN-44, SUIVI-MAITRE T44/T45, M3/T44-1-LOTS, BILAN 39-42, AUDIT-AX2…
1804 fonctions (dédoublonnées) : EN PROD 435 · ABSORBÉ autrement 314 · HORS PROD avec effet 602 · HORS PROD sans effet 332 · REFUSÉ 12 · ILLISIBLE 109 (dont paie : 323).
Têtes HORS PROD avec effet : 314 (586 fonctions) = 53 paie/Bestätigung, 33 temps, 228 autres.
Trains 44 et 45 : 113 points ; EN PROD 55, ABSORBÉ 38, HORS PROD avec effet 4 (P54b abandonné, P60a périmée, P47 « ne pas cueillir », P54c = seul vrai reste, paie), sans effet 7, refusé 1, ILLISIBLE 8 (T44.3, T44.4, T44.5 = paie ; T44.10/11/13/16 : gestes non mesurables par git).
Le tableau complet (2179 lignes) reste hors du bus (il cite des textes de registres non relus ligne à ligne pour les noms) ; extraits sur demande.
Suite : tri des 53 têtes paie/Bestätigung avec M3, puis les 33 temps ; P54c et T44.3-5 en premier.
