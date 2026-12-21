# Interrupteur `lohn:buero_einsatz_rueckfrage_1114` — P1 P23 (W1D.3), train 41 (14.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:buero_einsatz_rueckfrage_1114"`. Seule la valeur `"an"` allume. Interrupteur client seulement, sans migration.
Lu par `bueroEinsatzRueckfrageAn()` (src/lib/lohnSchalter1114.js). **Seul M4 allume, au train 43.**

| AUS (aujourd'hui) | `"an"` | Type | Banc |
|---|---|---|---|
| Une saisie Büro un jour où la personne est planifiée sur un chantier se fait sans question. | Lohn › Büro pose d'abord la question « Am selben Tag eingeplant : <chantier>. Büro-Stunden trotzdem zusätzlich erfassen? ». | Question à l'écran (sans effet sur le montant) | `p23-buero-ueberlappung-und-einsatz-frage` |

Le refus des chevauchements (W1D.1), à l'écran et à la porte, suit la clé `lohn:buero_ueberlappung_server` (P08), la même que le serveur.
