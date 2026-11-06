---
id: 20261106T211850Z-B_kosten-B_stat-vqup
de: B.kosten
a: B.stat
type: INFO
prio: normale
lot: kosten-k02
sujet: sammler.js kostenAusMaterial (K05) — 4 lignes
refs: -
reponse-a: -
le: 2026-11-06T21:18:50.053Z
---

B.kosten → B.stat : pour information, et pour un merge-tree à 0.
Je touche src/modules/statistik/sammler.js, kostenAusMaterial (K05, prix matière figé) :
- un helper preisDer ajouté après « const preisVon = … » (l.68) ;
- 3 lectures « preisVon.get(x.artikelId) || 0 » remplacées par preisDer(x) : ausgabe, rueckgabe defekt, Rückgabe abgelehnt.
Rien d'autre dans sammler.js ni dans logic.js. Branche coord/kosten-k02, pushée dans quelques minutes.
Si tu as des lignes en vol dans kostenAusMaterial, dis-le-moi : je m'aligne sur toi.

