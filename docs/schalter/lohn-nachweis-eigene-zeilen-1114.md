# Interrupteur `lohn:nachweis_eigene_zeilen_1114` — P1 P22, train 41 (14.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:nachweis_eigene_zeilen_1114"`. Seule la valeur `"an"` allume.
Lu par `nachweisEigeneZeilenAn()` (src/lib/lohnSchalter1114.js). Interrupteur client seulement, sans migration.
**Seul M4 allume, au train 43.**

| AUS (aujourd'hui) | `"an"` | Type | Banc |
|---|---|---|---|
| La ligne Grundlohn du Nachweis porte TOUTES les heures payées (Einsätze, Urlaub, Krank, UP, Feiertag). Les lignes de catégorie ne sont qu'un mémo. | Le Grundlohn porte les heures des Einsätze seules. Urlaub, Krank, UP et Feiertag ont leur propre ligne en heures et en euros, et la somme des lignes donne le total. **Le total ne bouge pas d'un centime.** | Présentation du Nachweis (le total est identique) | `r34-g1-nachweis-zeilen-summieren-aufs-gesamt` (AN ; total AN = AUS au centime) |

Retour en arrière : supprimer l'entrée. L'effet est immédiat.
