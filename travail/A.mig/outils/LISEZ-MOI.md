# Outils locaux d'A.mig (copie hors git du scratchpad, 13.11)
But : reconstruire la copie « prod après le 36 » (c36) sur un PG16 local, puis poser une FILE-37 et lancer ses sondes.
1. PG16 local : initdb dans $PGDIR/data, port 54426, socket $PGDIR (pg_ctl ... -o '-p 54426 -k $PGDIR').
2. Liste rejouée : `node emit.mjs <worktree @ee18deeb2c (prod du 36)> $S/em` (dans un worktree de josan-app). Écrit 000_decor.sql + 0001_… dans $S/em.
3. `S=<scratch> PGDIR=<pgdir> bash build-c36.sh` → base c36 (= prod après le 36 ; 109000/420400/421500/030100 exclues ; crlf.sql recopie les 6 corps CRLF de la prod).
4. Base de pose : `create database c37vN template c36` + privilèges par défaut simulés :
   alter default privileges for role postgres in schema public grant execute on functions to anon, authenticated, service_role; (idem tables, sequences).
5. Pose : psql -v ON_ERROR_STOP=1 -1 -f <chaque fichier, ordre des numéros> + insert supabase_migrations.schema_migrations(version,name).
6. Empreinte : psql -At -F $'\t' -f empreinte-obj.sql | LC_ALL=C sort  (TOUJOURS trier).
7. Sondes : générateur docs/a-mig-34/outils/gen-sondes-37-v11.py (branche a/mig-1111) : `python3 -I gen11.py $S` (lit o_a36 et o_c37v11 dans $PGDIR, les fichiers dans $S/f37v11).
