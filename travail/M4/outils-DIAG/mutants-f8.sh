#!/bin/bash
cd "$1" || exit 1
K=src/lib/kaskadeFotoH3.js
B=src/__tests__/m4-t42-verlauf/f8-die-photo-sagt-was-sie-nicht-lesen-konnte.test.js
run(){ npx vitest run --project baenke $B 2>&1 | grep -E "Tests  " | tr -d '\n'; echo; }
echo -n "0 · TEL QUEL            : "; run
cp $K /tmp/k.bak
echo -n "M1 · ecrit TOUJOURS     : "; sed -i 's/if (await kaskadeFotoH3Aktiv({ schalter })) {/if (true) {/' $K; run; cp /tmp/k.bak $K
echo -n "M2 · AVALE le refus     : "; python3 -I -c "
import io; p='src/lib/kaskadeFotoH3.js'; s=io.open(p,encoding='utf-8').read()
s=s.replace('    throw fehler;\n  }\n}','    return null;\n  }\n}')
io.open(p,'w',encoding='utf-8').write(s)"; run; cp /tmp/k.bak $K
echo -n "M3 · refus RECONSTRUIT  : "; python3 -I -c "
import io; p='src/lib/kaskadeFotoH3.js'; s=io.open(p,encoding='utf-8').read()
s=s.replace('    throw fehler;\n  }\n}','    throw new Error(String((fehler && fehler.message) || \"Stand nicht lesbar\"));\n  }\n}')
io.open(p,'w',encoding='utf-8').write(s)"; run; cp /tmp/k.bak $K
echo -n "M5 · acteur = le ROLE   : "; sed -i 's/akteur: wer, rolle: drole || null,/akteur: drole || null, rolle: drole || null,/' $K; run; cp /tmp/k.bak $K
echo -n "M6 · interrupteur a AN  : "; sed -i 's/  } catch { return false; }/  } catch { return true; }/; s/return schalterAn(KASKADE_FOTO_H3_SCHALTER) === true;/return true;/' $K; run; cp /tmp/k.bak $K
echo "retour : $(git status --porcelain | wc -l) fichier(s) sale(s)"
