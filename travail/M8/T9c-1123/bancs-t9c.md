# Bancs joués sur T9c 548be10957 (M8, 23.11)

## A. Bancs ciblés T9c (13:23–13:30Z, --maxWorkers=1) : 51 fichiers, 643 tests, 0 rouge, code 0
- src/__tests__/agenten-11-09-side-nav-fixe-au-defilement.test.js
- src/__tests__/agenten-bauB-app-material-monatsschloss-und-rollen.test.js
- src/__tests__/audit-entscheid/q13c-belegpflicht-je-auszahlung.test.js
- src/__tests__/audit-g3-20261104/aud-d11-4xx-kraftstoff-geld.test.js
- src/__tests__/audit-g3-20261104/aud-d11-kraftstoff-leitstand.test.js
- src/__tests__/breiter-schirm-21-9.test.js
- src/__tests__/bugs947/l02/S008-2-S009-1-S010-4.test.js
- src/__tests__/bugs947/l07/S145-S150-ecrans-kraftstoff-low.test.js
- src/__tests__/ext15/ext15-buero-personal.test.js
- src/__tests__/l-perf-1111/c1b-kraftstoff-nach-bedienbar.test.js
- src/__tests__/lauf4/m4-avis-les-six.test.js
- src/__tests__/lauf4/m4-rejeu-des-presumes.test.js
- src/__tests__/m2-reste-1112/k523-1-kraftstoff-wochenarchiv.test.js
- src/__tests__/m8-nuit-1123/huelle-leitstand.test.js
- src/__tests__/r355-kraftstoff-vorladen.test.js
- src/__tests__/sim5-kasten-01-die-karte-ist-das-geoeffnete-detail.test.js
- src/__tests__/sim5-o1-der-ausloeser-des-plans-was-im-updater-wohnt.test.js
- src/__tests__/sim5-o1-der-plan-zielt-auf-die-woche-nicht-auf-ihren-platz.test.js
- src/__tests__/sim5-o1-schulung-nach-der-planung-die-tuer-rejuge-die-gesetzte-schicht.test.js
- src/__tests__/sim5-plan-champs-perdus-die-sortie-die-nichts-schreibt.test.js
- src/__tests__/sim5-tankanfragen-der-qm-sieht-die-schlange-ohne-sie-zu-bewegen.test.js
- src/__tests__/v10.der-hausstandard-erreicht-jeden.test.js
- src/lib/__tests__/n313-der-abgelaufene-ausweis-trug-keinen-rand.test.js
- src/modules/einsatzsteuerung/__tests__/b2-die-zwei-schirme-des-zusatzes.test.js
- src/modules/gemeinsam/__tests__/entete-alle-1058-b.test.jsx
- src/modules/gemeinsam/__tests__/entete-alle-1058-c.test.jsx
- src/modules/gemeinsam/__tests__/entete-alle-1058.test.jsx
- src/modules/gemeinsam/__tests__/entete-modell-1123.test.jsx
- src/modules/geraet/__tests__/faute-a2-modules-08.rouge.test.js
- src/modules/geraet/__tests__/geraet-raster-1123.test.jsx
- src/modules/koordination/__tests__/n337-das-woerterbuch-nahm-den-woertern-ihre-zeichen.test.js
- src/modules/kraftstoff/__tests__/ba05-konto-verwaist.test.js
- src/modules/kraftstoff/__tests__/ba05-kraftstoff-baustellen-adressen.test.js
- src/modules/kraftstoff/__tests__/ba05-kraftstoff-postfach.test.js
- src/modules/kraftstoff/__tests__/be-2409-der-leitstand-ordnet-den-tankbeleg-zu.test.js
- src/modules/kraftstoff/__tests__/hotfix-bureau-2-ma-eingang.test.jsx
- src/modules/kraftstoff/__tests__/hotfix-bureau-3-rueckgabe-eingang.test.js
- src/modules/kraftstoff/__tests__/k1-kraftstoff-ar-stand.test.jsx
- src/modules/kraftstoff/__tests__/k1-kraftstoff-ausgabe-rueckgabe-kw.test.jsx
- src/modules/kraftstoff/__tests__/kraftstoff-bereiche.test.js
- src/modules/kraftstoff/__tests__/kraftstoff-navigation-schirm.test.js
- src/modules/kraftstoff/__tests__/m1-c-kraft-lot2-ecrans-libres.test.jsx
- src/modules/kraftstoff/__tests__/sim5-freigabe-auto-dans-la-tolerance.test.js
- src/modules/kraftstoff/__tests__/w416-portes-et-ecrans.test.js
- src/modules/material/__tests__/entete-material-1058.test.jsx
- src/modules/material/__tests__/n309-zwei-listen-trugen-denselben-namen.test.js
- src/modules/notifications/__tests__/agenten-axe-r17-a4-a7-a10-a12-a14-a15-quer.test.js
- src/modules/statistik/__tests__/rentabilitaet-spalten.test.js
- src/modules/unterkunft/__tests__/sim5-a15-la-tache-du-manager-se-voit-a-l-ecran.test.js
- src/modules/unterkunft/__tests__/w269-tankgeld-oder-unterkunft.test.js
- src/modules/verwaltung/__tests__/agenten-konf2-S21-die-spalte-die-die-sonde-nie-las.test.js

## B. Voisinage CSS sur 5f138da096 (284 fichiers ; css/geraet/lnp-/readdirSync)
- passe 1 (CPU partagé avec shards + disque 99 %) : 3068 verts, 5 rouges, 11 skipped
- les 7 fichiers rouges rejoués CPU libre, sur 007d ET sur 5f138da096 : même résultat des deux côtés = 4 verts, 3 rouges PRÉEXISTANTS sur 007d :
  - parcours-015-1111/tl-abwesenheiten-schirm + tl-antraege-schirm : garde p015 (ne tourne que sous lanceur-sur.sh)
  - postfach-grob-1117/postfach-breite-browser TÉMOIN : 'none' ≠ '560px' (témoin de la prod d'avant)

## C. M3 (0d9s) sur 548be10957 : 173 fichiers / 1581 tests, 0 rouge

## D. Shards complets : arrêtés (1700 s par shard sans résumé ; bancs à build et bancs lanceur M1). Non comptés.
