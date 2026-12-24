B='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/'
f='teile/e1-direkt.js'; t=open(B+f,encoding='utf8').read()
a="fe = unterwegs ? zahl(n, 'Angabe fehlt', 'Angaben fehlen') + ' noch' : n < 4 ? 'nicht gelesen: ' + namen.join(', ') : n + ' Angaben nicht gelesen', fk = unterwegs ? n + (n === 1 ? ' fehlt noch' : ' fehlen noch') : n === 1 ? 'fehlt: ' + namen[0] : n + ' nicht gelesen';   /* Fehlen bis zu drei Quellen, stehen ihre Namen da, nicht nur ihre Zahl */"
assert t.count(a)==1
t=t.replace(a,"mitN = 'nicht gelesen: ' + namen.join(', '), fe = unterwegs ? zahl(n, 'Angabe fehlt', 'Angaben fehlen') + ' noch' : n < 4 && mitN.length <= 38 ? mitN : zahl(n, 'Angabe', 'Angaben') + ' nicht gelesen', fk = unterwegs ? n + (n === 1 ? ' fehlt noch' : ' fehlen noch') : n === 1 && namen[0].length < 10 ? 'fehlt: ' + namen[0] : n + ' nicht gelesen';   /* Fehlen bis zu drei Quellen, stehen ihre Namen da, wenn sie ganz hineinpassen, sonst ihre Zahl ; alle Namen stehen im Hinweis und im Fenster */")
open(B+f,'w',encoding='utf8').write(t)
