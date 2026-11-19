# `ui:monat_zu_klartext_1119` — le refus du mois clos se dit avant le motif

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"ui:monat_zu_klartext_1119"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `monatZuKlartextAn()` (`src/modules/abschluss/monatZuKlartext.js`). Interrupteur d'ÉCRAN, aucune migration.

## Pourquoi
Ticket écran (c) de la garde mois clos (décision M3 w4il, 18.11.2026). Sous `lohn:monat_zu_conf2_durchfuehrung_1118`, le serveur refuse en 42501 toute écriture de `state:durchfuehrung` dans un mois clos, même motivée : il faut rouvrir le mois. L'écran demandait encore un motif (« Korrektur in einem abgeschlossenen Monat — Grund ist Pflicht ») pour un geste refusé ensuite.

| AUS (aujourd'hui) | `"an"` (et garde serveur `"an"`) |
|---|---|
| Durchführung (tableau) : « ✓ Durchgeführt 🔒 » ouvre le champ du motif. Zeiterfassung : la boîte du motif s'ouvre. La porte `durchfuehrungRepository.setzen` accepte un motif. | Les trois disent, AVANT le motif, « Monat AAAA-MM ist abgeschlossen — zuerst den Monat wieder öffnen » (le texte exact du serveur) et n'écrivent rien. |

Garde serveur AUS : rien ne change, même avec cette clé AN (le serveur accepte encore une correction motivée).
Un mois que l'écran ne sait pas lire (`monatUnlesbar`) n'est pas concerné : la règle d'aujourd'hui s'applique.

## Banc
`src/modules/abschluss/__tests__/monat-zu-klartext-1119.test.js`.

## Basculer
Après `lohn:monat_zu_conf2_durchfuehrung_1118` :
```sql
update public.app_config set value = value || '{"ui:monat_zu_klartext_1119": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : supprimer l'entrée.
