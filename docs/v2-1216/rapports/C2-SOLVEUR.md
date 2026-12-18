# C2-SOLVEUR (compte 2, lot F1 — LISTE-RESTE §F « un seul solveur au lieu de trois »), 19.12.2026

## État des lieux (déjà là, non refait)
- **Un seul solveur** : `src/modules/v2/ziel/loeser.js` (`durchsuchen`), trois adaptateurs `personal/motor.js`, `ziel/suche.js`,
  `resilienz/ersatz.js` ; banc d'équivalence `ziel/__tests__/loeser-1218.test.js` (3 × 300 mondes) — fenêtre V2, 18.12 (F2).
- **Nature de la demande, priorité, lieu, horaires d'accès, pauses, version du besoin** : `modell/auftrag.js` (F1).
- **LV et projet** : `modell/lv.js` (F3). F1 + F3 branchés dans `szenario/gesamt.js` via `szenario/modellTeil.js`, clé `concept:v2_modell_1218` AN.
- **N° d'inventaire, durée de trajet, nuits inutilisées, préférences** : `modell/ressourcen.js` (F4) — **appelé par personne** (manque réel).
- Vague 1 du compte 2 autour : c2-faisable (`szenario/anfrage.js`, réglages STANDARD), c2-equipe (`personal/teamNachweis.js`, `szenario/aenderung.js`).

## Ajouté
- `ziel/praeferenzRang.js` : les préférences F4 (`praeferenzen`, `PRAEFERENZ_REIHE`, `ungenutzteNaechte`) entrent dans le classement
  du solveur commun (concept 7.3, 8.2). `rang` décide de tout ce qu'il départage ; la préférence remplace seulement son dernier
  départage arbitraire (ordre alphabétique), et seulement entre solutions qui couvrent les **mêmes** engagements
  (quel engagement accepter reste une décision, jamais une préférence). Non mesuré → en dernier.
- `ziel/varianten.js` (+8/−3) : `mandat.praeferenz` (objet) → comparateur avec préférences ; absent → `rang` seul. Le résultat porte
  alors `praeferenzRegel` (8.2 : la règle de classement est gardée).
- Banc `ziel/__tests__/praeferenz-rang-1219.test.js` (406 cas) + témoin figé `ziel/__tests__/alt/varianten-alt.js`.

## Clé et branchement
Clé `concept:v2_modell_1218` (existante, AUS). Sans `mandat.praeferenz`, sortie identique à l'octet (banc : 200 mondes, ch. 9, plan réel).
**BESOIN COMPTE 1** : `src/modules/v2/anschluss/echt.js` (zone V2-RACCORD) — clé AN, poser `mandat.praeferenz = {}` (et
`reservierungen` quand l'Unterkunft est lue) pour l'appel de `zielSuche`.

## Petit lot 2 — n° d'inventaire et durée de trajet dans gesamtPruefen (sur c2-perf @ b233e7a9f3, fusionnée : dépendance)
- `szenario/modellRessourcen.js` : domaines `inventar` (`inventarPruefen`, unités réservées dans l'ordre : protégés d'abord, puis
  par début — deux chantiers simultanés ne prennent jamais la même unité) et `anfahrt` (`fahrzeitLesen` mesurée > Planwert,
  `rechtzeitig` avec la préparation lue, sinon 0). Un domaine n'apparaît que pour un engagement qui le demande
  (`e.inventar`, `welt.modell.anfahrten`). Non lu → zu bestätigen ; trop tard / unité manquante → nicht möglich, exposé une fois.
- `szenario/gesamt.js` +4 lignes (import, 2 domaines) ; lignes de la clé `concept:v2_perf_1219` et `personal/` non touchées.
- Banc `szenario/__tests__/modell-ressourcen-1219.test.js` (9).
- **BESOIN COMPTE 1** (anschluss, lecteurs) : poser `welt.modell.inventar` (unités par n° d'inventaire), `welt.modell.fahrzeiten`,
  `welt.modell.anfahrten` et `e.inventar` quand ces données seront lues ; aujourd'hui aucune source de l'app ne les porte.

## Pas encore (et pourquoi)
- km : aucune donnée de kilomètres par solution → « nicht gemessen », classé en dernier.

Lohn/Projekte : manuell, auf Wunsch des Chefs. Aucun fichier de paie lu ; aucune migration.
