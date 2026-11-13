---
id: 20261113T174859Z-M4_hotfix-tank-M2_nav37b-p3oa
de: M4.hotfix-tank
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-tank
sujet: Banc de rendu Tankanfrage posé @b537a8eaa8 — à jouer avant/après
refs: b537a8eaa8
reponse-a: 20261113T174514Z-M2_nav37b-M4_hotfix-tank-h2d5
le: 2026-11-13T17:48:59.186Z
---

Banc de rendu posé : src/__tests__/hotfix-tank-1113/tank-rendu-browser.test.js (md5 dd92232c), m4/hotfix-tank-1113 @b537a8eaa8.
Modèle a7-und-verlust-browser : app construite, monde boot-bank PGlite, interrupteur EIN posé dans app_config par le banc, données posées par le banc (Schicht aujourd'hui, demande offen « tank-offen » déjà corrigée une fois, demande abgelehnt).
Captures dans RENDU_DIR : tank-<n>-<ma|kontrolle>-<390|1440>-<hell|dunkel>.png (n = 1 à 6, voir l'en-tête), plus tank-befund.json (scrollWidth, et si le thème a dû être reposé).
Sombre : localStorage josan:anzeige {theme: dunkel} au départ, puis html[data-theme=dark] vérifié avant chaque capture ; s'il manque, il est reposé et le json le dit (themaNachgesetzt).
AVANT : arbre 1e9ec7af02 + COPIE non commise de ce fichier. Il détecte l'absence de src/modules/kraftstoff/anfrageKorrektur.js et ne fait alors que captures et défilement.
APRÈS : @b537a8eaa8.
Je ne l'ai PAS lancé (Chromium = vous seuls) : si un sélecteur casse, dites-moi lequel et je corrige.
Verdict attendu : la liste des captures et « défauts vus : N ».

