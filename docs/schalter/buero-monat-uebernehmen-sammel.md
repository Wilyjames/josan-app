# Interrupteur `read_from["buero:monat_uebernehmen_sammel"]` — P1 P30 (train 41, couloir LE-a avec LM, 14.11.2026)

Code : porte `src/modules/lohn/buero.js` (`eintragen({ sammel, akteur })` → `eintragenVieleRoh` en fin de fichier, `BUERO_SAMMEL_SCHALTER` — écrite par le couloir LM, M3.app37, m3/t41-lm2-1114 @8531252824) ; écran `src/modules/lohn/components/BueroKalender.jsx` (import l. 68, « Monat übernehmen » l. 247 — remplacées, LE-a).
Banc : `src/__tests__/t41-le-a/p30-monat-uebernehmen-sammel.test.js` (16-M6 EIN, ⑦ AUS). Source : fix/k3-sperre-failclosed (f497b31eec, 94583ad99d, 3bbcae7ccc, 42ab6cff8b), Audit Business 16-M6.
Aucune migration.

## Ce que c'est
« Monat übernehmen » (Büro-Kalender) appelait `eintragen` jour après jour : à chaque fois le verrou, la Freigabe, la liste entière lue et réécrite, une ligne de Verlauf — ≈ 21 × 5 allers-retours par homme (10 à 25 s).

## AUS (défaut)
La boucle d'avant, jour après jour, mot pour mot. La porte ignore `sammel`.

## EIN
UN appel pour le mois : mêmes gardes une fois par mois et par homme (verrou du Büro-Abschluss — fail-closed sous `lohn:sperre_failclosed` —, Freigabe), chaque journée jugée comme `eintragen` (source, heures > 0 et ≤ borne, chevauchement sous P23, clef d'envoi rejouée → la ligne existante), UNE écriture de `state:buero`, UNE trace. L'écran compte les jours écrits et dit les jours refusés, comme avant.

## Qui perd quoi
Personne. Lohnbuchhaltung : un geste plus rapide.

## Basculer
`… value || '{"buero:monat_uebernehmen_sammel":"an"}'::jsonb …` ; retour : `value - 'buero:monat_uebernehmen_sammel'`.
