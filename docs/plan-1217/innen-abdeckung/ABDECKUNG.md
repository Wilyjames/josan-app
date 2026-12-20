# Planspiel — couverture des intérieurs (relevé Chromium, scène du banc, données inventées)

Script : `scripts/planspiel-1218/innen-abdeckung.mjs` · 2026-12-19T01:10Z.
Colonnes :
- **ouvre** : `was()` rend un intérieur ;
- **kein** : « kein Inneres », voulu (Lohn, …) ;
- **rien** : un clic n'ouvre rien, c'est un TROU ;
- **verweigert** : le profil n'y a pas droit ;
- **echt** : objets lus ;
- **NG** : « nicht gelesen » seulement ;
- **suit KW** : le modèle change entre KW−1 et KW+1, ou il dit lire la KW demandée (stand.kw) ; Zwilling compté « hors KW, voulu ».
- **Signale** : ort.kanal (la Lage) ouvre l'intérieur Signale (zuordnung.py, COORD 18.12) ; chaque sig.* ouvre l'intérieur Signale filtré sur son type (§2c, PLANSPIEL-2 19.12).
- **dessinés** (PLANSPIEL-2, 19.12) : place (nœud DOM `.o[data-o]`) ou maison du canevas (`PL.karte.haus`) ; avant, seules les places étaient comptées.
- **versteckt** : place présente mais cachée (ex. bs.A/B/C, clé Baustellen AUS) : pas comptée comme dessinée, pas un trou.
- **clic → lui** : un vrai geste à l'écran (pointerdown + pointerup) sur l'élément est résolu par la ville vers CET élément ; **clic → Innen** : l'intérieur s'ouvre alors (`[data-innen]`). Un élément dessiné dont le clic tombe ailleurs ou nulle part est un TROU (« clic »).

## Profil chefin (KW 2026-W50 · 2026-W51 · 2026-W52)

| Type | éléments | dessinés (place · maison) | clic → lui | clic → Innen | ouvre | kein | rien | verweigert | aus/fehler | echt | NG | suit KW |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| (abl) | 3 | 3 (0 · 3) | 3 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| (antraege) | 14 | 14 (0 · 14) | 14 | 14 | 14 | 0 | 0 | 0 | 0 | 14 | 0 | 14 |
| (as) | 2 | 2 (0 · 2) | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| (baustelle) | 5 | 5 (0 · 5) | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 5 | 0 | 5 |
| (berichte) | 44 | 44 (0 · 44) | 44 | 44 | 44 | 0 | 0 | 0 | 0 | 44 | 0 | 44 |
| (fahrgemeinschaft) | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| (finanzen) | 43 | 43 (0 · 43) | 43 | 43 | 43 | 0 | 0 | 0 | 0 | 43 | 0 | 43 |
| (fn) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (fuhrpark) | 32 | 32 (0 · 32) | 32 | 32 | 32 | 0 | 0 | 0 | 0 | 32 | 0 | 32 |
| (gewicht) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (kommunikation) | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| (kraftstoff) | 21 | 21 (0 · 21) | 21 | 21 | 21 | 0 | 0 | 0 | 0 | 21 | 0 | 21 |
| (material) | 22 | 22 (0 · 22) | 22 | 22 | 22 | 0 | 0 | 0 | 0 | 22 | 0 | 22 |
| (matrix) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (mitarbeiter) | 3 | 3 (0 · 3) | 3 | 3 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 |
| (mod) | 12 | 12 (0 · 12) | 12 | 0 | 0 | 12 | 0 | 0 | 0 | 0 | 0 | 0 |
| (profil) | 161 | 161 (0 · 161) | 161 | 161 | 161 | 0 | 0 | 0 | 0 | 161 | 0 | 161 |
| (projekte) | 34 | 34 (0 · 34) | 34 | 34 | 34 | 0 | 0 | 0 | 0 | 34 | 0 | 34 |
| (qm) | 37 | 37 (0 · 37) | 37 | 37 | 37 | 0 | 0 | 0 | 0 | 37 | 0 | 37 |
| (signale) | 138 | 138 (0 · 138) | 138 | 138 | 138 | 0 | 0 | 0 | 0 | 138 | 0 | 138 |
| (unterkunft) | 15 | 15 (0 · 15) | 15 | 15 | 15 | 0 | 0 | 0 | 0 | 15 | 0 | 15 |
| (ver) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (verh) | 2 | 2 (0 · 2) | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| (verwaltung) | 30 | 30 (0 · 30) | 30 | 30 | 30 | 0 | 0 | 0 | 0 | 30 | 0 | 30 |
| (weiche) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (wochenplan) | 72 | 72 (0 · 72) | 72 | 72 | 72 | 0 | 0 | 0 | 0 | 72 | 0 | 72 |
| (ww) | 3 | 3 (0 · 3) | 3 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| (ziel) | 4 | 4 (0 · 4) | 4 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 |
| (zwilling) | 338 | 338 (0 · 338) | 338 | 338 | 338 | 0 | 0 | 0 | 0 | 338 | 0 | 338 |
| Autopilot | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Bahnhof | 7 | 7 (7 · 0) | 7 | 7 | 7 | 0 | 0 | 0 | 0 | 7 | 0 | 7 |
| Baustelle | 23 | 23 (23 · 0) | 23 | 22 | 22 | 0 | 1 | 0 | 0 | 22 | 0 | 22 |
| Baustellen (Quartier) | 3 | 0 (0 · 0) | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 |
| Hand | 18 | 18 (0 · 18) | 18 | 18 | 18 | 0 | 0 | 0 | 0 | 18 | 0 | 18 |
| Katalog | 24 | 24 (1 · 23) | 24 | 24 | 24 | 0 | 0 | 0 | 0 | 24 | 0 | 24 |
| Kette | 53 | 53 (0 · 53) | 53 | 53 | 53 | 0 | 0 | 0 | 0 | 53 | 0 | 53 |
| Mitarbeiter | 1 | 1 (0 · 1) | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| Netz | 8 | 8 (1 · 7) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Organ des Zwillings | 7 | 7 (7 · 0) | 7 | 7 | 7 | 0 | 0 | 0 | 0 | 7 | 0 | 7 |
| Ort | 4 | 4 (4 · 0) | 4 | 4 | 4 | 0 | 0 | 0 | 0 | 4 | 0 | 4 |
| Profil | 18 | 18 (17 · 1) | 18 | 16 | 16 | 2 | 0 | 0 | 0 | 16 | 0 | 16 |
| Regelkreis | 8 | 8 (1 · 7) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Ressource / Bedingung | 9 | 9 (9 · 0) | 9 | 8 | 8 | 1 | 0 | 0 | 0 | 8 | 0 | 8 |
| Ring | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Signal | 47 | 47 (0 · 47) | 47 | 44 | 44 | 3 | 0 | 0 | 0 | 44 | 0 | 44 |
| Zwilling | 5 | 5 (1 · 4) | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 5 | 0 | 5 |

