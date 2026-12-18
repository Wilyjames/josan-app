# Planspiel — couverture des intérieurs (relevé Chromium, scène du banc, données inventées)

Script : `scripts/planspiel-1218/innen-abdeckung.mjs` · 2026-12-18T23:00Z.
Colonnes :
- **ouvre** : `was()` rend un intérieur ;
- **kein** : « kein Inneres », voulu (Lohn, …) ;
- **rien** : un clic n'ouvre rien, c'est un TROU ;
- **verweigert** : le profil n'y a pas droit ;
- **echt** : objets lus ;
- **NG** : « nicht gelesen » seulement ;
- **suit KW** : le modèle change entre KW−1 et KW+1.

## Profil chefin (KW 2026-W50 · 2026-W51 · 2026-W52)

| Type | éléments | ouvre | kein | rien | verweigert | aus/fehler | echt | NG | suit KW |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Bahnhof | 7 | 7 | 0 | 0 | 0 | 0 | 7 | 0 | 5 |
| Baustelle | 23 | 22 | 0 | 1 | 0 | 0 | 22 | 0 | 22 |
| Baustellen (Quartier) | 3 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 |
| Katalog | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| Netz | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| Organ des Zwillings | 7 | 7 | 0 | 0 | 0 | 0 | 7 | 0 | 1 |
| Ort | 4 | 4 | 0 | 0 | 0 | 0 | 4 | 0 | 1 |
| Profil | 17 | 15 | 2 | 0 | 0 | 0 | 15 | 0 | 15 |
| Regelkreis | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| Ressource / Bedingung | 9 | 8 | 1 | 0 | 0 | 0 | 8 | 0 | 5 |
| Zwilling | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |

Mitarbeiter (atteints par les liens « mitarbeiter:… » des modèles lus, pas de maison dans la ville) : 3 · innen 3 · verweigert 0 · echt 3 · NG 0 · suit KW 3

Erreurs de page : 0

## Profil einsatzleiter (KW 2026-W50 · 2026-W51 · 2026-W52)

| Type | éléments | ouvre | kein | rien | verweigert | aus/fehler | echt | NG | suit KW |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Bahnhof | 7 | 7 | 0 | 0 | 3 | 0 | 4 | 0 | 2 |
| Baustelle | 22 | 22 | 0 | 0 | 0 | 0 | 22 | 0 | 22 |
| Baustellen (Quartier) | 3 | 3 | 0 | 0 | 0 | 0 | 3 | 0 | 3 |
| Katalog | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| Netz | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| Organ des Zwillings | 7 | 7 | 0 | 0 | 0 | 0 | 7 | 0 | 1 |
| Ort | 4 | 4 | 0 | 0 | 0 | 0 | 4 | 0 | 1 |
| Profil | 17 | 15 | 2 | 0 | 14 | 0 | 1 | 0 | 1 |
| Regelkreis | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| Ressource / Bedingung | 9 | 8 | 1 | 0 | 2 | 0 | 6 | 0 | 4 |
| Zwilling | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |

Mitarbeiter (atteints par les liens « mitarbeiter:… » des modèles lus, pas de maison dans la ville) : 3 · innen 3 · verweigert 0 · echt 3 · NG 0 · suit KW 3

Erreurs de page : 0

## Profil mitarbeiter

Pas d'onglet Planspiel pour ce profil (la ville ne lui est pas ouverte) : rien à ouvrir, voulu.

## Sources jamais reçues par les lecteurs (« nicht gelesen » dans le modèle)

| source | domaines qui la demandent |
|---|---|
| antraege | mitarbeiter |
| auditmappen | qm |
| dossiers | baustelle, mitarbeiter, profil |
| einweisungen | qm |
| faeden | kommunikation |
| fahrgemeinschaft | mitarbeiter |
| fahrgemeinschaften | fahrgemeinschaft |
| fahrten | fuhrpark |
| fahrzeuge | baustelle, kraftstoff |
| lager | baustelle |
| leitstand | kraftstoff |
| live | zwilling |
| ln | baustelle, mitarbeiter |
| material | baustelle |
| nachrichten | kommunikation, mitarbeiter |
| nachtraege | projekte |
| nichtkonformitaeten | qm |
| probleme | fahrgemeinschaft |
| projekte | projekte |
| rechnreg | finanzen |
| schalter | profil |
| schirme | profil |
| schulungen | qm |
| signale | baustelle, berichte, fahrgemeinschaft, finanzen, fuhrpark, kommunikation, kraftstoff, material, projekte, qm, unterkunft, verwaltung, wochenplan |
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
| chefin | Bahnhof | finanzen | suit pas la KW | PLANSPIEL-2 (son lecteur) | 2 : g6, g7 |
| chefin | Baustelle | — | rien | PLANSPIEL (host/innen.js#innenWas) | 1 : bau.1c36798f |
| chefin | Katalog | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : kat |
| chefin | Netz | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : netz |
| chefin | Organ des Zwillings | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 6 : org.gedaechtnis, org.haende, org.sim, org.sinne, org.voraus, org.vorschlag |
| chefin | Ort | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 3 : ort.fenster, ort.umsetzung, ort.zeit |
| chefin | Regelkreis | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : rk.stoerung |
| chefin | Ressource / Bedingung | fuhrpark | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : bed.fahrzeug |
| chefin | Ressource / Bedingung | kraftstoff | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : bed.kraftstoff |
| chefin | Ressource / Bedingung | material | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : bed.material |
| chefin | Zwilling | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : zw.tuerme |
| einsatzleiter | Bahnhof | finanzen | suit pas la KW | PLANSPIEL-2 (son lecteur) | 2 : g6, g7 |
| einsatzleiter | Katalog | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : kat |
| einsatzleiter | Netz | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : netz |
| einsatzleiter | Organ des Zwillings | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 6 : org.gedaechtnis, org.haende, org.sim, org.sinne, org.voraus, org.vorschlag |
| einsatzleiter | Ort | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 3 : ort.fenster, ort.umsetzung, ort.zeit |
| einsatzleiter | Regelkreis | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : rk.stoerung |
| einsatzleiter | Ressource / Bedingung | fuhrpark | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : bed.fahrzeug |
| einsatzleiter | Ressource / Bedingung | material | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : bed.material |
| einsatzleiter | Zwilling | zwilling | suit pas la KW | PLANSPIEL-2 (son lecteur) | 1 : zw.tuerme |
