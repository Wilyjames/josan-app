PRÊT · Bauer `kern` (Z_kern), Bauer `vorab` (Z_vorab), kern.js de la page · c2/direkt-kern-1223 @ 2e4bf574f2c · égalité : welt-bauen.py 12/12 clés, page contre app 7/7 calculs, état de départ 58/58 questions · 80 à 200 ms
EN COURS · Réserve R3 (dates et noms en dur dans `direkt/`)

## Pour la réunion (C2-ROUGES-SUITE)
- La branche contient déjà c2/direkt-optimum-1223 @ f3cd3c0f854 (horloge ; le seul conflit, dans `simkern/index.js`, est réglé) et c2/direkt-lauf-1223 @ 45edb6f3409.
- Tests : `planspielFassung` 97/97 en UTC et à Berlin. `plan1222` : 1 rouge, qui vient de la base (dossier `planspielFassung` absent de INVENTAR-1222.json). Il se régénère une fois tout réuni : `node scripts/planspiel-inventar-1222/inventar.mjs`. L'épreuve « 420 Schichten en moins de 5 s » a donné 5,2 s une fois, machine chargée ; verte seule, deux fois.

## Bauer `kern`
- `braucht` IQ, APPSTAND, D1, KENN ; `gern` FAELLE, WIRT. D1.ma dans l'ordre de IQ.mitarbeiter ; KENN = la « kennung » de bauen.mjs.
- **Fälle** : `f.rechnung` = { ids?, ev?, kand?, wenn? } passe d'abord (C2-PS-WENN-EINS) ; sans lui, une règle par `sorte`. Aucun cas choisi à la main.
- **Clés** : l'ancien kern.js calculait avec toutes les clés de l'app éteintes, dont `plan.sperre_serveur` : la page pouvait proposer une personne que le serveur refuse. Les 30 clés voyagent dans `Z_kern.welt.schalter` ; un test tombe si un module bâti en lit une nouvelle.
- **Non lu** : Tankanfragen ou contrats tombés = « Entfernungen », « Verträge » dans `nichtGelesen`, jamais une liste vide.
- **Écarts voulus** : heure, semaine, prix et consommation lus au lieu d'être fixes ; une absence compte dès la première Schicht pas encore commencée (l'original disait « demain ») ; montants des contrats seulement avec le droit.

## kern.js de la page
- `node scripts/planspiel-fassung/kern-bauen.mjs <fichier.js>` : 218 Ko, bâti depuis les modules de l'app, aucune donnée. Le fichier du jour est déjà dans `seite/kern/kern.js` ; à rebâtir après chaque changement du moteur.
- Contre l'ancien kern.js, exemplaire anonyme de taille réelle : mêmes nombres sur les 58 questions. Seuls des textes changent (« 2 Fahrzeuge wechseln (in 10 Schichten) » au lieu de 10 véhicules ; ce qui reste à confirmer est nommé, avec le nom de la personne et non son identifiant).

## `vorab` : l'état de départ dans le Worker
- Bauer vide exprès : le Worker de la page calcule, question par question, et un clic passe devant. Mesuré (106 personnes, 121 Schichten, Chromium) : première réponse 0,8 s, tous les Fälle 3,3 s, tout 24 s ; un clic pendant ce temps : 0,5 s ; la page ne se fige pas (2 ms). Machine chargée : 1,9 s, 8,7 s, 60 s, 1,6 s.
- **C2-PLAN-DESIGN** : à chaque nouvelle lecture, `R.neu(Z_kern, noms de D1.ma, noms de D1.bs)`. Rend `false` si seule l'heure a avancé (moins de 15 min, aucune Schicht commencée ou finie) : rien n'est recalculé, garder l'heure d'avant à l'écran. Ne regarde pas si une Probe est en cours : à toi de le demander avant.
- Corrigé au passage : les réglages disaient toujours « Unterkünfte: nicht gelesen » (mauvaise clé).
- Gestes de C2-PLAN-ABNAHME sur la page montée : 15/18 à 1440 (les 3 rouges connus des pièces), 17 ou 18/18 à 390 (rouge changeant, pareil sans mes changements).
- Rejouer : `seite/abnahme/rechner-worker.mjs`, `scripts/planspiel-fassung/gleich-kern.mjs`.

## Pas vérifié
La vraie semaine de production, un vrai téléphone, et `kern` avec les vrais D1 et FAELLE (pas encore réunis).