Mitarbeiter (atteints par les liens « mitarbeiter:… » des modèles lus, pas de maison dans la ville) : 3 · innen 3 · verweigert 0 · echt 3 · NG 0 · suit KW 3

Erreurs de page : 0

## Profil einsatzleiter (KW 2026-W50 · 2026-W51 · 2026-W52)

| Type | éléments | dessinés (place · maison) | clic → lui | clic → Innen | ouvre | kein | rien | verweigert | aus/fehler | echt | NG | suit KW |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| (abl) | 3 | 3 (0 · 3) | 3 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| (antraege) | 14 | 14 (0 · 14) | 14 | 14 | 14 | 0 | 0 | 0 | 0 | 14 | 0 | 14 |
| (as) | 2 | 2 (0 · 2) | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| (baustelle) | 5 | 5 (0 · 5) | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 5 | 0 | 5 |
| (berichte) | 44 | 44 (0 · 44) | 44 | 44 | 44 | 0 | 0 | 44 | 0 | 0 | 0 | 0 |
| (fahrgemeinschaft) | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| (finanzen) | 43 | 43 (0 · 43) | 43 | 43 | 43 | 0 | 0 | 0 | 0 | 43 | 0 | 43 |
| (fn) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (fuhrpark) | 32 | 32 (0 · 32) | 32 | 32 | 32 | 0 | 0 | 0 | 0 | 32 | 0 | 32 |
| (gewicht) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (kommunikation) | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| (kraftstoff) | 21 | 21 (0 · 21) | 21 | 21 | 21 | 0 | 0 | 21 | 0 | 0 | 0 | 0 |
| (material) | 22 | 22 (0 · 22) | 22 | 22 | 22 | 0 | 0 | 0 | 0 | 22 | 0 | 22 |
| (matrix) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (mitarbeiter) | 3 | 3 (0 · 3) | 3 | 3 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 |
| (mod) | 12 | 12 (0 · 12) | 12 | 0 | 0 | 12 | 0 | 0 | 0 | 0 | 0 | 0 |
| (profil) | 161 | 161 (0 · 161) | 161 | 161 | 161 | 0 | 0 | 147 | 0 | 14 | 0 | 14 |
| (projekte) | 34 | 34 (0 · 34) | 34 | 34 | 34 | 0 | 0 | 34 | 0 | 0 | 0 | 0 |
| (qm) | 37 | 37 (0 · 37) | 37 | 37 | 37 | 0 | 0 | 37 | 0 | 0 | 0 | 0 |
| (signale) | 138 | 138 (0 · 138) | 138 | 138 | 138 | 0 | 0 | 0 | 0 | 138 | 0 | 138 |
| (unterkunft) | 15 | 15 (0 · 15) | 15 | 15 | 15 | 0 | 0 | 0 | 0 | 15 | 0 | 15 |
| (ver) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (verh) | 2 | 2 (0 · 2) | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| (verwaltung) | 30 | 30 (0 · 30) | 30 | 30 | 30 | 0 | 0 | 0 | 0 | 30 | 0 | 30 |
| (weiche) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (wochenplan) | 72 | 72 (0 · 72) | 72 | 72 | 72 | 0 | 0 | 0 | 0 | 72 | 0 | 72 |
| (ww) | 3 | 3 (0 · 3) | 3 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| (ziel) | 4 | 4 (0 · 4) | 4 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 |
| (zwilling) | 338 | 338 (0 · 338) | 338 | 338 | 338 | 0 | 0 | 0 | 0 | 338 | 0 | 338 |
| Autopilot | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 1 | 0 | 7 | 0 | 7 |
| Bahnhof | 7 | 7 (7 · 0) | 7 | 7 | 7 | 0 | 0 | 3 | 0 | 4 | 0 | 4 |
| Baustelle | 22 | 22 (22 · 0) | 22 | 22 | 22 | 0 | 0 | 0 | 0 | 22 | 0 | 22 |
| Baustellen (Quartier) | 3 | 0 (0 · 0) | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 |
| Hand | 18 | 18 (0 · 18) | 18 | 18 | 18 | 0 | 0 | 3 | 0 | 15 | 0 | 15 |
| Katalog | 24 | 24 (1 · 23) | 24 | 24 | 24 | 0 | 0 | 0 | 0 | 24 | 0 | 24 |
| Kette | 53 | 53 (0 · 53) | 53 | 53 | 53 | 0 | 0 | 12 | 0 | 41 | 0 | 41 |
| Mitarbeiter | 1 | 1 (0 · 1) | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| Netz | 8 | 8 (1 · 7) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Organ des Zwillings | 7 | 7 (7 · 0) | 7 | 7 | 7 | 0 | 0 | 0 | 0 | 7 | 0 | 7 |
| Ort | 4 | 4 (4 · 0) | 4 | 4 | 4 | 0 | 0 | 0 | 0 | 4 | 0 | 4 |
| Profil | 18 | 18 (17 · 1) | 18 | 16 | 16 | 2 | 0 | 15 | 0 | 1 | 0 | 1 |
| Regelkreis | 8 | 8 (1 · 7) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Ressource / Bedingung | 9 | 9 (9 · 0) | 9 | 8 | 8 | 1 | 0 | 2 | 0 | 6 | 0 | 6 |
| Ring | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Signal | 47 | 47 (0 · 47) | 47 | 44 | 44 | 3 | 0 | 21 | 0 | 23 | 0 | 23 |
| Zwilling | 5 | 5 (1 · 4) | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 5 | 0 | 5 |

