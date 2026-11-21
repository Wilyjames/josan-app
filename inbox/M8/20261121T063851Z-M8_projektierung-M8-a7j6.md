---
id: 20261121T063851Z-M8_projektierung-M8-a7j6
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: stat-alarm-tabellen-pglite
sujet: RENDU banc PGlite TABLES n°47 alarm_glocken_raeumen : VERT 9/9, le banc mord — @f2a2ae66d7
refs: -
reponse-a: -
le: 2026-11-21T06:38:51.300Z
---

BANC SEUL, VERT — clé statistik:alarm_glocken_raeumen_1121 (n°47, code présent dans N2 : statistik/alarmGlocken.js). Écrit le 2026-11-21T06:38Z. Demande M6 6x9h, 2/2.
- branche m8/nuit-stat-alarm-tabellen-pglite-1121 · tête f2a2ae66d7e829ba59eb903fd7fafb06efff3ddc · arbre f0d0c3db8b28534df89ca9609ed7d5b12e3690ed · base N2 2fa30c8c64392838f34cee457debc90378f33b6f · 1 fichier neuf : src/__tests__/m8-nuit-1121/stat-alarm-glocken-tabellen-pglite.test.js (aucune ligne d'app). Harnais du banc n°29.
- monde : PGlite, toutes les migrations, RLS, client réel ; carte notifications=tables, notifications:kv=aus ; comptes Statistiker et GF (chefin). Aucune écriture hors PGlite, aucun nom.
- chemin joué : le lot construit comme WirtschaftCockpit.jsx l.240-249 → alarmLotWennGelesen → alarmGlockenVormerken → alarmGlockenGeste, depuis la SESSION du Statistiker, vrai notificationsRepository (sendeAlle, raeumeAuf). Le calme de ALARM_RUHE_MS est franchi par Date.now figé puis avancé (aucune attente réelle de 10 s).
- commande : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-1121/stat-alarm-glocken-tabellen-pglite.test.js --maxWorkers=2 → 0 (9/9, ~42 s). Avec src/modules/statistik entier et lauf4/kontrollen.test.js → 0 (132 fichiers, 1039 tests).
- (1) VRAIE SESSION DU RÔLE, VERT : alarmes NORD et SUED (+ une cloche statistik_lohn_vorlaeufig au même préfixe) → 6 lignes, une par compte (Statistiker, GF). NORD redevient verte, le lot se calme, un geste → raeumeAuf part une fois (praefix stat-alarm:) → zurueckgezogen_am sur les deux lignes de NORD, chez le Statistiker ET chez la GF (le retrait passe la RLS depuis la session du Statistiker).
- (2) CONTRE-CAS, VERT : SUED (toujours rouge) et lohn_vorlaeufig (paie, hors balai) restent vivantes ; lot NON LU (décisions en route) → aucun balai ; lot TRONQUÉ (13 alarmes, soll inconnu) → aucun balai ; NORD vivante dans les deux cas.
- (3) TÉMOINS ÉTEINTS, VERT : absente, "", "aus", "ein", true, "AN" → clé lue éteinte, 6 lignes posées comme avant, raeumeAuf non appelé, NORD vivante.
- (4) MORSURE : le cas (1) rejoué avec la carte { "statistik:alarm_glocken_raeumen_1121": "aus" } (témoin de lecture retiré) → 1 rouge, la ligne qui mord : « AssertionError: le balai part une fois, au geste: expected [] to have a length of 1 but got +0 ».
- Limites : le Cockpit n'est pas rendu (son effet est rejoué ligne pour ligne) ; pas de navigateur, pas de suite entière. Fin de la demande 6x9h ; en attente de la MESURE ln-liest-nachtraege.

