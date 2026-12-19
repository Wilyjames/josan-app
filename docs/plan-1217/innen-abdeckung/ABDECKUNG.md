# Planspiel — couverture des intérieurs (relevé Chromium, scène du banc, données inventées)

Script : `scripts/planspiel-1218/innen-abdeckung.mjs` · 2026-12-19T00:41Z.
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
| (antraege) | 14 | 14 (0 · 14) | 13 | 14 | 14 | 0 | 0 | 0 | 0 | 14 | 0 | 14 |
| (as) | 2 | 2 (0 · 2) | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| (baustelle) | 5 | 5 (0 · 5) | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 5 | 0 | 5 |
| (berichte) | 44 | 44 (0 · 44) | 41 | 44 | 44 | 0 | 0 | 0 | 0 | 44 | 0 | 44 |
| (fahrgemeinschaft) | 8 | 8 (0 · 8) | 6 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| (finanzen) | 43 | 43 (0 · 43) | 37 | 43 | 43 | 0 | 0 | 0 | 0 | 43 | 0 | 43 |
| (fn) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (fuhrpark) | 32 | 32 (0 · 32) | 31 | 32 | 32 | 0 | 0 | 0 | 0 | 32 | 0 | 32 |
| (gewicht) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (kommunikation) | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| (kraftstoff) | 21 | 21 (0 · 21) | 19 | 21 | 21 | 0 | 0 | 0 | 0 | 21 | 0 | 21 |
| (material) | 22 | 22 (0 · 22) | 21 | 22 | 22 | 0 | 0 | 0 | 0 | 22 | 0 | 22 |
| (matrix) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (mitarbeiter) | 3 | 3 (0 · 3) | 2 | 3 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 |
| (mod) | 12 | 12 (0 · 12) | 12 | 0 | 0 | 12 | 0 | 0 | 0 | 0 | 0 | 0 |
| (profil) | 161 | 161 (0 · 161) | 156 | 160 | 161 | 0 | 0 | 0 | 0 | 161 | 0 | 161 |
| (projekte) | 34 | 34 (0 · 34) | 33 | 34 | 34 | 0 | 0 | 0 | 0 | 34 | 0 | 34 |
| (qm) | 37 | 37 (0 · 37) | 35 | 37 | 37 | 0 | 0 | 0 | 0 | 37 | 0 | 37 |
| (signale) | 138 | 138 (0 · 138) | 120 | 138 | 138 | 0 | 0 | 0 | 0 | 138 | 0 | 138 |
| (unterkunft) | 15 | 15 (0 · 15) | 14 | 15 | 15 | 0 | 0 | 0 | 0 | 15 | 0 | 15 |
| (ver) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (verh) | 2 | 2 (0 · 2) | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| (verwaltung) | 30 | 30 (0 · 30) | 30 | 30 | 30 | 0 | 0 | 0 | 0 | 30 | 0 | 30 |
| (weiche) | 1 | 1 (0 · 1) | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (wochenplan) | 72 | 72 (0 · 72) | 69 | 72 | 72 | 0 | 0 | 0 | 0 | 72 | 0 | 72 |
| (ww) | 3 | 3 (0 · 3) | 3 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| (ziel) | 4 | 4 (0 · 4) | 4 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 |
| (zwilling) | 338 | 338 (0 · 338) | 312 | 338 | 338 | 0 | 0 | 0 | 0 | 338 | 0 | 338 |
| Autopilot | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Bahnhof | 7 | 7 (7 · 0) | 7 | 7 | 7 | 0 | 0 | 0 | 0 | 7 | 0 | 7 |
| Baustelle | 23 | 23 (23 · 0) | 21 | 23 | 22 | 0 | 1 | 0 | 0 | 22 | 0 | 22 |
| Baustellen (Quartier) | 3 | 0 (0 · 0) | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 |
| Hand | 18 | 18 (0 · 18) | 17 | 18 | 18 | 0 | 0 | 0 | 0 | 18 | 0 | 18 |
| Katalog | 24 | 24 (1 · 23) | 21 | 24 | 24 | 0 | 0 | 0 | 0 | 24 | 0 | 24 |
| Kette | 53 | 53 (0 · 53) | 52 | 53 | 53 | 0 | 0 | 0 | 0 | 53 | 0 | 53 |
| Mitarbeiter | 1 | 1 (0 · 1) | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| Netz | 8 | 8 (1 · 7) | 7 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Organ des Zwillings | 7 | 7 (7 · 0) | 7 | 7 | 7 | 0 | 0 | 0 | 0 | 7 | 0 | 7 |
| Ort | 4 | 4 (4 · 0) | 4 | 4 | 4 | 0 | 0 | 0 | 0 | 4 | 0 | 4 |
| Profil | 18 | 18 (17 · 1) | 18 | 16 | 16 | 2 | 0 | 0 | 0 | 16 | 0 | 16 |
| Regelkreis | 8 | 8 (1 · 7) | 7 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Ressource / Bedingung | 9 | 9 (9 · 0) | 8 | 8 | 8 | 1 | 0 | 0 | 0 | 8 | 0 | 8 |
| Ring | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Signal | 47 | 47 (0 · 47) | 47 | 44 | 44 | 3 | 0 | 0 | 0 | 44 | 0 | 44 |
| Zwilling | 5 | 5 (1 · 4) | 3 | 5 | 5 | 0 | 0 | 0 | 0 | 5 | 0 | 5 |

