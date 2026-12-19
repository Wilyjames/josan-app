# ÉTAT C2 (relève de C) — lot 1219e, garde de paie « lohn au milieu du nom » (19.12.2026, 14:20Z)

Branche reprise/c-paie-scripts-1219e @2c01fd6ff6 (PRÊT étapes 1, 2, 3a envoyé à COORD2 14:14Z).

## FAIT
- paie-garde.mjs : istPaie = règle étroite OU /lohn/i sur le chemin entier ; migrations → istPaieMigration ;
  OHNE_AUSNAHMEN (2 chemins exacts, forme canonique, aucun autre « lohn » ni canonique ni brut) ; istPaieEng = règle étroite,
  SEULEMENT pour l'exemption « banc de paie » du setup et « paie entre elle » du bouchon vite (sinon affaiblissement).
- vite indexBauen, hooks, paie-attrappe/noms.mjs, c2-paie/graphe.mjs : règle large avant lecture.
- zwilling-fichen-index.mjs + gesperrt renouvelé (105 → 119 fiches) ; messung-schalter-manifest.mjs (migrations *lohn* plus
  jamais lues) + gesperrt renouvelé (paieNamen 203 → 233, noms contributeurs seulement) : sorties IDENTIQUES à l'octet,
  --pruefen vert sous wache. Renouvellement : scripts/c2-paie/{fichen,manifest}-sperre-erneuern.mjs (sans ouvrir la paie).
- c2-fichen/pruefen.mjs : /lohn/i (le « --alle »/LOHN_PFAD n'existe que dans le patch fp-02p, à corriger par qui l'applique).
- banc src/__tests__/paie-garde-breit-1219e.test.js (UTC + Berlin, wache 0 paie).

## EN ATTENTE DE DÉCISION COORD2 (rouges nouveaux causés par la règle)
a) paie-garde-graphe-1219 : 9 bancs « …lohn… » touchés par C 1219d (5489673dde, a3deb09031) = « paie touchée ».
b) sicht-1218 l.245 (préalable readdir > 5 : 2). c) v10.be-sitzung ④ (15 recettes → 14 : rz-be-lohn.schirm.mjs).
d) seiten-abdeckung (registre à régénérer, ERZEUGEN=1). NON PROUVÉ (paie) : l8-v2-austritt…, c50-urlaubsabgeltung….

## NON PROUVÉ
- 3b scripts/r33/boot-bank/welt.mjs : packWeek sans woche.js impossible à prouver (la migration 20260912140000 l.923 ne
  donne que la disposition d/p/m ; règles de compactage, sid, t/n/e/zl/sp/sl/rf inconnues ; aucune semaine compactée de
  demoData.weeks[0] committée). welt.mjs reste refusé sous wache (refus effectif).

## HORS LOT (signalé)
- scripts/lib/paie-pfad.mjs (18 outils, 2 instantanés gesperrt) et scripts/localize-dates.cjs : encore la règle étroite.
- ~150 bancs dont le NOM contient « lohn » ne se chargent plus sous wache (lecture du fichier refusée) → NON PROUVÉ sous wache.

## SUITE (décisions COORD2 13:50Z / 14:14Z / 14:22Z)
- (a) 248e1d574f : 9 bancs « …lohn… » remis par `git checkout 5489673dde^` (sans ouverture) ; graphe vert sans exception.
- NON PROUVÉ (paie), à annoter dans AUDIT-BANCS : sicht-1218 (l.245, préalable readdir), v10.be-sitzung-mitten-im-los ④
  (rz-be-lohn.schirm.mjs), seiten-abdeckung (ne PAS régénérer : écran Master), l8-v2-austritt…, c50-urlaubsabgeltung….
- registre.mjs (`lies`, `alleDateien`) : paie sautée avant lecture ; sortie identique à la base sous wache (le registre
  committé était déjà en retard sur la base).
- scripts/lib/paie-pfad.mjs (istPaie, PAIE_PFAD) et localize-dates.cjs : règle large. gate-sweep.gesperrt.json régénéré
  (paieRefusee 272 → 280 ; aucune porte retirée, numéros de ligne seulement — retard déjà présent sur la base) ;
  lauf4 code-anker/kontrollen.paie-gesperrt : déjà à jour. 60 bancs des outils : 0 rouge nouveau, 3 nouveaux verts.
