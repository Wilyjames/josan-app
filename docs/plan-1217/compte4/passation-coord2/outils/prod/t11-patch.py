p='/tmp/claude-0/s/431028195639/scratchpad/final/abnahme/test-11-machbar.mjs'
t=open(p,encoding='utf-8').read()
def r(a,b):
    global t
    assert t.count(a)==1,(a[:120],t.count(a)); t=t.replace(a,b)
r("  await T.zeig('#tafelR'); await T.bild('geht-es-auf-urteil'); await eng('Geht es auf?');\n",
"""  /* die acht Bedingungen der Woche: Was dem übernommenen Weg fehlt, steht auch dort. Kein grünes „erfüllt“, solange Nächte ohne Bett sind. */
  const B8 = await T.js(() => { const f = l => (l.find(q => q.key === 'unterkunft') || {}).d, e = document.querySelector('#tafelR [data-bed8^="unterkunft:"]'); return { kern: f(R.woche().bed), d: f(NEHMEN.bedMit(R.woche().bed)), seite: e ? e.dataset.bed8 : '' }; });
  T.pruefe('A27c Die acht Bedingungen widersprechen dem nicht: „Unterkunft“ ist blockiert, nicht „erfüllt“, solange Nächte ohne Bett sind', B8.d === 'rot' && B8.seite === 'unterkunft:rot', 'Rechenkern allein: ' + B8.kern + ', mit dem übernommenen Weg: ' + B8.d);
  await T.zeig('#tafelR'); await T.bild('geht-es-auf-urteil'); await eng('Geht es auf?');
""")
r("  await T.bild('nachweis-fuer-die-disposition');\n",
"""  T.pruefe('A29b Der Nachweis nennt die Unterkunft „blockiert“ mit dem Grund, im Fenster und im kopierten Text', /Unterkunft\\s+blockiert · [^\\n]*fehlt/.test(NW.t) && !/Unterkunft\\s+erfüllt/.test(NW.t) && (await T.js(() => /- Unterkunft: blockiert \\(/.test(NACHWEIS.text()))));
  await T.bild('nachweis-fuer-die-disposition');
""")
r("  // --- die ausdrückliche Annahme: „Bett ist vergeben (Probe)“. Danach werden die anderen Bedingungen wieder geprüft.\n",
"""  /* Was hält es aus? Auch bei einem Ausfall zählt Zugesagtes ohne Machbarkeit nicht als gedeckt */
  await rechne('modus:2'); await rechne('sim:4', 700); await T.rechnet(LANG);
  const H4 = await T.js(() => { const e = document.querySelector('#tafelR [data-nichtsicher]'), h = R.halt(), p = h && h.gelesen ? h.p[S.schock] || h.p[0] : null, D = p ? R.punkt(p.art, p.i) : null; return { gerechnet: !!(D && D.gelesen), n: e ? +e.dataset.nichtsicher : 0, soll: D && D.gelesen ? NEHMEN.wocheTeil(D).ohne : 0, da: !D || !D.gelesen || document.getElementById('tafelR').innerText.includes('Ohne Handeln bleiben ' + stdM(D.lage.d.ged - NEHMEN.wocheTeil(D).ohne) + ' von ' + stdM(D.lage.d.gef)) }; });
  T.pruefe('A29c „Was hält es aus?“: Auch nach einem Ausfall zählt nur Gesichertes als gedeckt, der Rest steht getrennt da', H4.gerechnet && H4.n === H4.soll && H4.da, 'nicht mitgezählt ' + H4.n + ' Min.');
  await rechne('sim:0');
  // --- die ausdrückliche Annahme: „Bett ist vergeben (Probe)“. Danach werden die anderen Bedingungen wieder geprüft.
""")
r("  await T.bild('protokoll-der-probe'); await eng('Protokoll der Probe'); await T.tu('zu');\n",
"""  const PZ = await T.js(() => { const l = [...document.querySelectorAll('#fenster .log')]; return { n: l.length, min: Math.min(...l.map(e => e.querySelector('span').getBoundingClientRect().width / e.getBoundingClientRect().width)) }; });
  T.pruefe('A42e Das Protokoll ist lesbar: Uhrzeit, Punkt und Text stehen nebeneinander, der Text hat den größten Platz', PZ.n > 5 && PZ.min > .6, PZ.n + ' Einträge, Text mindestens ' + Math.round(PZ.min * 100) + ' % der Breite');
  await T.bild('protokoll-der-probe'); await eng('Protokoll der Probe'); await T.tu('zu');
""")
i=t.index("  T.pruefe('C3 Im Protokoll steht")
t=t[:i]+"""  T.pruefe('C2b Die Zusage der Person bleibt stehen („erhalten“): Gescheitert ist die Machbarkeit, nicht die Person', /erhalten/.test(N.zusage) && /hat zugesagt \\(Probe\\)/.test(N.zusage) && !/entfällt/.test(N.zusage) && /gescheitert/.test(N.mitte) && /Unterkunft/.test(N.mitte) && /entfällt/.test(N.abfahrt), N.abfahrt.slice(0, 40));
"""+t[i:]
r("offen: +end.dataset.offen, t: end.innerText }","offen: +end.dataset.offen, mb: end.dataset.machbar, gruen: end.style.getPropertyValue('--t').trim() === C.mint, t: end.innerText }")
i=t.index("    zahlen.kette = {")
t=t[:i]+"""    T.pruefe('D6b Grün ist der letzte Plan nur, wenn auch seine Machbarkeit aufgeht. Sonst steht „unter Vorbehalt“ da', !!K0.ende && (!K0.ende.traegt || (K0.ende.mb === 'geht' ? K0.ende.gruen : !K0.ende.gruen && /Letzter Plan, der trägt, unter Vorbehalt/.test(K0.ende.t) && /unter Vorbehalt/.test(K0.text.slice(0, 120)))), K0.ende ? K0.ende.mb : '');
"""+t[i:]
i=t.index("  await T.tu('anleer', 500); await T.rechnet(LANG); T.pruefe('D10")
j=t.index('\n',i)+1
t=t[:j]+"""  await rechne('modus:2'); await rechne('sim:1', 600); const ZM = await T.js(() => { const q = zielSchritte(), e = document.querySelector('#tafelR [data-mb]'); return { n: q ? q.n.length : 0, mb: e ? e.dataset.mb : '' }; });
  T.pruefe('D11 „Vom Ziel her“: Auch die gewählten Schritte nennen ihre Machbarkeit, bevor man sie übernimmt', ZM.n === 0 || ['nein', 'vorbehalt', 'geht'].includes(ZM.mb), ZM.n + ' Schritte, ' + ZM.mb);
"""+t[j:]
open(p,'w',encoding='utf-8').write(t); print('ok')
