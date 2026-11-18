# Interrupteur `lohn:uez_editor_sperre_1118` — l'éditeur des Zuschläge refuse une ÜZ « Wochentag Mo–So » active (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:uez_editor_sperre_1118"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `uezEditorVerweigert` et `uezAktivGesperrt` (src/modules/lohn/uezEditorSperre.js), appelés par l'éditeur des règles (src/legacy/App.jsx, ZuschlagConfig : `upd` et la case « Aktiv »). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Décision du propriétaire du 18.11.2026 : « il faut enlever ce réglage de l'app », « ça doit passer cette nuit », interrupteur allumé à la pose après l'essai à l'écran.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Une règle « Überstundenzuschlag » de type « Tag » sur les sept jours peut être cochée « Aktiv » ; elle majore alors toutes les heures (constat prod du 18.11). | Sur une telle règle décochée, la case « Aktiv » est grisée (info-bulle). Un changement qui rendrait active une telle règle (7e jour, type Tag, nom ÜZ) est enregistré, mais la règle DÉCOCHÉE : la case se décoche et se grise, l'info-bulle renvoie à « In ÜZ nach 8 h umwandeln ». Pas de refus ni de boîte à chaque touche (Wortlaut 249). Réparer reste permis (décocher, retirer un jour, changer de type, supprimer). Les autres règles ne changent pas. | écran (la règle fausse s'enregistre décochée) — aucun calcul ne change | `lohn-1117/uez-editor-sperre` |

Compagnon côté calcul : `lohn:uez_wochentag_sperre_1118` (le moteur ne paie jamais une telle règle).
Retour en arrière : supprimer l'entrée.

**Motif précis (18.11.2026, M5)** : une règle est une « ÜZ Wochentag » seulement si son nom commence par Überstund / Ueberstund / Überstd, ou par ÜZ / UEZ en mot entier (`UEZ_NAME_GENAU`, src/lib/lohn.js), avec le type « Tag » et les sept jours. « Übernachtung », « Übung » et les autres noms en Ü ne sont jamais pris : une règle « Übernachtungszuschlag » Tag Mo–So reste payée, clé allumée (banc). Le premier motif `/^(Ü|UEZ|UEBERSTUND)/` les prenait ; la clé a été remise à AUS en prod le 18.11 à 03:54:23Z pour cette raison.
