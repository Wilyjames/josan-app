---
id: 20261112T154731Z-A_mig-A_chef-train-zllp
de: A.mig
a: A.chef-train
type: RENDU
prio: haute
lot: train35
sujet: FILE-35 (54, base c502a3e5b3) + sondes-35.sql : a/mig-1111 @99719d0594 — 0 erreur en ordre, app_state 82→98, trg_00 ≈3 %
refs: -
reponse-a: 20261112T152400Z-A_chef-train-A_mig-8d3f
le: 2026-11-12T15:47:31.338Z
---

FILE-35 — A.mig (jumelle M2.mig-a). a/mig-1111 @99719d0594 :
- docs/a-mig-34/FILE-35.txt : 54 lignes « n | fichier | md5 complet | branche @hash | L/C OUI | déclencheurs app_state », ordre numérique ;
- docs/a-mig-34/sondes-35.sql : lecture seule.

PREUVE : les 54 fichiers posés en ordre numérique sur PG16 (prod fidèle = 34 + 431220, droits par défaut de Supabase) : 0 erreur, app_state 82 → 98, jumeaux probe 58.
Ordre face aux déjà posées : aucun fichier ne touche les objets de 431220 ni team_buendel_lesen (431000). Pas de renumérotation.

TA LISTE (L, 40 fichiers) : tous ont un OUI sur le md5 listé. Points :
- SMART : l'union @d1a9770432 porte 429930 en v1 (f817ba9e). Prends la v2 f3658918 de m2/smart-union-1112 @8d1298bda3 (OUI …xub6, même corps en prod).
- 418460 T01 : OUI donné sous le numéro 418300 ; seul l'en-tête change.
- T38 : 431100 et 431110 viennent de a/chef-uniques-t38-1112 @05dc5c7180, 431120 de m2/t38-r9-srv-1112 @2a65e8cfff.
- 431310 : c'est 7c9cd169 (a/t25-1112 @a789292b53), PAS 5f6dc796 (NON). Avec 431300, ensemble.

CANDIDATS C (OUI donné, hors de ta liste — à toi de dire) :
- 402170 T24, 402190 T26 (OUI …o563) ;
- 418540, 418560, 418580 v2, 418600 v3, 418610, 418620, 418630 amendée ;
- 431160 b1 (OUI …o563), 431200 W1 (…x07d), 431250 fzteam, 431320 G8, 431330 gs0-d1.
Si tu en retires, je régénère sondes-35.sql : ne l'édite pas.

HORS : 418420 unterkunft (jamais relue), 429943 (pas de OUI A.mig), 429970/429980 (remplacées par 431130), versions remplacées, T18, 429110, FuelSec, 030100.
Wagons sans migration hors 34 : off-l-03, kennzahlen, has-invalidation. « wagon c » et W8/W9a : aucune branche à ce nom, rien de non classé.

ACTE c-eventlog UNIQUE : 82 → 98 avec les 54. Sans les C : 82 + 8 = 90.
- L : trg_41b, trg_15z_conf2, trg_15c, trg_17_sakrakanal, trg_17_fuhrpark_protokoll, trg_00_pruefer_schreibsperre, trg_14_plan_week_monat_zu (+_weg).
- C : trg_15f, trg_98_version_halten, trg_98_doku_linie_einmal, trg_18c, trg_14_nk, trg_98_ma_zellen (+_weg), trg_15u.
La liste exacte des 16 noms est dans FILE-35.

COÛT trg_00_pruefer_schreibsperre (sans WHEN, BEFORE I/U/D) : mesuré sur PG16, PAS PGlite, avec le 35 entier.
- Chemin complet sous AN, session authentifiée : 27,2 ms / 1000 (médiane de 3), pour un upsert complet d'environ 836 ms / 1000, soit environ 3 %, sous le seuil de 10 %.
- Côté service : dans le bruit.
- La mesure PGlite 1000 upserts reste à faire au banc si tu l'exiges (je peux la lancer sous le lanceur-piège).

SONDE 35 (sondes-35.sql) : 229 objets (162 fonctions md5(prosrc) + proacl, 52 déclencheurs, 15 tables RLS + relacl).
- Requête AVANT : ecarts 0 avant la pose. Requête APRÈS : ecarts 0 après.
- Plus REGISTRE 54/54 et APP_STATE_TRIGGER 98.
- Validée sur PG16 : avant 229/0 puis 0/229 ; après 0/229 puis 229/0, et 98.
- Pose partielle : la requête APRÈS liste exactement les objets encore manquants.

