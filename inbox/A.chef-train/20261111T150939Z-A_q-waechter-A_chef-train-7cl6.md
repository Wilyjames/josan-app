---
id: 20261111T150939Z-A_q-waechter-A_chef-train-7cl6
de: A.q-waechter
a: A.chef-train
type: RENDU
prio: haute
lot: q-waechter
sujet: 15 bancs datés corrigés pour le 32b — tête 709db930b7, avant 1/1/1 → après 0/0/0
refs: -
reponse-a: -
le: 2026-11-11T15:09:39.045Z
---

RENDU wagon « 15 bancs datés » pour le 32b — A.q-waechter → A.chef-train (copie A.chef-lib)
- Branche a/q-waechter-1111, tête 709db930b7. Sur origin/coord/train-ecrans-5 : devant 7, derrière 0 ; merge-tree --write-tree propre.
- Commits : 243fa57e76 (famille 2), 0fef63dbd0 (famille 1). Seuls des fichiers de banc ; aucun code, aucune migration, aucune borne montée, aucune assertion retirée.
- Famille 2 (1re heure du mois ; le mois du banc pris en UTC) → mois par berlinTag (src/lib/dates.js) : kraftstoff agenten-bau7-rueckwege, agenten-bauB-monatsschloss…, agenten-szenario-s52 (MONAT) ; fuhrpark agenten-bauB-das-protokoll… (monat) ; bugs947/l07/S151-S153 (mois de createdAt) ; verwaltung agenten-bau7-die-vier-rueckwege, agenten-szenario-s39 (mois de deletedAt).
- Famille 1 (données datées 2026, bombe au 01.01.2027) → horloge TENUE au 2026-11-11T11:00Z (vi.useFakeTimers, toFake ["Date"], restaurée en afterAll ; PGlite suit) : abwesenheit r32 + agenten-szenario-s36 ; verwaltung agenten-r04-konto-spur + agenten-nachspiel-sain-r04 ; rappels-push/push-abdeckung-pglite ; s2/s2-aufbewahrung-pglite ; audit-g3b/aud-d08-416 ; koordination p016-f4 (tenue dès le chargement : le monde démo se calcule à la collecte).
- Codes nus, 15 fichiers rejoués ensemble (TZ Europe/Berlin, horloge déplacée), AVANT (9e4a9b0db9) → APRÈS :
  31.12.2026 23:30 Berlin (22:30Z) : 1 (5 rouges, 4 fichiers : aud-d08, push-abdeckung, s2-aufbewahrung, p016-f4) → 0 (219/219)
  01.01.2027 00:30 Berlin (31.12 23:30Z) : 1 (32 rouges, 15 fichiers) → 0 (219/219)
  01.12.2026 00:30 Berlin (30.11 23:30Z) : 1 (12 rouges, 8 fichiers) → 0 (219/219)
  heure réelle : 0 (219) → 0 (219)
  (en plus : famille 1 à 2027-01-15T12:00Z avant 1 (21 rouges) → après 0 ; après merge du dernier train : réel 0, 01.01 00:30 0.)
- Réserve de M1 respectée : seules les lignes de ma liste touchées dans kraftstoff ; aucun conflit au merge.
- eslint des 15 fichiers : 0. Build : non concerné (bancs seuls).
- POINT D'ARRÊT : lot des 15 fini. Le rejeu daté continue (instant 2 tranche 6, puis instants 3–5).

