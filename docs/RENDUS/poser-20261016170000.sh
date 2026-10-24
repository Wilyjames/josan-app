#!/usr/bin/env bash
#  Pose de 20261016170000_bugs947_002_override_delete_mit_where.sql :
#  JOUER le corps, puis INSCRIRE la ligne. Staging d'abord.
#
#  Usage :  ./poser-20261016170000.sh staging    "postgresql://..."
#           ./poser-20261016170000.sh produktion "postgresql://..." --guichet
#
#  La production exige --guichet : elle ne se pose que sur l'ordre de Wilfrid.
set -euo pipefail

MONDE="${1:-}"; URL="${2:-}"; GUICHET="${3:-}"
FICHIER="supabase/migrations/20261016170000_bugs947_002_override_delete_mit_where.sql"

[ -n "$MONDE" ] && [ -n "$URL" ] || { echo "usage: $0 <staging|produktion> <URL> [--guichet]"; exit 2; }
[ -f "$FICHIER" ] || { echo "a lancer depuis la racine du depot (fichier introuvable)"; exit 2; }
if [ "$MONDE" = "produktion" ] && [ "$GUICHET" != "--guichet" ]; then
  echo "REFUS : la production exige --guichet, sur l'ordre de Wilfrid seul."; exit 2
fi

CONTROLE8="select regexp_replace(pg_get_functiondef(p.oid), '\s+', ' ', 'g')
                    ~* 'delete from (public\.)?app_state_bereich_override[^;]*where' as corrige
             from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname = 'app_state_override_uebernehmen';"
COMPTE="select count(*) as lignes from supabase_migrations.schema_migrations;"
PRESENTE="select exists (select 1 from supabase_migrations.schema_migrations
                          where version = '20261016170000') as inscrite;"

echo "=== $MONDE : AVANT ==="
psql "$URL" -v ON_ERROR_STOP=1 -At -c "$CONTROLE8" | sed 's/^/  controle n8 = /'
psql "$URL" -v ON_ERROR_STOP=1 -At -c "$COMPTE"    | sed 's/^/  lignes au registre = /'
psql "$URL" -v ON_ERROR_STOP=1 -At -c "$PRESENTE"  | sed 's/^/  20261016170000 inscrite = /'

echo "=== $MONDE : 1) JOUER le corps (un seul enonce, create or replace function) ==="
psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f "$FICHIER"

echo "=== $MONDE : 2) le controle n8 doit rester true ==="
C8=$(psql "$URL" -v ON_ERROR_STOP=1 -At -c "$CONTROLE8")
echo "  controle n8 = $C8"
[ "$C8" = "t" ] || { echo "ARRET : le controle n8 n'est pas true apres la pose. N'INSCRIS RIEN."; exit 1; }

echo "=== $MONDE : 3) INSCRIRE la ligne au registre ==="
if command -v supabase >/dev/null 2>&1; then
  supabase migration repair --status applied 20261016170000
else
  echo "  (CLI supabase absente — inscription par SQL, meme effet)"
  psql "$URL" -v ON_ERROR_STOP=1 -c \
    "insert into supabase_migrations.schema_migrations (version, name)
     values ('20261016170000', 'bugs947_002_override_delete_mit_where')
     on conflict (version) do nothing;"
fi

echo "=== $MONDE : APRES ==="
psql "$URL" -v ON_ERROR_STOP=1 -At -c "$COMPTE"   | sed 's/^/  lignes au registre = /'
psql "$URL" -v ON_ERROR_STOP=1 -At -c "$PRESENTE" | sed 's/^/  20261016170000 inscrite = /'
echo
echo "RESTE A FAIRE A LA MAIN : une ecriture d'app:stammdaten PAR L'API (pas par"
echo "SQL direct — c'est cette provenance qui avait masque le bug au banc)."
