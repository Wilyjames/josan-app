P="psql -h ${PGDIR:?} -p 54426 -U postgres"
$P -qc "drop database if exists c36" -c "create database c36"
cd ${S:?}/em
for f in 000_decor.sql $(ls | grep -E '^[0-9]{4}_2026' | grep -vE '20261111421500|20261105030100|20261111109000|20261111420400' | awk -F_ '!($2>"20261112431340")') ${S:?}/crlf.sql $(ls | grep -E '^[0-9]{4}_2026' | awk -F_ '$2>"20261112431340"'); do $P -q -d c36 -v ON_ERROR_STOP=1 -1 -f $f >/dev/null 2>${S:?}/e || { echo "ÉCHEC $f"; grep ERROR ${S:?}/e|head -3; exit 1; }; done; echo FINI
