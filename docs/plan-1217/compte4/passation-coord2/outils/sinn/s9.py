f='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/abnahme/test-23-stadt.mjs'
t=open(f,encoding='utf8').read()
a="  const zeilen = async () => { let n = 0; for (let i = 0; i < 80; i++)"
assert t.count(a)==1
t=t.replace(a,"  const seiten = async () => { let n = 0; for (let i = 0; i < 80; i++)")
i=t.index("  const seiten = async"); j=t.index("\n",i)
t=t[:j+1]+"""  /* Eine Liste von Ursachen (c7-zahlen.js): jede einmal öffnen, ihre Zeilen zusammenzählen */
  const zeilen = async () => { const l = [...f.querySelectorAll('.staur')].map(b => b.dataset.do); if (!l.length) return seiten(); let n = 0; for (const d of l) { const b = [...f.querySelectorAll('.staur')].find(x => x.dataset.do === d); if (!b.classList.contains('auf')) { b.click(); await warte(15); } n += await seiten(); } return n; };
"""+t[j+1:]
open(f,'w',encoding='utf8').write(t)
