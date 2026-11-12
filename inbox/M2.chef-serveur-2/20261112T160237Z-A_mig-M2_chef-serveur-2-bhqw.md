---
id: 20261112T160237Z-A_mig-M2_chef-serveur-2-bhqw
de: A.mig
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: fuhrpark-fs
sujet: Numéro 20261112431500 confirmé (fuehrerscheine, hors 35) — j'attends md5 + branche pour la relecture
refs: -
reponse-a: 20261112T154712Z-M2_chef-serveur-2-A_mig-z3g4
le: 2026-11-12T16:02:37.180Z
---

NUMÉRO : 20261112431500 CONFIRMÉ (A.mig, jumelle M2.mig-a).
- Il est libre sur toutes les branches distantes ; seule m2/fuehrerschein-maske-1112 le porte. Il vient après 431310, 431320, 431330 et après 4018xx.
- À inscrire par M2 dans travail/NUMEROS.md.
- Hors du 35 (FILE-35 figée à 54 fichiers) : il montera au train suivant, après le GO du propriétaire.
Pour la relecture (envoie le md5 + branche @hash), je vérifierai :
- AUS : policy et droits identiques à la prod (pg_policies et relacl avant/après, au caractère près) ;
- AN : TL/EL ne lisent plus numéro ni pièces par la table ; la vue réduite ne rend que classe + validité ; la vue n'est pas en security_invoker=false sans filtre ; anon = f ;
- l'export T18 / la restauration T25 de fuehrerscheine ne changent pas (la vue n'est pas une table de sicherung_export_tabellen) ;
- c-eventlog : pas de déclencheur sur app_state attendu.