Mitarbeiter (atteints par les liens « mitarbeiter:… » des modèles lus, pas de maison dans la ville) : 3 · innen 3 · verweigert 0 · echt 3 · NG 0 · suit KW 3

Erreurs de page : 0

## Profil einsatzleiter (KW 2026-W50 · 2026-W51 · 2026-W52)

| Type | éléments | dessinés (place · maison) | clic → lui | clic → Innen | ouvre | kein | rien | verweigert | aus/fehler | echt | NG | suit KW |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| (abl) | 3 | 3 (0 · 3) | 3 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| (antraege) | 14 | 14 (0 · 14) | 13 | 14 | 14 | 0 | 0 | 0 | 0 | 14 | 0 | 14 |
| (as) | 2 | 2 (0 · 2) | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| (baustelle) | 5 | 5 (0 · 5) | 5 | 5 | 5 | 0 | 0 | 0 | 0 | 5 | 0 | 5 |
| (berichte) | 44 | 44 (0 · 44) | 41 | 44 | 44 | 0 | 0 | 44 | 0 | 0 | 0 | 0 |
| (fahrgemeinschaft) | 8 | 8 (0 · 8) | 6 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| (finanzen) | 43 | 43 (0 · 43) | 37 | 43 | 43 | 0 | 0 | 0 | 0 | 43 | 0 | 43 |
| (fn) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (fuhrpark) | 32 | 32 (0 · 32) | 31 | 32 | 32 | 0 | 0 | 0 | 0 | 32 | 0 | 32 |
| (gewicht) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (kommunikation) | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| (kraftstoff) | 21 | 21 (0 · 21) | 19 | 21 | 21 | 0 | 0 | 21 | 0 | 0 | 0 | 0 |
| (material) | 22 | 22 (0 · 22) | 21 | 22 | 22 | 0 | 0 | 0 | 0 | 22 | 0 | 22 |
| (matrix) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (mitarbeiter) | 3 | 3 (0 · 3) | 2 | 3 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 |
| (mod) | 12 | 12 (0 · 12) | 12 | 0 | 0 | 12 | 0 | 0 | 0 | 0 | 0 | 0 |
| (profil) | 161 | 161 (0 · 161) | 156 | 160 | 161 | 0 | 0 | 147 | 0 | 14 | 0 | 14 |
| (projekte) | 34 | 34 (0 · 34) | 33 | 34 | 34 | 0 | 0 | 34 | 0 | 0 | 0 | 0 |
| (qm) | 37 | 37 (0 · 37) | 35 | 37 | 37 | 0 | 0 | 37 | 0 | 0 | 0 | 0 |
| (signale) | 138 | 138 (0 · 138) | 120 | 138 | 138 | 0 | 0 | 0 | 0 | 138 | 0 | 138 |
| (unterkunft) | 15 | 15 (0 · 15) | 14 | 15 | 15 | 0 | 0 | 0 | 0 | 15 | 0 | 15 |
| (ver) | 1 | 1 (0 · 1) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (verh) | 2 | 2 (0 · 2) | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| (verwaltung) | 30 | 30 (0 · 30) | 30 | 30 | 30 | 0 | 0 | 0 | 0 | 30 | 0 | 30 |
| (weiche) | 1 | 1 (0 · 1) | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| (wochenplan) | 72 | 72 (0 · 72) | 69 | 72 | 72 | 0 | 0 | 0 | 0 | 72 | 0 | 72 |
| (ww) | 3 | 3 (0 · 3) | 3 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| (ziel) | 4 | 4 (0 · 4) | 4 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 |
| (zwilling) | 338 | 338 (0 · 338) | 312 | 338 | 338 | 0 | 0 | 0 | 0 | 338 | 0 | 338 |
| Autopilot | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 1 | 0 | 7 | 0 | 7 |
| Bahnhof | 7 | 7 (7 · 0) | 7 | 7 | 7 | 0 | 0 | 3 | 0 | 4 | 0 | 4 |
| Baustelle | 22 | 22 (22 · 0) | 21 | 22 | 22 | 0 | 0 | 0 | 0 | 22 | 0 | 22 |
| Baustellen (Quartier) | 3 | 0 (0 · 0) | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 |
| Hand | 18 | 18 (0 · 18) | 17 | 18 | 18 | 0 | 0 | 3 | 0 | 15 | 0 | 15 |
| Katalog | 24 | 24 (1 · 23) | 21 | 24 | 24 | 0 | 0 | 0 | 0 | 24 | 0 | 24 |
| Kette | 53 | 53 (0 · 53) | 52 | 53 | 53 | 0 | 0 | 12 | 0 | 41 | 0 | 41 |
| Mitarbeiter | 1 | 1 (0 · 1) | 0 | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| Netz | 8 | 8 (1 · 7) | 7 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Organ des Zwillings | 7 | 7 (7 · 0) | 7 | 7 | 7 | 0 | 0 | 0 | 0 | 7 | 0 | 7 |
| Ort | 4 | 4 (4 · 0) | 4 | 4 | 4 | 0 | 0 | 0 | 0 | 4 | 0 | 4 |
| Profil | 18 | 18 (17 · 1) | 18 | 16 | 16 | 2 | 0 | 15 | 0 | 1 | 0 | 1 |
| Regelkreis | 8 | 8 (1 · 7) | 7 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Ressource / Bedingung | 9 | 9 (9 · 0) | 8 | 8 | 8 | 1 | 0 | 2 | 0 | 6 | 0 | 6 |
| Ring | 8 | 8 (0 · 8) | 8 | 8 | 8 | 0 | 0 | 0 | 0 | 8 | 0 | 8 |
| Signal | 47 | 47 (0 · 47) | 47 | 44 | 44 | 3 | 0 | 21 | 0 | 23 | 0 | 23 |
| Zwilling | 5 | 5 (1 · 4) | 3 | 5 | 5 | 0 | 0 | 0 | 0 | 5 | 0 | 5 |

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
| chefin | (antraege) | antraege | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ter.einreichen |
| chefin | (berichte) | berichte | clic : anderes (g5) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : g5.s2 |
| chefin | (berichte) | berichte | clic : anderes (ort.fenster) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : mod.berichte |
| chefin | (berichte) | berichte | clic : anderes (zeit.geist.kw50) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.N12 |
| chefin | (fahrgemeinschaft) | fahrgemeinschaft | clic : anderes (ort.fenster) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : mod.fahrgemeinschaft |
| chefin | (fahrgemeinschaft) | fahrgemeinschaft | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ter.licht |
| chefin | (finanzen) | finanzen | clic : anderes (ber.5) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ww.1227 |
| chefin | (finanzen) | finanzen | clic : anderes (g7) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : ww.1284, ww.45 |
| chefin | (finanzen) | finanzen | clic : anderes (netz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : fn.buchhaltung, fn.rechnungswesen |
| chefin | (finanzen) | finanzen | clic : anderes (ring.soll) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.S8 |
| chefin | (fuhrpark) | fuhrpark | clic : anderes (netz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : abl.strafzettel |
| chefin | (kraftstoff) | kraftstoff | clic : anderes (ort.fenster) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : mod.fuel |
| chefin | (kraftstoff) | kraftstoff | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ter.tank |
| chefin | (material) | material | clic : anderes (netz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : fn.material_logistik |
| chefin | (mitarbeiter) | mitarbeiter | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ter.punkte |
| chefin | (profil) | profil | clic : anderes (Zeile) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ver.teamleiter.einsatzleiter |
| chefin | (profil) | profil | clic : anderes (g3) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ziel.einsatzleiter.1 |
| chefin | (profil) | profil | clic : anderes (luecke) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : hebel.teamleiter.4 |
| chefin | (profil) | profil | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ziel.teamleiter.3 |
| chefin | (profil) | profil | clic : anderes (schicht) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : karte.fahrgemeinschaft |
| chefin | (projekte) | projekte | clic : anderes (zeit.geist.kw49) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.S12 |
| chefin | (qm) | qm | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ter.aushang |
| chefin | (qm) | qm | clic : anderes (zw.tuerme) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : regler.ziele |
| chefin | (signale) | signale | clic : anderes (ev.baustellenende) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : stoer.panne |
| chefin | (signale) | signale | clic : anderes (kat) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : ber.2, ww.1053 |
| chefin | (signale) | signale | clic : anderes (org.vorschlag) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : aus, aus.2 |
| chefin | (signale) | signale | clic : anderes (ort.fenster) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : mod.koord, mod.lage |
| chefin | (signale) | signale | clic : anderes (sig.licht) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : start.2 |
| chefin | (signale) | signale | clic : anderes (zeit.ph.ph021) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : zeit.f.lage |
| chefin | (signale) | signale | clic : anderes (zw.tuerme) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 9 : aus.13, aus.16.1, aus.16.3, aus.5.3, aus.7, aus.8.1 … |
| chefin | (unterkunft) | unterkunft | clic : anderes (ring.stell) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.U4 |
| chefin | (weiche) | — | clic : anderes (sig.pflicht_vor_einsatz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : weiche.personal_lohn |
| chefin | (wochenplan) | wochenplan | clic : anderes (g3) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : frische.g3 |
| chefin | (wochenplan) | wochenplan | clic : anderes (ring.stell) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.P4 |
| chefin | (wochenplan) | wochenplan | clic : anderes (zeit.ph.ph054) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ww.1354 |
| chefin | (zwilling) | zwilling | clic : anderes (kachel.ausnahmen) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.Z15 |
| chefin | (zwilling) | zwilling | clic : anderes (kat) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : ber.9, ww.58 |
| chefin | (zwilling) | zwilling | clic : anderes (kat.regel.1) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ki.feder |
| chefin | (zwilling) | zwilling | clic : anderes (kat.regel.2) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.J2 |
| chefin | (zwilling) | zwilling | clic : anderes (netz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : fn.einsatzleitung |
| chefin | (zwilling) | zwilling | clic : anderes (org.gedaechtnis) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : zeit.kw49, zeit.kw50 |
| chefin | (zwilling) | zwilling | clic : anderes (ort.zeit) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 4 : zeit.f.kette, zeit.ph.ph051, zeit.ph.ph059, zeit.ph.ph061 |
| chefin | (zwilling) | zwilling | clic : anderes (ring.ist) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ww.1364 |
| chefin | (zwilling) | zwilling | clic : anderes (rk.stoerung) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ww.1066 |
| chefin | (zwilling) | zwilling | clic : anderes (rk.ziel) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.J19 |
| chefin | (zwilling) | zwilling | clic : anderes (sim.ereignisse) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.Z23 |
| chefin | (zwilling) | zwilling | clic : anderes (soll.rang.6) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ww.30 |
| chefin | (zwilling) | zwilling | clic : anderes (zeit.ph.ph054) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : motor.uhr |
| chefin | (zwilling) | zwilling | clic : anderes (zeit.ph.ph062) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : zeit.jetzt, zeit.ph.ph047 |
| chefin | (zwilling) | zwilling | clic : anderes (zw.tuerme) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 6 : as.LN8, as.N6, as.S2, regler.uebersicht, soll.rang.4, ww.1309 |
| chefin | Baustelle | baustelle | clic : anderes (bau.3e651a5d) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : bau.611f2526 |
| chefin | Baustelle | — | clic : anderes (bau.18ce024b) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : bau.1c36798f |
| chefin | Baustelle | — | rien | PLANSPIEL (host/innen.js#innenWas) | 1 : bau.1c36798f |
| chefin | Hand | material | clic : anderes (kette.sollfaden) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : hand.9b376beb9c |
| chefin | Katalog | zwilling | clic : anderes (ber.6) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : kat.dom.zentral |
| chefin | Katalog | zwilling | clic : anderes (kat) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : kat.dom.terrain |
| chefin | Katalog | zwilling | clic : anderes (kat.regel.1) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : kat.regel.8 |
| chefin | Kette | wochenplan | clic : anderes (org.haende) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : kette.abwesenheit |
| chefin | Mitarbeiter | mitarbeiter | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ma.band |
| chefin | Netz | zwilling | clic : anderes (netz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : netz.motor |
| chefin | Regelkreis | zwilling | clic : anderes (zeit.achse) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : rk.lernen |
| chefin | Ressource / Bedingung | wochenplan | clic : anderes (ort.kanal) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : bed.gleis |
| chefin | Zwilling | zwilling | clic : anderes (zw.tuerme) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : zw.kompass, zw.leitstand |
| einsatzleiter | (antraege) | antraege | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ter.einreichen |
| einsatzleiter | (berichte) | berichte | clic : anderes (g5) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : g5.s2 |
| einsatzleiter | (berichte) | berichte | clic : anderes (ort.fenster) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : mod.berichte |
| einsatzleiter | (berichte) | berichte | clic : anderes (zeit.geist.kw50) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.N12 |
| einsatzleiter | (fahrgemeinschaft) | fahrgemeinschaft | clic : anderes (ort.fenster) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : mod.fahrgemeinschaft |
| einsatzleiter | (fahrgemeinschaft) | fahrgemeinschaft | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ter.licht |
| einsatzleiter | (finanzen) | finanzen | clic : anderes (ber.5) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ww.1227 |
| einsatzleiter | (finanzen) | finanzen | clic : anderes (g7) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : ww.1284, ww.45 |
| einsatzleiter | (finanzen) | finanzen | clic : anderes (netz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : fn.buchhaltung, fn.rechnungswesen |
| einsatzleiter | (finanzen) | finanzen | clic : anderes (ring.soll) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.S8 |
| einsatzleiter | (fuhrpark) | fuhrpark | clic : anderes (netz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : abl.strafzettel |
| einsatzleiter | (kraftstoff) | kraftstoff | clic : anderes (ort.fenster) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : mod.fuel |
| einsatzleiter | (kraftstoff) | kraftstoff | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ter.tank |
| einsatzleiter | (material) | material | clic : anderes (netz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : fn.material_logistik |
| einsatzleiter | (mitarbeiter) | mitarbeiter | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ter.punkte |
| einsatzleiter | (profil) | profil | clic : anderes (Zeile) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ver.teamleiter.einsatzleiter |
| einsatzleiter | (profil) | profil | clic : anderes (g3) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ziel.einsatzleiter.1 |
| einsatzleiter | (profil) | profil | clic : anderes (luecke) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : hebel.teamleiter.4 |
| einsatzleiter | (profil) | profil | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ziel.teamleiter.3 |
| einsatzleiter | (profil) | profil | clic : anderes (schicht) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : karte.fahrgemeinschaft |
| einsatzleiter | (projekte) | projekte | clic : anderes (zeit.geist.kw49) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.S12 |
| einsatzleiter | (qm) | qm | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ter.aushang |
| einsatzleiter | (qm) | qm | clic : anderes (zw.tuerme) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : regler.ziele |
| einsatzleiter | (signale) | signale | clic : anderes (ev.baustellenende) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : stoer.panne |
| einsatzleiter | (signale) | signale | clic : anderes (kat) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : ber.2, ww.1053 |
| einsatzleiter | (signale) | signale | clic : anderes (org.vorschlag) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : aus, aus.2 |
| einsatzleiter | (signale) | signale | clic : anderes (ort.fenster) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : mod.koord, mod.lage |
| einsatzleiter | (signale) | signale | clic : anderes (sig.licht) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : start.2 |
| einsatzleiter | (signale) | signale | clic : anderes (zeit.ph.ph021) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : zeit.f.lage |
| einsatzleiter | (signale) | signale | clic : anderes (zw.tuerme) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 9 : aus.13, aus.16.1, aus.16.3, aus.5.3, aus.7, aus.8.1 … |
| einsatzleiter | (unterkunft) | unterkunft | clic : anderes (ring.stell) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.U4 |
| einsatzleiter | (weiche) | — | clic : anderes (sig.pflicht_vor_einsatz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : weiche.personal_lohn |
| einsatzleiter | (wochenplan) | wochenplan | clic : anderes (g3) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : frische.g3 |
| einsatzleiter | (wochenplan) | wochenplan | clic : anderes (ring.stell) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.P4 |
| einsatzleiter | (wochenplan) | wochenplan | clic : anderes (zeit.ph.ph054) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ww.1354 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (kachel.ausnahmen) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.Z15 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (kat) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : ber.9, ww.58 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (kat.regel.1) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ki.feder |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (kat.regel.2) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.J2 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (netz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : fn.einsatzleitung |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (org.gedaechtnis) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : zeit.kw49, zeit.kw50 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (ort.zeit) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 4 : zeit.f.kette, zeit.ph.ph051, zeit.ph.ph059, zeit.ph.ph061 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (ring.ist) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ww.1364 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (rk.stoerung) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ww.1066 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (rk.ziel) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.J19 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (sim.ereignisse) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : as.Z23 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (soll.rang.6) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ww.30 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (zeit.ph.ph054) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : motor.uhr |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (zeit.ph.ph062) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : zeit.jetzt, zeit.ph.ph047 |
| einsatzleiter | (zwilling) | zwilling | clic : anderes (zw.tuerme) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 6 : as.LN8, as.N6, as.S2, regler.uebersicht, soll.rang.4, ww.1309 |
| einsatzleiter | Baustelle | baustelle | clic : anderes (bau.3e651a5d) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : bau.611f2526 |
| einsatzleiter | Hand | material | clic : anderes (kette.sollfaden) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : hand.9b376beb9c |
| einsatzleiter | Katalog | zwilling | clic : anderes (ber.6) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : kat.dom.zentral |
| einsatzleiter | Katalog | zwilling | clic : anderes (kat) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : kat.dom.terrain |
| einsatzleiter | Katalog | zwilling | clic : anderes (kat.regel.1) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : kat.regel.8 |
| einsatzleiter | Kette | wochenplan | clic : anderes (org.haende) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : kette.abwesenheit |
| einsatzleiter | Mitarbeiter | mitarbeiter | clic : anderes (prof.mitarbeiter) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : ma.band |
| einsatzleiter | Netz | zwilling | clic : anderes (netz) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : netz.motor |
| einsatzleiter | Regelkreis | zwilling | clic : anderes (zeit.achse) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : rk.lernen |
| einsatzleiter | Ressource / Bedingung | wochenplan | clic : anderes (ort.kanal) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 1 : bed.gleis |
| einsatzleiter | Zwilling | zwilling | clic : anderes (zw.tuerme) | PLANSPIEL (p3-karte : maison masquée par un autre élément) | 2 : zw.kompass, zw.leitstand |
