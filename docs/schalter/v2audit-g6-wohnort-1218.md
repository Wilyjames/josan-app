# v2audit:g6_wohnort_1218 — V2 · Kein Wohnort im Entscheidungsdossier (AUDIT §19 G6, concept 19.1 A9)

**Clé** : `read_from["v2audit:g6_wohnort_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (avec
`concept:v2_dossier_1218`). Lue au serveur par `public.v2_dossier_verbotene_schluessel` (migration
`supabase/migrations/20261218540000_v2_dossier_wohnort.sql`) et au client par `src/modules/v2/dossier/speicher.js` (`wohnortAn`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — wer ein Entscheidungsdossier speichert.

**Rückweg** : clé absente ou ≠ "an" → le refus est celui de 20261218490000 (paie, motif d'absence), octet pour octet (bancs).
Inverse : `supabase/rollback/20261218540000_v2_dossier_wohnort_inverse.sql` (corps de 20261218490000).

## Ce que fait la clé
Règle du Chef « jamais de ville pour un Mitarbeiter » et F7 A9 (« ne jamais conserver : … ville d'un Mitarbeiter ») : une clé
JSON qui nomme le lieu de VIE d'une personne (`wohnort`, `wohnadresse`, `wohnsitz`, `heimatort`, `anschrift`, `privatadresse`),
à toute profondeur du diagnostic, du mandat ou des options, fait refuser le dossier (22023 ; client : « Lohn, Abwesenheitsgrund
oder Wohnort ist tabu »). Le lieu d'une Baustelle (`ort`, `adresse` d'un chantier) reste permis.

## Valeurs par défaut posées
La liste des six mots ci-dessus (lieu de vie seulement). **Lohn/Projekte : manuell, auf Wunsch des Chefs** (rien d'automatique).

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/dossier/__tests__/audit-g6-wohnort-pglite.test.js` (3) : AUS comme hier, AN refusé à toute profondeur,
  Baustelle permise, paie toujours refusée, inverse.
- `src/modules/v2/dossier/__tests__/audit-g6-wohnort.test.js` (2) : le miroir client.
