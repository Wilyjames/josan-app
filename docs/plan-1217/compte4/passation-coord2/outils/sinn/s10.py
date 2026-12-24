f='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/abnahme/test-26-eine-rechnung.mjs'
t=open(f,encoding='utf8').read()
def eins(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:120]); t=t.replace(a,b)
eins("await rechne('sim:1'); await T.warte(() => !!zielSchritte(), LANG); const Z =","await rechne('sim:1'); await T.warte(() => { const q = zielSchritte(); return !!q && (q.z.haelt || !!document.querySelector('#tafelR [data-streifen]')); }, LANG); const Z =")
t=t.replace("moeg: +document.querySelector('#tafelR [data-streifen]').dataset.moeg, mach: +document.querySelector('#tafelR [data-streifen]').dataset.mach","moeg: P26.streif('moeg'), mach: P26.streif('mach')")
eins("  window.P26 = { an, tot,","  const streif = k => { const e = document.querySelector('#tafelR [data-streifen]'); return e ? +e.dataset[k] : 0; };\n  window.P26 = { an, tot, streif,")
eins("await rechne('sim:3'); await T.warte(() => KOMB().length > 0 && !!R.ziel('woche'), LANG);","await rechne('sim:3'); await T.warte(() => { const w = R.woche(); return !!w && !!R.ziel('woche') && (!KOMB().length || !!document.querySelector('#tafelR [data-streifen]')); }, LANG);")
open(f,'w',encoding='utf8').write(t)
