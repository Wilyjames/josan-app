# Interrupteur `read_from["glocke:eigene_zeile_ersetzbar_1121"]` — n°76 (nuit 21.11.2026, M8.projektierung)

Code : migration `supabase/migrations/20261121130000_n76_glocke_eigene_zeile_ersetzbar.sql` (greffe de `glocke_senden(jsonb)`, garde QCM E1 ②). Côté serveur seulement ; aucun code client.
Banc : `src/__tests__/m8-nuit-1121/glocke-eigene-zeile-pglite.test.js` (PGlite, toutes les migrations, RLS, vrais clients).
POSE : la migration n'est posée que par M6, staging d'abord, après CTRL. Numéro provisoire.

## Ce que c'est
« Material übernommen » : quand un Mitarbeiter a pris une position par QR, la cloche part de son compte vers lui-même et la ligne lui appartient. Une sortie du Lager vers lui sur la même position réémet le même id depuis un autre compte : E1 ② (« pas d'écrasement entre expéditeurs ») la laissait, la cloche du Lager n'arrivait jamais.

## AUS (défaut : absente, "", "aus", "ein", true, "AN")
E1 ② mot pour mot comme aujourd'hui.

## AN (la seule valeur "an")
Une ligne dont l'expéditeur EST le destinataire se laisse remplacer par l'avis d'un autre expéditeur (non lue, l'expéditeur devient l'autre compte). Une ligne émise par un AUTRE que le destinataire reste protégée.

## Qui perd quoi
Le Mitarbeiter ne garde plus, sous ce même id, la trace de sa propre prise par QR quand le Lager lui dépose la même position : il reçoit l'avis du Lager à la place. Rien d'autre.
