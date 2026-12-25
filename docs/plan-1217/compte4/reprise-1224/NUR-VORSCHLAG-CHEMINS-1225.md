# Planification et paie : ce qui s'écrit sans passer par `vernetzung_stufe` (Z4, 25.12.2026)

Lu sur `c4/zug52-stand-1318`. « Vérifié » = rejoué au banc ou relu ligne par ligne par Z4. Les autres lignes viennent d'une lecture du code, sans banc.

## Fermé sur `c4/ln-angekuendigt-1225` (668c7d94f0545f4d662415bd9acdf9e2d8cd362f)
| Trou | Où | Avant | Après |
|---|---|---|---|
| Un ordre déjà annoncé quand la clé s'allume | `vernetzung_tick` (20261224013500) ; `zwilling_stopp_haelt` (20261223205000:25) | vérifié : partait seul après le délai | attend un Ja (migration 20261224020000) |
| Un ordre neuf de planification | `zwilling_auftrag_anlegen` | vérifié : refusé (400), donc plus aucune proposition | naît à 3, « wartet_ja » |
| Ersatz écrit par le serveur (`zwilling-ersatz`, chaque minute) | `zwilling_ersatz_reif` (20261224017200:34) | prenait un ancien ordre de niveau 4 | bloqué par la même garde |
| Tausch accordé, inscrit seul au plan dès qu'un écran l'affiche | `src/modules/autopilotPlanung/tauschAuto.js:62` | seul, si « plan » est à 4 et les trois clés allumées | plus jamais seul ; le bouton reste |

## Fermé sur `c4/abwesend-mit-ja-1225` (a8d3687e8ee)
Les n° 1 et 2 ci-dessous : une question avec Ja dans « Mein Zwilling », seule seulement si `D1.app.abwesenheitAbgleich` est réglé exprès à 4 ; au serveur pareil (migration 20261224021000). Vérifié au banc, 1440 et 390 : `scripts/dossier-1225/abwesend.mjs`.

## Reste ouvert : une décision par ligne (n° 3 à 8)
| N° | Ce qui s'écrit seul | Où | Clé | Proposition |
|---|---|---|---|---|
| 1 | Absence acceptée : la Schicht confirmée redevient « noch unsicher » ou « abgelehnt », Planungsfall ouvert, cloches | client `src/legacy/App.jsx:7631` → `src/modules/bestaetigung/repository.js:991`, à l'ouverture de la semaine (vérifié) | aucune, actif | l'ouvrir comme Planungsfall avec un Ja de l'Einsatzleitung, ne plus changer la confirmation seul |
| 2 | La même chose au serveur, toutes les 15 min | `abwesenheit_abgleich_ticken` (20261223147200:10) | `abwesenheit:abgleich_server_1223` | la laisser éteinte, ou même règle que 1 |
| 3 | Fahrgemeinschaft « Bestätigt » → « Problem », cloches | `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:61` → `repository.js:1438` (déclencheur vérifié) | aucune, actif | c'est un avertissement : ni conducteur ni passager ne change. Garder |
| 4 | Semaine courante manquante créée, vide | `src/legacy/App.jsx:1562` → `src/lib/laufendeWoche.js:90` | aucune, actif | garder : aucune personne, aucun véhicule |
| 5 | Sakra changé : ligne GSM-R posée ou retirée | `src/hooks/useSakraGsmrAbgleich.js`, `App.jsx:7655` | `plan:sakra_gsmr_auto_1203` | suite directe du geste de la même personne. Garder |
| 6 | Austritt : véhicule libéré, lit fermé, places de Fahrgemeinschaft vidées | `src/modules/verwaltung/repository.js:1155` | aucune | la boîte de confirmation n'annonce que les Schichten : y ajouter le reste |
| 7 | « Nicht durchgeführt » : conducteur marqué manquant ; jour annulé : Fahrgemeinschaft dissoute | `durchfuehrung/repository.js:99` ; `App.jsx:9034` → `fahrgemeinschaft/repository.js:1390` | aucune | suite d'un geste humain, à faire dire dans la question |
| 8 | Krank accordé : heures déjà pointées remises « offen » | `src/modules/abwesenheit/ohneSchirm1224.js:95` | — | touche la paie : à montrer avant le Ja |

## Regardé, n'écrit ni plan ni paie
`stufe4_lauf`, `zwilling_fenster_lauf`, `zuordnung_suchen_1223`, `lohnkosten-rechnen` (statistique), `zwilling-nacht` (essais), `smart_dauerauftraege_vorbereiten` (attend un Ja), les crons de rappel, `backfill` (aucun cron ne l'appelle).

## Pas vérifié
La production n'a pas été lue. À lancer après la migration, le résultat doit être vide :
`select ablauf, status, stufe, count(*) from public.zwilling_auftraege a where status in ('einspruch_frist','faellig') and stufe >= 4 and public.zwilling_nur_vorschlag(ablauf, null, null) group by 1,2,3;`
Les fonctions retouchées par remplacement de texte dans les migrations n'ont pas été toutes rejouées.

## Bancs
`scripts/dossier-1225/nurvor.mjs` (clé allumée ; `ALT=1` ordre déjà annoncé ; `OHNE=1` sans la migration : rouge dans les deux cas), `scripts/dossier-1225/lnsatz.mjs`, `src/__tests__/planung-nur-einsatzleitung-1225/` (12 essais verts).
