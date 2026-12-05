# Clé `fuhrpark:emoji_lot4_1205` — lot 4 « emoji Fuhrpark » (M12, 05.12.2026)

État livré : **AUS** (clé absente de `read_from`). Clé **client** seule : aucune migration, rien à poser en base.
Empilé sur le lot 3 (`fuhrpark:glocke_lot3_1205`) : se pose APRÈS lui (décision M3). Indépendante de sa clé.

| Sous la clé AN | Où |
|---|---|
| Toasts du module qui commençaient par « ✓ » ou « ⚠ » : l'icône au trait puis le texte (élément rendu tel quel par le toast commun, `toastText`). AUS : la même chaîne, au caractère près. | `fz4Toast` — FuhrparkBereich, FahrzeugProtokollSheet, FahrzeugBedarf, BussgeldTeil, AnfrageZuordnen, SchadenMelden, josanSheet, protokollAnsicht, tuevNeu |
| 🗑 (Ereignis, Versicherung, Kfz-Kosten) → `kreuz` ; ✎ Kfz-Kosten → `stift` ; ⛔ puce Sperre TÜV → `schloss` ; ⚠ bande `fahrzeugWarnung` → `alert` ; ★ meilleur véhicule → `stern`. | `fz4I` — FuhrparkBereich |

Non touchés : badges d'impression QR (🚗, papier : proposition au rapport) ; composants communs (VerbundenKnopf, loupe 🔍 de ListenFilter, ModulSuche, ModulNavigation, FilterSuche).

## Gestes (M3)
1. Front : après le lot 3. Aucune migration.
2. Allumer `read_from["fuhrpark:emoji_lot4_1205"] = "an"` (staging, puis prod) au GO.

## Retour arrière
Éteindre la clé : AUS = hier au caractère près.

Bancs : `src/__tests__/m12-audit-glocke-1205/` (lot4-emoji-browser, lot4-emoji-toast).
