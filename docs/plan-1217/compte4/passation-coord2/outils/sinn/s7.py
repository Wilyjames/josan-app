f='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/teile/c7-zahlen.js'
t=open(f,encoding='utf8').read(); assert t.count("'idea0'")==1; t=t.replace("'idea0'","'menu'"); open(f,'w',encoding='utf8').write(t)
f='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-eins/abnahme/test-25-stellen.mjs'
t=open(f,encoding='utf8').read()
def eins(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:100]); t=t.replace(a,b)
i=t.index("  /* zählt die Zeilen über alle Seiten, dazu die Zahlen an den Gruppen */"); j=t.index("  /* rot oder gelb und kein Eintrag im Verzeichnis")
t=t[:i]+"""  /* zählt die Zeilen über alle Seiten. Eine Liste von Ursachen wird Ursache für Ursache geöffnet: Ihre Zahl und ihre Zeilen müssen gleich sein */
  const seiten = async () => { let n = 0, o = 0; for (let i = 0; i < 200; i++) { const l = [...f.querySelectorAll('.zliste .zz')]; n += l.length; o += l.filter(e => !/Dran: |Niemand ist genannt/.test(e.innerText)).length; const w = f.querySelector('.blaett [data-do="zahlS:1"]'); if (!w || w.disabled) break; w.click(); await warte(12); } return [n, o]; };
  const hilf = () => (f.querySelector('.stauh') || {}).textContent || '';
  const lesen = async () => { const r = { n: 0, o: 0, g: [], hilft: [], falsch: [] }, l = [...f.querySelectorAll('.staur')].map(b => [b.dataset.do, zahl(b.querySelector('b').textContent)]);
    if (!l.length) { const [n, o] = await seiten(); r.n = n; r.o = o; if (f.querySelector('.stauh')) { r.g.push(n); r.hilft.push(hilf()); } return r; }
    for (const [d, z] of l) { const b = [...f.querySelectorAll('.staur')].find(x => x.dataset.do === d); if (!b.classList.contains('auf')) { b.click(); await warte(12); } const [n, o] = await seiten(); r.n += n; r.o += o; r.g.push(z); r.hilft.push(hilf()); if (n !== z) r.falsch.push(`${d}: ${z} → ${n}`); if (f.querySelectorAll('.staur.auf').length !== 1) r.falsch.push(d + ': nicht genau eine Ursache offen'); } return r; };
"""+t[j:]
eins(".map(x => [x.dataset.do, T25.zahl(x.innerText)]);\n",".map(x => [x.dataset.do, T25.zahl((x.querySelector('b') || x).textContent)]);\n")
eins("if (q.n !== n || t !== n || (q.g.length && g !== n)) o.falsch.push(","if (q.n !== n || t !== n || (q.g.length && g !== n) || q.falsch.length) o.falsch.push(")
i=t.index("  const fi = await T.js(async () => {"); j=t.index("  // --- D · Meldungen und Hinweise halten nichts auf")
t=t[:i]+"""  const fi = await T.js(async () => { const o = { n: 0, falsch: [], sprung: 0, waende: 0 }, f = T25.f; for (const h of ['zwilling', 'kraftstoff', 'einsatzleitung', 'verwaltung'].filter(h => HAUS[h] && T25.einmal(h).size)) { T25.zu(); oeffnen(h); await T25.warte(40); act('zahl:h:' + h + ':alle'); await T25.warte(20); if (!f.querySelector('.staur')) { if (!f.querySelector('.stauh')) o.falsch.push(h + ': keine Ursachen im Fenster'); continue; }
      const t = T25.zahl(f.querySelector('h2').textContent.replace(HAUS[h].n, '')), q = await T25.lesen(); o.n += q.g.length; o.falsch.push(...q.falsch.map(x => h + ' ' + x)); if (q.n !== t || q.g.reduce((s, x) => s + x, 0) !== t) o.falsch.push(`${h}: Titel ${t}, Ursachen ${q.g.reduce((s, x) => s + x, 0)}, Zeilen ${q.n}`);
      const a = f.querySelector('.staur.auf'); a.click(); await T25.warte(15); if (f.querySelector('.staur.auf') || f.querySelector('.zliste')) o.falsch.push(h + ': noch einmal antippen schließt nicht');
      /* Die Zeile, die du antippst, bleibt unter dem Finger, auch wenn darüber eine andere zugeht */
      const l = [...f.querySelectorAll('.staur')]; if (l.length > 3) { l[0].click(); await T25.warte(15); const d = l[2].dataset.do, z = () => [...f.querySelectorAll('.staur')].find(x => x.dataset.do === d); z().scrollIntoView({ block: 'center' }); await T25.warte(15); const y = z().getBoundingClientRect().top; z().click(); await T25.warte(15); if (Math.abs(z().getBoundingClientRect().top - y) > 2 && f.scrollTop > 1) o.sprung++; }
      if ([...f.querySelectorAll('div,section')].some(e => [...e.children].filter(c => c.tagName === 'BUTTON' && c.getBoundingClientRect().width < f.clientWidth * .6).length > 4)) o.waende++; f.close(); } T25.zu(); return o; });
  T.pruefe('C2 „Alle nach Ursache“: eine Liste der Ursachen, jede öffnet genau ihre Zeilen, zusammen sind es alle', fi.n > 8 && !fi.falsch.length, `${fi.n} Ursachen${fi.falsch.length ? ' ; falsch: ' + fi.falsch.slice(0, 4).join(' | ') : ''}`);
  T.pruefe('C3 Kein Sprung beim Auf- und Zuklappen, keine Wand aus Knöpfen', fi.n > 8 && !fi.sprung && !fi.waende, `${fi.sprung} Sprünge, ${fi.waende} Wände`);
"""+t[j:]
eins("document.querySelectorAll('#tafelR .stauk,#tafelR .stauu,#tafelR .stau .mini')","document.querySelectorAll('#tafelR .stau button')")
eins("""await T.js(() => act('zahl:h:zwilling:alle')); await T.p.waitForTimeout(350); await T.bild('fenster-nach-ursache');""","""await T.js(() => act('zahl:h:zwilling:alle')); await T.p.waitForTimeout(350); await T.bild('fenster-nach-ursache'); await T.js(() => { const b = T25.f.querySelectorAll('.staur')[1]; if (b) b.click(); }); await T.p.waitForTimeout(350); await T.bild('fenster-eine-ursache-offen');""")
eins("r = [...f.querySelectorAll('.staufil button')].map(e => e.getBoundingClientRect().height); return { h: Math.min(99, ...r), quer: f.scrollWidth > f.clientWidth + 1, breit: [...f.querySelectorAll('.zz strong,.staugr')]","r = [...f.querySelectorAll('.staur')].map(e => e.getBoundingClientRect().height); return { n: r.length, h: Math.min(99, ...r), quer: f.scrollWidth > f.clientWidth + 1, breit: [...f.querySelectorAll('.zz strong,.staur,.stauh')]")
eins("!g2.quer && !g2.breit && g2.h >= (T.klein ? 43.5 : 31.5), `Filter ${Math.round(g2.h)} hoch`","g2.n > 3 && !g2.quer && !g2.breit && g2.h >= 43.5, `${g2.n} Ursachen, ${Math.round(g2.h)} hoch`")
open(f,'w',encoding='utf8').write(t)
