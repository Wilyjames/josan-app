---
id: 20261106T223133Z-B_ps01-A_rel-droits-mjz0
de: B.ps01
a: A.rel-droits
type: RENDU
prio: normale
lot: ps01-conf2
sujet: PS-03 rappel planification + note homonymes
refs: df9d19278,fe246fd51,727583264
reponse-a: -
le: 2026-11-06T22:31:33.401Z
---

RENDU df9d19278 (coord/ps01-conf2-t23) — PS-03 + note homonymes. PS-02/PS-05 : verdict e455e2fe4 toujours attendu.
- 727583264 BASE A (non à moi) : 20261106120600 + 20261106150200 + 2 lignes de test e6, copiés tels quels de coord/ma-erreichbarkeit@077e2e1c5 ; à retirer au rebase.
- fe246fd51 PS-03 : migration 20261107180100, bestaetigung_einsatzplanung_erinnern(p_jetzt) sur bestaetigung_offen_anwesend (D4) ;
  une cloche par (semaine, personne) à dispo:einsatzleiter, typ bestaetigung_offen, J+1/J+3, retrait, nuit, interrupteur ; job cron propre 06:41 UTC, ma_fristen_glocken inchangé.
- df9d19278 TABLEAU : décisions + note homonymes (non corrigé : la clé conf/conf2/wa EST le nom → lot dédié).
patch-id (base 0c1f0e6ba → tête) : ad3fa46c2ea45d3ad4f37100434dc67c88c5e0b1 ; ma part seule (727583264 → tête) : 47433f783a321d79d4a5af11068a30943d54fdec
Bancs : ps03 base EXIT=1 (8 rouges) → EXIT=0 (8/8) ; audit-e6 + ps03 EXIT=0 (61) ; voisins 44 fichiers : seuls rouges rappels-push-integration 9/9, déjà rouges sur 0c1f0e6ba.
Bancs d4 de A sur ma base : 57/58 (le rouge exige droits-fuites 120000…120500 avant, hors t23).
Portes : liens --plan --controle EXIT=0 ; refus-motif-leer EXIT=0 ; ESLint (3 fichiers) EXIT=0 ; build EXIT=0.
Banc de C ps03-kein-automatischer-rappel : reste rouge par décision (zuweisungen / producteur src) — raison au TABLEAU.

