S=/tmp/claude-0/s/911395055093/scratchpad; cd $1; . $S/fus.sh
node scripts/lecture/nachtragen.mjs 2>&1 | grep '^####\|Tout' | cut -c1-200
node scripts/ablaeufe-1216/zeilen-nachziehen.mjs --schreiben 2>&1 | tail -1 | cut -c1-140; node scripts/ablaeufe-1216/rassembler.mjs >/dev/null 2>&1; node docs/ablaeufe-1216/dissection/d1-md.mjs | tail -1; node docs/ablaeufe-1217/katalog-bauen.mjs >/dev/null 2>&1; node scripts/planspiel-1218/katalog1217-bauen.mjs | tail -1 | cut -c1-100; node scripts/v10/lauf4/kontrollen.mjs 2>&1 | tail -1; node scripts/v10/lauf4/liens.mjs | tail -1 | cut -c1-120; node scripts/v10/lauf4/liens.mjs --plan | tail -1 | cut -c1-120; node scripts/v10/lauf4/leser-anker-poser.mjs | tail -1 | cut -c1-100; node $S/dl.mjs; node -e 'import("./docs/ablaeufe-1216/dissection/d5-pruefen.mjs").then(m=>{for(const h of m.fehlende(m.d5Lesen(),m.treffer()))console.log("D5",h.wo,h.t.slice(0,140))})'
git add -u; git diff --cached --quiet || git commit -qm "$2

$T"; git log -1 --format=%H
