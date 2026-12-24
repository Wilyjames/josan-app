# Schalter `css:info_unten_1223` — CSS-BUERO, 23.12.2026

## Pourquoi
Chef, 23.12., 19:40 : « Tout ça ne doit pas encombrer la page. Les trucs informatifs doivent être en bas. » Ici le grand écran.

## Schalter
- `app_config.read_from["css:info_unten_1223"] = "an"` → EIN. Absent ou autre valeur → AUS : l'ordre d'hier, aucun nœud en plus.

## Ce que EIN change (dès 1024 ; la carte du Zwilling dès 768)
| Écran | Descend sous le travail |
|---|---|
| Wochenplan | les bandeaux qui informent seulement, sans bouton (Kosten), et les cartes du Zwilling |
| Wirtschaft, Kosten & Erlöse, Baustellen-Postfach | la carte du Zwilling |
| Fahrgemeinschaft | la carte de décision du bloc |

**24.12., Chef : « tu me les remets dans tous les modules ».** Revenus à leur place d'avant : la question à Josan, la matrice des distances et les bandeaux à boutons du Wochenplan ; Alarme, Pilotage, Regeln et les notes de Rentabilität ; « Lohnkosten für die Statistik » de Lohn-Monat ; la Arbeitszeitregelung de Stammdaten ; « jetzt erinnern » de WhatsApp ; Lohn (automatisch) : le Prüfassistent entier, plus de boîte de 24rem ; ses ajouts côte à côte, le Lohn-Monat à 1 566.

## Ce qui ne change pas
Navigation, menu, téléphone, impression, données, droits, gestes. Les avertissements, un mode en cours et une saisie ouverte restent en haut.
Speicher garde sa carte en tête : elle avertit avant « Dateien freigeben », qui efface pour de bon.
Kosten-Zuordnung garde l'inventaire avant les propositions (ordre du Chef du 25.07.).

## Banc
`src/lib/__tests__/info-unten-1223.test.jsx`. Retour : retirer la valeur.
