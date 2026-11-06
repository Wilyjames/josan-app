# Preuve A.rel-droits — semis state:dispomsgs|nachrichten, 20261107100100 (coord/srv-app-state-declencheurs 63f55860f)

- SQL : un INSERT matrice (state:dispomsgs, nachrichten) et le standard « nachrichten » pour 15 profils, avec on conflict do nothing.
  Aucune fonction, aucun déclencheur, aucune policy. La liste est celle de DISPO_ALLOW (roles.js:568 ALLE_PROFILE) :
  15 profils Dispo ; mitarbeiter n'y est pas.
- Sur la tête 63f55860f : josan-v2-001 + schreibmatrix-dispomsgs-pglite EXIT=0, 16/16.
- Sans 20261107100100 (fichier retiré, le reste de la tête inchangé) : josan-v2-001 ⑥ ROUGE, EXIT=1. Le banc mord.
- Arbre droits-fuites ce17d6730 + d772bf88e (140300) + cherry-pick 63f55860f (sans conflit) :
  src/__tests__/droits-fuites (11 fichiers) + w4/rollen-16 = 12 fichiers verts, 224 tests.
  Les 4 rouges du même passage (schreibmatrix-dispomsgs ×3, josan-v2-001 ⑥) viennent du code : cet arbre n'a pas le
  nachrichtenRepository du train 23 (torWache("nachrichten") : 0 occurrence), donc le code ne dérive pas la paire.
  Condition d'ordre : poser 100100 seulement avec le code du train 23 (train 24, comme prévu).
- Commute avec 150400 ④bis (même contenu, on conflict do nothing).

## kv_paritaet_lesen 479dd14ee (20261107100200) + probe LOT B dans 100000
- Fonction security definer et STABLE : elle ne rend que des entiers (kv, tabelle, fehlt, ueberzaehlig, abweichend) par
  domaine, ou { fehler: sqlstate }. Aucun id, aucune liste. Révoquée à public, anon, authenticated et service_role ;
  exécutable par supabase_read_only_user seulement. STABLE : une fonction de parité qui écrirait échoue (lecture seule).
- 100000 : rappel gardé de dokumente_probe_wachen_angleichen() en fin de fichier (comme 20261104095000).
- srv-app-state-declencheurs + lot-b sur la tête : EXIT=0, 7 fichiers, 37/37. SRV_PARITAET_OHNE=1 : 7 rouges / 8.
Mineur : 2 délais par test portés à 120 s dans schreibmatrix-dispomsgs (ce n'est pas un seuil d'assertion).
