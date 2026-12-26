#!/bin/bash
# dlg.sh <préfixe> <fichier> <largeur>
S=/tmp/claude-0/s/665446396190/scratchpad; cd $S/wo; P=$1
if [ "$(cat $S/banks/neu29/kopf 2>/dev/null)" != "$(git rev-parse HEAD)" ]; then KARTE=$S/kneu.tsv BANK_TMP=$S/banks/neu29 NUR_BAU=1 timeout 580 node $S/zz-netz.mjs > $S/bau.log 2>&1; ls -t $S/banks/neu29/*.tar | tail -n +2 | xargs -r rm; git rev-parse HEAD > $S/banks/neu29/kopf; for k in b c; do rm -rf $S/banks/neu29$k; cp -a $S/banks/neu29 $S/banks/neu29$k; done; fi
node -e 'const fs=require("fs");const [f,p]=process.argv.slice(1);const m=new Map();for(const l of fs.readFileSync(f,"utf8").split("\n").filter(Boolean)){const k=l.split("|")[0];m.set(k,[...(m.get(k)||[]),l]);}const T=[[],[],[]];for(const l of [...m.values()].sort((a,b)=>b.length-a.length))T.sort((a,b)=>a.length-b.length)[0].push(...l);T.forEach((t,i)=>fs.writeFileSync(p+i+".txt",t.join("\n")+"\n"));' $2 $S/$P
b=(neu29 neu29b neu29c); for i in 0 1 2; do (KARTE=$S/kneu.tsv BANK_TMP=$S/banks/${b[$i]} timeout 2400 node scripts/smart-fragen-1223/zz-dialog.mjs $S/$P$i.json $S/$P$i.txt "" ${3:-1440} > $S/$P$i.log 2>&1) & done; wait
echo fertig
