# Droits-fuites — inventaire des fuites (lot LAUF 4)

État au 06.11.2026. Les migrations ne partent en base que par le coordinateur (staging, puis prod).

| Fuite | Où | État |
|---|---|---|
| Le MA lisait ist / conf / conf2 / verf / wa / qualis / durchfuehrung entiers | app_state_ma_projektion (B1, 20261106120000) | fermée par ce lot — part MA, fail-closed, homonymes par maId |
| Homonymes : la cellule d'un autre maId au même nom | wochen_zellen, wochen_kurz, schichten_sicht (lot C) | fermée par ce lot (tour 2) |
| Métadonnées médicales de state:verwaltung (type, échéance) hors profils médicaux | B2, 20261106120500 | fermée par ce lot — oui/non du serveur (planbar_medizinisch) |
| Cloches d'échéance médicale, journal (verlauf_*, event_log) | B2 ⑧–⑪ | fermée à la lecture ; l'historique n'est pas réécrit (requête de comptage en lecture seule dans le fichier B2) |
| glocke_zurueckziehen : retrait d'une cloche d'autrui | 20261106120100 | fermée par ce lot (critère app_state_ma_sitzung) |
| team_kontakte : contacts hors de l'équipe réelle | 20261106120400 | fermée par ce lot (Schicht stornée, zuweisung refusée exclues) |
| Clés encore lues entières par le MA (unterkunft, notifv2, lnanfragen, dokumente, hinweise, chatindex…) | inventaire-ma-cles-lecture-seule.sql | mesurée (comptage en lecture seule) — tour 3, décision de Wilfrid |
| Porte `abbrechen` de la Kette de remplacement : sans garde propre, drole null accepté | lib/ketten/repository.js (porte abbrechen) | **fermée par K3** (branche k3/fn-kette : garde dans la porte sur le droit `kette` — matrice roles.js, plancher serveur 20261016090000 — drole vide ou null refusé) ; pas refaite ici |