Mitarbeiter (atteints par les liens « mitarbeiter:… » des modèles lus, pas de maison dans la ville) : 3 · innen 3 · verweigert 0 · echt 3 · NG 0 · suit KW 3

Erreurs de page : 0

## Profil mitarbeiter

Pas d'onglet Planspiel pour ce profil (la ville ne lui est pas ouverte) : rien à ouvrir, voulu.

## Sources jamais reçues par les lecteurs (« nicht gelesen » dans le modèle)

| source | domaines qui la demandent |
|---|---|
| antraege | antraege, mitarbeiter |
| auditmappen | qm |
| dossiers | baustelle, mitarbeiter, profil |
| einweisungen | qm |
| faeden | kommunikation |
| fahrgemeinschaft | mitarbeiter |
| fahrgemeinschaften | fahrgemeinschaft |
| fahrten | fuhrpark |
| fahrzeuge | baustelle, kraftstoff |
| karte | signale |
| lager | baustelle |
| leitstand | kraftstoff |
| live | zwilling |
| ln | baustelle, mitarbeiter |
| material | baustelle |
| meldungen | signale |
| nachrichten | kommunikation, mitarbeiter |
| nachtraege | projekte |
| nichtkonformitaeten | qm |
| probleme | fahrgemeinschaft |
| projekte | projekte |
| rechnreg | finanzen |
| schalter | profil |
| schirme | profil |
| schulungen | qm |
| signale | antraege, baustelle, berichte, fahrgemeinschaft, finanzen, fuhrpark, kommunikation, kraftstoff, material, projekte, qm, unterkunft, verwaltung, wochenplan |
| sperren | wochenplan |
| tagesberichte | baustelle, mitarbeiter |
| tankanfragen | mitarbeiter |
| tbStand | berichte |
| uebersicht | fuhrpark, material |
| unfaelle | qm |
| unterkuenfte | unterkunft |
| unterkunft | baustelle, mitarbeiter |
| verwaltung | material, verwaltung |
| vorschlaege | fahrgemeinschaft |

## Trous (par domaine)

| Profil | Type | domaine | trou | à qui | éléments |
|---|---|---|---|---|---|
| chefin | Baustelle | — | rien | PLANSPIEL (host/innen.js#innenWas) | 1 : bau.1c36798f |
