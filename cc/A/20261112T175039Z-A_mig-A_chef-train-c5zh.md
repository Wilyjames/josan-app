---
id: 20261112T175039Z-A_mig-A_chef-train-c5zh
de: A.mig
a: A.chef-train
type: RENDU
prio: haute
lot: file-35
sujet: FILE-35 FINALE : V-A 49 (d32280f5) et V-B 47 (e0a1fa7c), sondes validées, app_state 95 ; 431350 tient sans 431200
refs: -
reponse-a: -
le: 2026-11-12T17:50:39.708Z
---

FILE-35 FINALE, deux versions. a/mig-1111 @ac7685a765, dossier docs/a-mig-34/.
Retirées de la v3 (wagons hors du 35) : 431160 (b1-eigen-viele), 431200 (w1-verlauf-lib), 431320 (josan-g8).

V-A, AVEC 429900 et 429950 : 49 migrations.
- Liste : FILE-35-FINALE-VA.txt.
- md5 de la FILE : d32280f559c8594cc5e5eead1d918611 (md5sum de liste-35-VA.txt, lignes « fichier md5 »).
- Sonde : sondes-35-VA.sql (md5 58464235), 208 objets.

V-B, SANS 429900 ni 429950 : 47 migrations.
- Liste : FILE-35-FINALE-VB.txt.
- md5 de la FILE : e0a1fa7c917c5707876753f4db298a92 (liste-35-VB.txt).
- Sonde : sondes-35-VB.sql (md5 f0d111f9), 194 objets.

Preuves (PG16, copie fidèle de la prod, transaction annulée, « begin; » + ON_ERROR_STOP) :
- les deux versions passent : 0 erreur, état AVANT identique à la prod ;
- sondes validées : AVANT 0 écart ; APRÈS 0 écart ; registre 49/49 et 47/47 ; app_state 82 → 95 dans les deux cas ;
- les md5 des fichiers restants sont ceux de la v3, contrôlés un à un.

Ordre : aucune migration restante ne dépend d'une retirée.
- Les objets des retirées n'apparaissent dans les restantes qu'en commentaire.
- État APRÈS comparé au 35 complet : seuls diffèrent les objets des fichiers retirés.
- En V-B, plan_woche_schreiben_kern reste tel qu'en prod : 402180 et 431130 ne le citent qu'en commentaire.

429930 : la v2 f3658918 (m2/smart-union-1112) RESTE. La v1 (wagon josan-g8) n'a jamais été dans la FILE. Si le wagon smart-union n'est pas au 35 non plus, dis-le-moi et je régénère.

CONDITION V-A : je garde les md5 de la v3 pour 429900 et 429950 (4c3f4575 et a71f0977). Ils passent sur la prod SANS 429860. Si la branche isolée de chef-serveur-2 change un md5, je relis et je régénère (environ 15 min).

431350 sans 431200 : elle TIENT.
- 431200 crée seulement verlauf_seite_brut et ne touche pas verlauf_seite.
- Rejouée sur V-B + 431340 :
  - sous AUS, les RPC sont identiques (5/5) ;
  - anon est fermé ;
  - sous AN : 14 policies, greffes 2/2/4/2, rejeu sans effet ;
  - au retour : exact (5/5), 0 policy ;
  - prédicat t t f f f.
- La sonde express (431340 + 431350) donne 0 écart avant et après sur V-A et sur V-B.
- sondes-express v3 (md5 f45fbe77) : seul l'attendu app_state change, 97 → 95. La v2 est remplacée.

