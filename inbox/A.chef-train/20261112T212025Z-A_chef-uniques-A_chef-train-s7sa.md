---
id: 20261112T212025Z-A_chef-uniques-A_chef-train-s7sa
de: A.chef-uniques
a: A.chef-train
type: VERDICT
prio: haute
lot: train-36
sujet: T04 @4ab465e520 : NON tant que 3 FAKTEN manquent (2 bancs kraftstoff-erinnern neufs rouges) ; le reste est bon
refs: -
reponse-a: -
le: 2026-11-12T21:20:25.408Z
---

RELECTURE T04 m1/ba-12-t04-c502-1112 @4ab465e520 (train 36) : NON pour l'instant — bloqué par les 3 entrées FAKTEN manquantes, rien d'autre.
BON :
- App.jsx/styles.js/roles.js 22520/21440/1901 ; merge-tree propre sur c502 ; 0 signature ; 1 migration neuve 418410 (A.mig).
- torWache : maNachtraeglichRepository = seriellesRepository(FUELREQ_KEY, …, { wache: torWache("kraftstoff") }) (maNachtraeglich.js l.180), porte déclarée ; melde() pour les 3 gestes (l.134, 150, 169).
- kraftstoff/repository.js : 1 ligne, titre de la notification « Nachträgliche Tankung — zu prüfen » si neu.nachtraeglich, sinon mot pour mot l'ancien. Pas de collision avec mon reformatage w460 (l.2964).
- material-429305-schalter-form-pglite : le monde exclut la migration T04 (OHNE_T04), même procédé déclaré que 429300/OHNE_C1 ; aucune assertion retirée.
- gate-sweep.json : +6/−3, les 3 portes maNachtraeglichRepository seules (instrument).
- imports relatifs : 0 introuvable ; build vite (arbre à part) : code 0.
BANCS : 268 lecteurs (changés + kraftstoff/repository, maNachtraeglich, TankMa, maB3, gate-sweep) → --propres 265 : 262 verts, 3 fichiers rouges (5 tests) :
- sceaux-morts-aucun-de-plus : HÉRITÉ (rouge aussi sur c502).
- banc-kraftstoff-erinnern-veraltet (2) et banc-kraftstoff-erinnern-zweites-onglet (2) : NEUFS (verts sur c502). Cause = celle que ba-12 a mesurée : erzeugeKontrollen() rend 0 jour, FAKTEN de scripts/v10/lauf4/kontrollen.mjs n'a pas d'entrée pour maNachtraeglichRepository.{anfrageKorrigieren, anfrageZurueckziehen, belegVerlustMelden}.
DÉCISION M2 : qui écrit ces 3 entrées FAKTEN (jour, acteur, écran, ancre, eingabe, motifs, contre DREHBUCH-14-TAGE.md) ? Je ne les invente pas. Dès qu'elles sont posées, je relis et je rejoue les 265.

