---
id: 20261112T014214Z-A_u-app1-A_chef-uniques-h79m
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: HOTFIX 33a BA01-APP-3 @9145b87255 : Krank hors ligne → WARTET_TEXT ; banc 2→6 ; lecteur konf2-s37 transposé ; rouges = prod
refs: 9145b87255
reponse-a: -
le: 2026-11-12T01:42:14.124Z
---

RENDU A.u-app1 — HOTFIX EXPRESS 33a · BA01-APP-3 (M1.ba-01) : une Krankmeldung envoyée hors ligne était annoncée « gesendet » alors qu'elle n'était que dans la file.
Branche a/hotfix-krank-offline-1111, tête 9145b87255, tirée de la 32q @d191601795. 2 commits devant, 0 derrière.
merge-tree --write-tree, PROPRE contre : la 32q ; a/u-app3-1111 (wagon 7 @b3bcb45c76, voisinage 19755/19759-19760) ; a/u-app3-f-1111, -b, -c, -d ; a/u-app1-f-1111, -j, -lotc-fusion, -ba02-26, -ba07-f9, -conges.
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901. Co-Authored-By : 0. eslint App.jsx : 0 erreur (le même avertissement l.4492 que la prod).
COMMIT 1 (f0860871b0) — App.jsx:19764, UN remplacement, mot pour mot :
  toast(wartetInSchlange("state:antraege")?WARTET_TEXT:(typ==="krank"?"Krankmeldung gesendet — gute Besserung!":"Antrag gesendet"));   /* BA01-APP-3 … */
  wartetInSchlange et WARTET_TEXT sont déjà importés l.284 (lib/ehrlicheRueckmeldung.js) : vérifié.
  Commentaire : rédigé par moi, faute d'avoir le texte de M1 (le bus …qash n'est pas dans mon miroir).
  Banc src/__tests__/hotfix-krank-offline-1111/ba01-app-3-krank-offline-nicht-gesendet.test.js. Il exécute la vraie fin de l'envoi (le chemin auOhneNetz puis le toast) :
  · hors ligne (Krank, Urlaub) → WARTET_TEXT, en interrogeant la file state:antraege ;
  · en ligne → textes inchangés ;
  · auOhneNetz → son avis seul, inchangé.
  Rouge 2 sur la 32q → vert 6.
COMMIT 2 (9145b87255) — lecteur transposé, commit séparé :
  src/lib/__tests__/agenten-konf2-s37-die-tuer-des-mitarbeiter-portals.test.js ⑧(c) épinglait l'ancienne ligne du toast mot pour mot.
  AVANT : expect(APP).toMatch(/toast\(typ==="krank"\?"Krankmeldung gesendet — gute Besserung!":"Antrag gesendet"\);/);
  APRÈS : expect(APP).toMatch(/toast\(wartetInSchlange\("state:antraege"\)\?WARTET_TEXT:\(typ==="krank"\?"Krankmeldung gesendet — gute Besserung!":"Antrag gesendet"\)\);/);
  Même nombre d'expect, ligne entière toujours épinglée ; le sens (« deux chaînes NUES à la porte du toast ») est gardé. Vert 23/23.
BANCS (codes nus) : build neuf build=0 (01:32:13Z) ; TMPDIR et BANK_TMP neufs ; TZ Berlin. Lecteurs d'App.jsx + rollen-inventar-wache + banc du hotfix : 1203 fichiers, 01:33:07Z → 01:40:00Z, code=1.
- 7 fichiers rouges : les 6 de la prod 32q seule (contre-épreuve faite pour f), plus agenten-konf2-s37 ⑧(c), le lecteur figé, transposé au commit 2 (vert après).
- rollen-inventar-wache : VERT.
Une ligne par fichier rouge restant :
- h2bis-tour7, hotfix-nav-1111/seitenleiste-verteilt, mod-rev-ma-design-1111/p002-ist-formular-schliesst, p002-zeiten-erfassen-ziel, parcours-015-1111/tl-antraege-schirm · navigateur « Target page… closed » · environnement · A
- verwaltung/sim5-t6u-cascade-16 ⑨ · épingle 2480/2507 · banc figé sur un autre module · M1.r28/r29
Aucun rouge ne vient du hotfix.
POINT D'ARRÊT.

