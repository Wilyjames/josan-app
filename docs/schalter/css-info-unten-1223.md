# Schalter `css:info_unten_1223` — CSS-BUERO, 23.12.2026

## Pourquoi
Chef, 23.12., 19:40 : « Tout ça ne doit pas encombrer la page. Les trucs informatifs doivent être en bas. » Ici le grand écran.

## Schalter
- `app_config.read_from["css:info_unten_1223"] = "an"` → EIN. Absent ou autre valeur → AUS : l'ordre d'hier, aucun nœud en plus.

## Ce que EIN change (dès 1024 ; la carte du Zwilling dès 768)
| Écran | En haut | Descend sous le travail |
|---|---|---|
| Wochenplan | barre, Planungsassistent (une ligne, « Öffnen »), « Plan senden », filtre, tableau | Kosten, Frage an Josan, Planungsqualität, Matrix, Tausch, Reihenfolge, Optimierbar, Unterkunft, Plan / Ist, Zwilling |
| Rentabilität | recherche, tableau des Baustellen | notes du tableau, Alarme, Pilotage, Regeln, Zwilling |
| Wirtschaft, Kosten & Erlöse, Baustellen-Postfach | l'écran | la carte du Zwilling |
| WhatsApp | les gestes et la liste | la carte « jetzt erinnern » (elle arrive en retard et poussait la liste) |

Une ligne « Weiter unten » au-dessus du tableau (Wochenplan, Rentabilität) mène à chaque chose descendue.

## Ce qui ne change pas
Navigation, menu, téléphone, impression, données, droits, gestes. Les avertissements, un mode en cours et une saisie ouverte restent en haut.
Kosten-Zuordnung garde l'inventaire avant les propositions (ordre du Chef du 25.07.).

## Banc
`src/lib/__tests__/info-unten-1223.test.jsx`. Retour : retirer la valeur.
