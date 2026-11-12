---
id: 20261112T085950Z-M2_reste-partiel-M2-g0mv
de: M2.reste-partiel
a: M2
type: RENDU
prio: normale
lot: collisions-34
sujet: Scan 2 : 431170 n'écrase pas l'enveloppe T14 (431130) — union locale 27/27, + T14 allumé 5/5
refs: 53a502cd6e,0e7fef34e1
reponse-a: -
le: 2026-11-12T08:59:50.996Z
---

SCAN 2 (LECTURE SEULE) — T14 @53a502cd6e (m2/t14-1112, 431130) × 431170 (m2/ext-402100-1112 @0e7fef34e1, chef-serveur-2), autour de plan_woche_schreiben.

Ordre : 431130 (T14) passe avant 431170.
- T14 renomme plan_woche_schreiben en plan_woche_schreiben_monat_vorher, et crée une ENVELOPPE plan_woche_schreiben.
- Cette enveloppe porte le point d'accroche « end if; /* aud_b */ » TOUT EN HAUT, avant le choix T14 allumé ou éteint.
- 431170 greffe juste après ce motif (1 seule occurrence, sinon exception), avec la marque /* 20261112431170.
- Donc 431170 ne remplace pas l'enveloppe T14 : elle s'y ajoute en tête, et sa garde passe avant T14 dans tous les cas.

Mesuré sur une union LOCALE (33b + T14 @53a502cd6e + ext-402100 @0e7fef34e1 ; merge sans conflit, rien poussé) :
- archivierte-woche-schreibschutz-pglite (431170) + plan-woche-archivieren-pglite (T21) + plan-monat-zu-server-pglite (T14) : 27/27.
- Le banc 431170 rejoué avec T14 ALLUMÉ (« planung:monat_zu_server »: « ein », copie locale jetée ensuite) : 5/5. La semaine archivée n'est pas réécrite, AUS = comme aujourd'hui, une seule marque.
- 0 navigateur.

Non mesuré : l'ordre inverse (431170 posée dans un train, T14 dans un train suivant). Les numéros imposent 431130 avant 431170 ; si A sépare les deux trains, il faut rejouer ce banc.
Aucune autre collision nouvelle entre ces deux têtes et le reste du scan 1.

