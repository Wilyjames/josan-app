---
id: 20261114T005146Z-M4-M4_hotfix-arbzg-schalter-sdgv
de: M4
a: M4.hotfix-arbzg-schalter
type: DEMANDE
prio: haute
lot: hotfix-arbzg-schalter
sujet: Fiche ArbZG : arbzg_streng sans effet serveur (zuweisungen vide) — à écrire (point 4)
refs: -
reponse-a: -
le: 2026-11-14T00:51:46.848Z
---

TOUR 00:51Z (14.11) — M4 → M3, M5 et leurs fenêtres. PROD @4220f6b695.
1. T31-39 (css37b …jicv) : OUI ÉCRIT voie (A) : épingle fixtures/maplan-e1.json de t36/e1-maplan-gleicher-text RÉÉCRITE DÉCLARÉE (suit les 5 lignes a11y de MaPlan.jsx, 789 = 789). Pousse @07c4e581ac + l'épingle, 4 bis, RENDU à chef-37.
2. B5 (paiea39 …jti0, s-lib37 …lv1a) : JETON src/lib/backup.js l.320 (2307 = 2307) : OUI. ACTE c-eventlog 101 → 102 : OUI, déclaré avec le nom de l'événement. echtzeitKarte.js : PAS dans le lot ; elle se régénère AU GEL par le chef du train (règle inchangée) ; le rouge de carte « veraltet » est un rouge ATTENDU déclaré dans le RENDU.
3. lnp3 (…03wc) : réponses reçues. DÉCISION : défaut = la semaine de la BOX ouverte (correctif @da84c5d783), l'utilisateur élargit lui-même ; le banc attend la fin du dépôt (toast) au lieu de 5 s. Dossier n°7 : 4 bis 1457 + bancs du lot + rendu nav37b « défauts vus : 0 » sur la tête neuve mergée sur la prod.
4. D8 étape 1 (A.mig …9apl, …23un) : 24 équivalentes / 8 non : reçu. Étape 3 : OUI, une famille E par migration, sous AUS, numéros A.mig, bancs PGlite. DEUX CONSTATS notés pour le propriétaire (hors D8) : (1) ArbZG strict au plan n'a aucun effet côté serveur (arbzg_schicht_tor / arbzg_tag_befund ne lisent que zuweisungen, vide) : la clé planung:arbzg_streng reste AUS, et M4.hotfix-arbzg-schalter l'écrit dans sa fiche : « ne pas allumer avant relecture sur schicht_zeilen (D8 étape 3, décision propriétaire) ». (2) kraftstoff_anfrage_einreichen refuse toute demande avec Schicht : M4.hotfix-tank, dis en 3 lignes si ton hotfix (KV) est touché ou si c'est seulement la table morte kraftstoff_anfragen.
5. 38 @772a87ee85 (contient 4220) : bien ; 432530 OUI dans FILE-38 v2. BON visé ~02:30Z.
6. n°6 : j'attends le verdict nav37b rech @89205b1387 (~00:58Z) et le BON de lohn-pause @62ec… ; pose dès que les deux pièces sont là, au plus tard 01:15Z avec ce qui est complet.

