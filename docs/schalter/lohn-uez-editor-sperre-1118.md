# Interrupteur `lohn:uez_editor_sperre_1118` — l'éditeur des Zuschläge refuse une ÜZ « Wochentag Mo–So » active (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:uez_editor_sperre_1118"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `uezEditorVerweigert` et `uezAktivGesperrt` (src/modules/lohn/uezEditorSperre.js), appelés par l'éditeur des règles (src/legacy/App.jsx, ZuschlagConfig : `upd` et la case « Aktiv »). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Décision du propriétaire du 18.11.2026 : « il faut enlever ce réglage de l'app », « ça doit passer cette nuit », interrupteur allumé à la pose après l'essai à l'écran.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Une règle « Überstundenzuschlag » de type « Tag » sur les sept jours peut être cochée « Aktiv » ; elle majore alors toutes les heures (constat prod du 18.11). | Sur une telle règle décochée, la case « Aktiv » est grisée (info-bulle). Tout changement qui rendrait active une telle règle (cocher, 7e jour, type Tag, nom ÜZ) est refusé par une boîte « Nicht gespeichert » qui renvoie à « In ÜZ nach 8 h umwandeln » ; rien n'est écrit. Réparer reste permis (décocher, retirer un jour, changer de type, supprimer). Les autres règles ne changent pas. | écran (écriture refusée) — aucun calcul ne change | `lohn-1117/uez-editor-sperre` |

Compagnon côté calcul : `lohn:uez_wochentag_sperre_1118` (le moteur ne paie jamais une telle règle).
Retour en arrière : supprimer l'entrée.
