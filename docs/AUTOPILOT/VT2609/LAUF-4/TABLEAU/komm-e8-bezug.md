# komm-e8-bezug — B.ks3 (KOMM E8, demande A p9k5)

Branche `coord/komm-e8-bezug` : base 789859abbb, puis fusion avance-rapide de coord/komm-serveur-2 5e47f00c73
(pour s'appuyer sur 270100 sans conflit : _vertrag.js et manifeste s'ajoutent APRÈS ks2).

- Migration `20261108270500_team_anforderung_bezug_quelle.sql` (numéro DÉFINITIF, A vg6i).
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
- 08.11.2026 — RENDU adf873092b ; numéro 270500 confirmé définitif par A (vg6i).
- 08.11.2026 — B.ks3-r : règle n/m A 8g45 appliquée dans 270500 (SQL CHANGÉ, team_anforderungen_lesen seule) :
  m = destinataires actifs (team_ma_konto) au lieu de tous ; n = erledigt OU (Unterweisung) Lesebestätigung du
  message source ; m = 0 → n = m = null. Pas de nouvelle fonction, manifeste inchangé (vergleich EXIT 0).
  Banc 24/24 : « Schwarzes Brett · 4 von 8 », « Unterweisung Gleisbereich · 2 von 5 » ; mutants M5 (m compte les
  retirés), M6 (sans unterwiesen), M7 (sans garde m = 0) tués ; ancien 270500 → 6 rouges (5 von 10, 1 von 6, 0 von 1) ;
  KE8_ROT=1 → 23 rouges. Fusion coord/hotfix-accueil 0b072c4552 (LIENS seul).
- 08.11.2026 — B.ks3-f (C.rel-trig, bey7/gu2l) : fusion coord/hotfix-accueil 1c0e01bb45 (270600) ; conflit
  manifest-abweichungen.json : 270500 ET 270600 gardées ; vergleich EXIT 0. SQL 270500 INCHANGÉ.
  Banc ⑦ « unterwiesen » : Z (message retiré), G (message d'un autre groupe), B (sans Bestätigung :
  l'écriture refuse, 22023 ; ligne posée en base ne compte pas) → 0 von 2 ; mutants MZ, MG, MB tués. 31/31.
- 08.11.2026 — B.ks3-f (DÉCIDÉ B, « tout corriger ») : 270500 déjà au staging (A 12:54Z) → remis EXACTEMENT
  à a86030933e. Correctif en delta 20261108270800_team_anforderung_stellen_quelle_nachricht.sql (numéro
  PROVISOIRE) : stellen refuse (22023 « Nachricht nicht in der Quelle ») une bezug.nachricht hors du groupe
  de konv. Manifeste : koerper:stellen sous 270800. Fusion coord/hotfix-accueil 1e6414f522 (270700).
  Banc 33/33 : « G à la création » ; MS, MG, MZ, MB tués.
REPRENDRE ICI : 33/33 ; vergleich EXIT 0 ; ESLint 0 ; reste : numéro définitif de 270800 (A), puis pose.
