# Interrupteur `lohn:ohne_pause_schicht` — poste « ohne Pause » payé sans déduction de pause (hotfix 13.11)

**Position par défaut : AUS** (= la prod d'aujourd'hui, à l'identique). Règle de PAIE, ordre du propriétaire du 13.11.

## Règle du propriétaire
« Dans le Lohn, les postes de 12 h « ohne Pause » sont comptés SANS déduction de pause. »

## Le marqueur (porté par le poste, champ existant)
La cellule horaire du Kasten, par jour (`D.uhrzeit`) : `06:00-18:00 ohne Pause`, `06:00-18:00 P0` ou `… Pause 0`.
`splitUhrzeit` ne lit que le début : von–bis ne bougent pas. Aucune migration.

## Ce qu'il change
| Poste (cellule) | AUS | AN |
|---|---|---|
| `06:00-18:00 ohne Pause` / `18:00-06:00 P0` | 11 h (pause de l'app : 60 min) | 12 h |
| `06:00-18:00` (sans marqueur) | 11 h | 11 h |
| `21:00-07:45 P45`, `07:00-15:00`, tout le reste | inchangé | inchangé |
| `07:00-15:00 P0` (pas de borne de durée : le marqueur est un geste explicite de la Dispo) | 7,5 h | 8 h |
- Code : src/lib/ohnePauseSchicht.js (fichier neuf). src/lib/lohn.js `pauseFuerSchicht` (fin du fichier) : AN + marqueur → pause 0. Sans Stichtag. Le chemin ③
  (PAUSE_AUS_SCHICHTMODELL) reste éteint.
- src/lib/lohn.js `istEinsatz` (l. 848) : un Ist saisi sur le poste marqué ne remet pas la pause.
- src/lib/weekEinsaetzeCache.js : l'interrupteur fait partie de la clé du cache.
- Écran (décision M4 (b), 13.11 …hzvj) : App.jsx 10203 (formatOk, Ampel) et 10231 (juge du champ Uhrzeit) lisent l'heure SANS le marqueur « ohne Pause / P0 / Pause 0 » : plus de « ⚠ Format » faux sur une cellule marquée ; toute autre cellule (P45, heure impossible) comme avant. Épingles réécrites déclarées : ext12-uhrzeit-fehler-sichtbar ②, agenten-r10-ist-zeiten-ampel:156, agenten-plan-istzeit-pflicht-ab:66.

## Lecteurs
Tous lisent `e.net` (woche.js:837) : Lohn-Monat / Brutto / DATEV (lohnVoll), majorations (lohn.js:700, pause = brut − net),
Nachweis, LN, Statistik, ArbZG (les 12 h restent visibles, comme avant pour un 12 h).

## Mois clos
Aucun mois clos n'est recalculé. KW47 (16.11-22.11.26) est dans un mois ouvert.

## Bascule et retour arrière
`app_config.read_from["lohn:ohne_pause_schicht"] = "an"`, lu à chaque calcul (carte relue toutes les 5 min).
Absent, autre valeur, carte illisible : AUS. Retour : retirer la valeur. Banc : `ohnePauseSchichtSetzen(true|false|null)`.
Marquage d'une semaine : `scripts/hotfix-1113/ohne-pause-markieren.mjs` (pose « P0 » : « ohne Pause » est coupé dans le champ Uhrzeit, défaut ancien de largeur vu par nav37) (à blanc, sans réseau) → arguments de
`plan_woche_schreiben_zeile`, envoyés par le coordinateur, staging puis prod.
Bancs : src/lib/__tests__/hotfix-lohn-ohne-pause-1113.test.js, src/__tests__/hotfix-lohn-ohne-pause-markieren-1113.test.js.

Note pour ③ : le jour où PAUSE_AUS_SCHICHTMODELL s'allume, l'Ist (lohn.js:848) lira aussi la pause du plan (« P45 »).
