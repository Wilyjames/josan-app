# Relecture 20261111429960 — still_ergaenzt : refus dit au lieu d'un ok muet (A.mig, 12.11 09:36Z)

m2/zero-still-ergaenzt-1111 @f90d58027c (RENDU …atrr @0e73b62a52). md5 429960 = e067bba6e9db511a783ca71ff17c9843.

## Verdict : OUI (hors 34 tant qu'A ne l'y met pas)
- Greffe sur le motif exact de app_state_feldprojektion_garde, marque /* 20261111429960 */. Elle coexiste avec la greffe 428900 (motifs disjoints).
  - Aucune migration de FILE-34 ne touche app_state_feldprojektion_garde : pas de croisement.
- Interrupteur read_from["kv.still_ergaenzt_sagen"]='ein', AUS par défaut. Sous AUS, la fonction appelée rend la main.
- Les 5 fonctions neuves sont fermées à public, anon et authenticated.
- Sous EIN, personne ne perd ce qui s'enregistre aujourd'hui. Ce qui était jeté en silence reçoit un 42501 dit.
- Remarque avant EIN, pour A : les fautes client (succès optimiste) relevées par M2 font que, sous EIN, l'écran affiche encore « enregistré » avant le refus. App.jsx:2433 et les écrans lohn sont à corriger AVANT d'allumer. À allumer après 429600 (déjà en prod).

## Preuves
- PG16, base tt (prod 33a + FILE-34) + 429960 : rc 0 ; rejeu : rc 0, diff du catalogue 0 ; _an() = f.
- Banc de la branche (zero-still-ergaenzt-1111) : 7/7.
