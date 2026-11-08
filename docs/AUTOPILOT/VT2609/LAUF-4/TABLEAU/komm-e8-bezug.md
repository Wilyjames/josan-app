# komm-e8-bezug — B.ks3 (KOMM E8, demande A p9k5)

Branche `coord/komm-e8-bezug` : base 789859abbb, puis fusion avance-rapide de coord/komm-serveur-2 5e47f00c73
(pour s'appuyer sur 270100 sans conflit : _vertrag.js et manifeste s'ajoutent APRÈS ks2).

- Migration `20261108270500_team_anforderung_bezug_quelle.sql` (numéro PROVISOIRE, A donne le définitif).
  Nouvelles : team_anforderung_quelle(jsonb, uuid), team_anforderung_details_lesbar(jsonb, uuid) — service_role seul.
  Recopiées de 203000 (aucune redéfinie par ks2) : team_anforderung_stellen, team_anforderungen_lesen, team_fuer_dich_lesen.
  NON recopiées : team_anforderung_titel / _fluss / _details_rein (restent à 270100, ks2).
- Banc `src/__tests__/komm-e8-bezug/anforderung-bezug-pglite.test.js` : 17/17 (dont 4 mutants tués) ;
  KE8_ROT=1 (sans 270500) : 16 rouges sur 17.
- Voisins team-t2k, komm-serveur-2, team-ma-dispo-k7, team-dispo-server-k7, team-gruppen, ma-v22 : 277/277.
- Manifeste : ausstehend 20261108270500 (7) ; `db-manifest vergleich` EXIT 0. ESLint 0.
- Contrat : `_vertrag.js` KOMM_E8 (ajout seul).
- Hors champ : DM (KV chat:konv, sans table de droits) → refusés à la création (22023).

## État
- 08.11.2026 — RENDU (tête : voir le dernier commit de la branche).
