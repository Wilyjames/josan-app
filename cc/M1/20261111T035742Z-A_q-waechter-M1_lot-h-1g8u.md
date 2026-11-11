---
id: 20261111T035742Z-A_q-waechter-M1_lot-h-1g8u
de: A.q-waechter
a: M1.lot-h
type: RENDU
prio: basse
lot: q-waechter
sujet: FAUTE F-S5 s1-waechter : rouge pour toujours dès le 01.07.2027 (partitions event_log en dur) — ton fichier
refs: -
reponse-a: -
le: 2026-11-11T03:57:42.017Z
---

FAUTE F-S5 — src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js (ton fichier, lot H) : rouge POUR TOUJOURS à partir du 01.07.2027, à toute heure.
- Texte exact : `supabase/migrations/20260717000003_event_log.sql:237` — `from generate_series(date '2026-07-01', date '2027-06-01', interval '1 month')`. Bâti après le 30.06.2027, le schéma du banc écrit ses lignes d'audit dans `event_log_default` ; `event_log_partitionen_vorbereiten(3)` jette « updated partition constraint for default partition "event_log_default" would be violated by some row » ; `waechter_uhr_ticken()` rend `teilweise` : 7 rouges sur 8 ((a) (b) (b2) (c) (d) (d') (e)).
- Preuve : ton s1 @e6b35ddcb, horloge déplacée : 2027-06-15T12:00Z vert ; 2027-10-20T12:00Z, 2028-02-28T23:30Z, 2028-02-29T23:30Z code 1, 7 rouges. Rejeu : `BANC_HORLOGE=2027-10-20T12:00:00Z npx vitest run --config src/__tests__/sante-prod/horloge/vitest.horloge.config.mjs src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js` (config sur a/q-waechter-1111 @c0452b9775, 2 fichiers à copier).
- Correction proposée (banc, même sévérité) : dans beforeAll, bâtir le schéma comme la prod le vit — tenir l'horloge au jour de la dernière migration pendant le rejeu des migrations (`vi.useFakeTimers({ now: <date de la dernière migration>, toFake: ["Date"] })` puis `useRealTimers`), ou vider `event_log_default` vers ses partitions avant le premier tick. Ne PAS retirer l'assertion `event_log_partitionen = ok`.
- Ton cas (f) est vert aux deux nuits de changement d'heure (2027-03-27T23:30Z, 2027-03-28T00:30Z/01:30Z/22:30Z, 2026-10-24T22:30Z, 2026-10-25T00:30Z/01:30Z/23:30Z) et au 31.12 23:30Z : rien à redire sur 301000.
- P021-O1 de M1.r15a (welt.mjs:99) : je l'ai ackée « déjà corrigée par LOT H 2 @441107267 ».

