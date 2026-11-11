# Preuve sur un vrai Postgres — 20261111430100_hotfix_team_glocke (11.11.2026)

Lot A.hotfix-team-glocke. Données fictives seulement.

## Banc
- PostgreSQL 16.15 natif (initdb local, port privé), aucune prod, aucun staging.
- Rejeu : décor Supabase (`scripts/lib/migrations-bootstrap.mjs`) + les 833 migrations du dépôt, dans l'ordre de `migrationsReihenfolge`, plus `supabase/seed.sql`.
- Deux fichiers ne passent pas sur PG16, et ils n'ont aucun lien avec ce hotfix. Tous deux tiennent à une fonction propre à PG17, la version de la prod :
  - 20261105090100 (`alter column … set expression`) ;
  - 20261105090200 (dépend du premier).
  Tout le reste passe, 430100 compris.

## Scénario (interrupteurs AN)
- Un groupe « Halle Nord » : Tom (auteur), Eva, Anna. Ben est hors groupe.
- Tom envoie un message ordinaire, puis un message Dringend. Anna écrit dans Alle.

| destinataire | typ | quelle | titel | text | dernier message |
|---|---|---|---|---|---|
| Anna | team_nachricht | tgn: | Halle Nord | Neue Nachricht von Tom | bew-000002 |
| Eva | team_nachricht | tgn: | Halle Nord | Neue Nachricht von Tom | bew-000002 |
| Tom | team_nachricht | tan: | Alle | Neue Nachricht von Anna | bew-alle-01 |
| Eva | team_nachricht | tan: | Alle | Neue Nachricht von Anna | bew-alle-01 |
| Ben | team_nachricht | tan: | Alle | Neue Nachricht von Anna | bew-alle-01 |

Ce qu'on lit dans le tableau :
- Les deux messages de Tom donnent UNE entrée par destinataire (regroupement).
- Tom (l'auteur) et Ben (hors groupe) ne reçoivent rien du groupe. Anna (l'autrice) ne reçoit rien d'Alle.
- Le texte « Geheim » n'apparaît nulle part.
- `PREUVE PG16 : OK`.

## Interrupteurs AUS
Le message suivant ne crée aucune cloche : `PREUVE PG16 AUS : OK`.

## Rejeu et droits
- Fichier rejoué deux fois : EXIT 0 et 0. On trouve 2 déclencheurs, pas de doublon.
- Les deux fonctions ne sont pas exécutables par `authenticated` (has_function_privilege = f).
- md5 du fichier : 45a119c7eeccd059429d6348c33a869b.
- md5 de la définition rendue par la base :
  - team_gruppe_glocke_nach : b6cc0172797771389aa5eb743b1cd2e8 ;
  - team_alle_glocke_nach : 80eef9e3db88329720a5e2df0c4ca1d4.

## Banc PGlite
`src/__tests__/hotfix-team-glocke-1111/` : 17 tests verts. Sans 430100, 7 tests serveur sont rouges.
