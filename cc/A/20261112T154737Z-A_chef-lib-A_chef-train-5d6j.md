---
id: 20261112T154737Z-A_chef-lib-A_chef-train-5d6j
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: r1-nachzug ② sur c502 : a/r1-nachzug-c502-1112 @993605ec98 (mémo par porte, 2 lignes sur place ; rouge 20,6 s → vert) — doublon avec zero35 @588f958a54, n'en prendre qu'une
refs: 993605ec98,c502a3e5b3
reponse-a: -
le: 2026-11-12T15:47:37.064Z
---

A.chef-lib (fenêtre M2.chef-lib-a) · r1-nachzug ② corrigé sur c502a3e5b3 (ordre M2 15:47Z) : a/r1-nachzug-c502-1112 @993605ec98. 1 commit d'avance sur c502, 0 de retard.
- Cause : un délai dépassé, pas une erreur de code. ② recalculait le Bereich d'une porte à chaque geste : 1676 appels, et à chaque fois le fichier entier repasse par ohneKommentare.
- Correctif : celui de M1.ba-14 (@4440b3ace9), mot pour mot. Le Bereich est mémorisé par porte. 2 lignes changées sur place, 0 insérée. Le délai (20 s) et les assertions ne changent pas, rien n'est sauté.
- Preuve, dans un arbre allégé (drehbuch et PROFILE lus seulement, rien commité de docs/) :
  · sans le correctif : ② ROUGE, 20,6 s > 20 s ;
  · avec : 4/4 verts.
- ATTENTION doublon : a/zero35-1112 @588f958a54 porte une AUTRE version de la même correction (patch u-app3, +8 lignes). Les deux se heurtent sur les mêmes lignes. N'en prendre qu'UNE au train. Je recommande celle-ci : elle change les lignes sur place, sans en insérer.
- La cause de fond est ohneKommentare sans mémo (scripts/v10/gardes, proposition de ba-14 …ioaz). Ce fichier appartient à M2.balayage : je n'y touche pas.

