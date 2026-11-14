#!/bin/bash
cd "$1" || exit 1
S=scripts/v10/lauf4/banc/sandkasten.mjs
R=src/modules/notifications/repository.js
B=src/__tests__/lauf4/banc-remise-en-place-sans-emission.test.js
run(){ npx vitest run --project baenke $B 2>&1 | grep -E "Tests  |Test Files" | tr '\n' ' '; echo; }
echo "### 0 · TEL QUEL (doit etre VERT)"; run
echo "### M1 · on remet l ancien chemin : tout repasse par la porte d emission"
cp $S /tmp/s.bak
python3 -I - <<'PY'
import io
p="scripts/v10/lauf4/banc/sandkasten.mjs"; s=io.open(p,encoding="utf-8").read()
a=s.index("  AUSSORTIERT = [];\n  if (z.meldungen && z.meldungen.length) {")
b=s.index("  // LA BASE DE LA FUSION DU PLAN",a)
s=s[:a]+"  AUSSORTIERT = [];\n  if (z.meldungen && z.meldungen.length) await notificationsRepository.sendeAlle(kopie(z.meldungen));\n"+s[b:]
io.open(p,"w",encoding="utf-8").write(s)
PY
run; cp /tmp/s.bak $S
echo "### M2 · le tri laisse TOUT passer (motif toujours nul)"
cp $S /tmp/s.bak; sed -i 's/const motif = nichtAvisMotif(n);/const motif = null;/' $S; run; cp /tmp/s.bak $S
echo "### M3 · l ecart devient SILENCIEUX (plus d avertissement)"
cp $S /tmp/s.bak; python3 -I -c "
import io,re
p='scripts/v10/lauf4/banc/sandkasten.mjs'; s=io.open(p,encoding='utf-8').read()
i=s.index('    if (aussortiert.length) console.warn'); j=s.index('    if (avis.length)',i)
io.open(p,'w',encoding='utf-8').write(s[:i]+s[j:])
"; run; cp /tmp/s.bak $S
echo "### M4 · l avertissement imprime TOUTE l entree (fuite d un champ de personne)"
cp $S /tmp/s.bak; python3 -I -c "
import io
p='scripts/v10/lauf4/banc/sandkasten.mjs'; s=io.open(p,encoding='utf-8').read()
s=s.replace('''      motif,
    });''','''      motif,
      tout: JSON.stringify(n),
    });''')
io.open(p,'w',encoding='utf-8').write(s)
"; run; cp /tmp/s.bak $S
echo "### M5 · on ADOUCIT la porte (la regle ne refuse plus rien)"
cp $R /tmp/r.bak; python3 -I -c "
import io
p='src/modules/notifications/repository.js'; s=io.open(p,encoding='utf-8').read()
i=s.index('export function nichtAvisMotif(n) {')
j=s.index('\n', i)
s=s[:j+1]+'  return null;\n'+s[j+1:]
io.open(p,'w',encoding='utf-8').write(s)
"; run; cp /tmp/r.bak $R
echo "### retour : $(git status --porcelain | wc -l) fichier(s) sale(s)"
