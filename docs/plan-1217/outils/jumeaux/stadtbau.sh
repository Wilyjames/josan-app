# stadtbau.sh <ref> <dist> : bâtit la page de la ville depuis ses sources, données vides (la bühne donne les vraies), et la pose dans un build local
S=/tmp/claude-0/s/896468818415/scratchpad; cd $S/seite; git checkout -q --detach $1; rm -rf $S/sbau; cp -r docs/plan-1217/planspiel-direkt-1223/seite $S/sbau; cd $S/sbau
mkdir -p echt/bau; echo '{}' > echt/bau/haeuser.json; echo '{}' > echt/bau/rest.json; echo '{"jetzt":29800000}' > echt/bau/zusatz-kern.json
python3 bauen.py p.html && rm -rf oeff && mkdir oeff && python3 bauen-app.py p.html oeff d.json && python3 direkt-bauen.py oeff && rm -rf $2/planspiel-fassung && cp -r oeff $2/planspiel-fassung && ls $2/planspiel-fassung | wc -l
