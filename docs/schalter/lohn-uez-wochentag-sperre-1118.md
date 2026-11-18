# Interrupteur `lohn:uez_wochentag_sperre_1118` — une ÜZ « jour de semaine Mo–So » ne paie jamais (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:uez_wochentag_sperre_1118"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `zuschlagAusserKraftAm` (src/lib/lohn.js), la seule porte qui dit quelles règles de Zuschlag sont en vigueur un jour donné (`zuschlagRegelnAm`, `zuschlaegeFuer`). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord, puis prod.

Constat (18.11.2026, lecture seule en prod) : une règle « Überstundenzuschlag » de type « Tag » cochée sur les sept jours, gültig ab 01.09.2026, majorait TOUTES les heures de chaque jour (un jour ordinaire de 8 h portait 8 h d'ÜZ). Ayant la même date et le même nom que la bonne règle « Überstunden » (référence 8 h), elle la masquait. Le propriétaire l'a décochée à l'écran à 02:35Z, puis : « il faut enlever ce réglage de l'app ».

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Une règle de type « Tag » dont le nom commence par Ü / UEZ / Überstund et qui porte les sept jours paie, si elle est cochée, la majoration sur toutes les heures, et masque la règle « Überstunden » de même nom et même date. | Une telle règle n'est jamais en vigueur, cochée ou non (même reconnaissance que `uezAlsWochentag` de zuschlagSaetze.js et que la protection A3). L'ÜZ ne vient que d'une règle « Überstunden », après la référence du jour. Les autres règles de jour (Sonntag…) ne changent pas. | calcul — en prod aujourd'hui, effet nul tant que la règle reste décochée ; la clé empêche qu'un nouveau coché la remette en paie | `lohn-1117/uez-wochentag-sperre` |

L'éditeur continue d'afficher la règle et l'avertissement « ÜZ gilt erst nach 8 h — umwandeln » ; la supprimer reste le geste du propriétaire (« × » au bout de la ligne).
Retour en arrière : supprimer l'entrée.

**Motif précis (18.11.2026, M5)** : une règle est une « ÜZ Wochentag » seulement si son nom commence par Überstund / Ueberstund / Überstd, ou par ÜZ / UEZ en mot entier (`UEZ_NAME_GENAU`, src/lib/lohn.js), avec le type « Tag » et les sept jours. « Übernachtung », « Übung » et les autres noms en Ü ne sont jamais pris : une règle « Übernachtungszuschlag » Tag Mo–So reste payée, clé allumée (banc). Le premier motif `/^(Ü|UEZ|UEBERSTUND)/` les prenait ; la clé a été remise à AUS en prod le 18.11 à 03:54:23Z pour cette raison.
