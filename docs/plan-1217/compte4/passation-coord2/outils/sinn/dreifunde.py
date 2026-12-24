import sys
W=sys.argv[1]; fehler=[]
def tausche(f,paare):
    p=W+'/'+f; t=open(p,encoding='utf-8').read(); o=t
    for alt,neu,n in paare:
        c=t.count(alt)
        if c!=n:
            if neu in t and c==0: print(f,'schon da:',alt[:50]); continue
            fehler.append((f,alt[:80],c,n)); continue
        t=t.replace(alt,neu)
    if t!=o: open(p,'w',encoding='utf-8').write(t); print('ok',f)
tausche('motoren-vorn.js',[
 # 1 falsche Null
 ("const k = KOSTEN.von(o.x); if (!KOSTEN.darf()) return da('ruhig', DE(Math.round(k.km)), `in ${zahl(k.fahrten, 'Fahrt', 'Fahrten')} für den Plan`, 'km');\n      return { ...da(k.unvoll ? 'fehlt' : 'ruhig', DE(Math.round(k.eur)), k.unvoll ? 'mindestens, Preise fehlen' : 'Mehrkosten für den Plan', '€') }; },",
  "return kostS(KOSTEN.von(o.x)); },",1),
 ("  /* ---- die neun Ergebnisse.","  /* Kosten des Plans. Ohne Entfernung gibt es keine Zahl: nie „0 €“ und nie „0 km“ (Abnahme, 23.12.2026). Ist ein Teil bekannt, steht „mindestens“ dabei. */\n  function kostS(k) {\n    const ohne = k.ohneKm ? `Entfernung fehlt für ${zahl(k.ohneKm, 'Fahrt', 'Fahrten')}` : 'Preise fehlen', leer = { s: 'fehlt', w: 'unbekannt', z: '', t: ohne, e: '' };\n    if (KOSTEN.darf()) return !k.unvoll ? da('ruhig', DE(Math.round(k.eur)), 'Mehrkosten für den Plan', '€') : Math.round(k.eur) ? da('fehlt', DE(Math.round(k.eur)), 'mindestens, ' + ohne, '€') : leer;\n    if (!k.fahrten) return da('ruhig', '0', 'für den Plan nötig', 'Fahrten'); return Math.round(k.km) ? da(k.ohneKm ? 'fehlt' : 'ruhig', DE(Math.round(k.km)), k.ohneKm ? 'mindestens, ' + ohne : `in ${zahl(k.fahrten, 'Fahrt', 'Fahrten')} für den Plan`, 'km') : leer;\n  }\n  /* ---- die neun Ergebnisse.",1),
 ("<em>${w}${q.s === 'rechnet' ? ' …' : ''}</em>","<em>${q.w || w}${q.s === 'rechnet' ? ' …' : ''}</em>",1),
 # 2 falsche Pause: Wer die Regeln nicht lesen darf, weiß nicht, ob er steht
 ("() => { const s = AUTO.stand(), A = auftr(); if (s.z === 2) return da('ruft', 'Pause', 'bis ein Mensch ihn freigibt'); if (!A || !A.status || A.n == null) return ngT('zwilling', 'Aufträge');","() => { const s = AUTO.stand(), A = auftr(); if (AUTO.verdeckt) return zuT('Für dich nicht freigegeben.'); if (s.z === 2) return da('ruft', 'Pause', 'bis ein Mensch ihn freigibt'); if (!A || !A.status || A.n == null) return ngT('zwilling', 'Aufträge');",1),
 ("DE(auftr().status.wartet_ja || 0) + ' warten auf dein Ja' : 'nicht gelesen')","DE(auftr().status.wartet_ja || 0) + ' warten auf dein Ja' : AUTO.verdeckt ? 'für dich nicht freigegeben' : 'nicht gelesen')",1)])
t=open(W+'/motoren-vorn.js',encoding='utf-8').read()
a="return !k ? '' : KOSTEN.darf() ? (k.unvoll ? 'ab ' : '') + DE(Math.round(k.eur)) + ' €' : DE(Math.round(k.km)) + ' km'"
print('Feld „Bester Plan der Woche“:',t.count(a))
if t.count(a)==1:
    t=t.replace(a,"if (!k) return ''; const q = kostS(k); return q.z ? (/^mindestens/.test(q.t) ? 'ab ' : '') + q.z + ' ' + q.e : 'unbekannt'"); open(W+'/motoren-vorn.js','w',encoding='utf-8').write(t)
else: fehler.append(('motoren-vorn FKT',a[:40]))
tausche('autopilot.js',[
 ("    if (st.tab === 1) return kopfT + band('neu') + tAkt(l, s)","    /* Wer die Regeln des Autopiloten nicht lesen darf, dem sagt diese Seite nicht, ob er steht: Sie weiß es nicht. */\n    if (ZUA && !st.tab) return kopfT.replace(chip(zw[0], C[zw[1]]), () => chip('nicht freigegeben', C.soft)) + teil(`<h3>Zustand</h3><p class=\"hinw\">${ico('lock')}<span>Ob der Autopilot gerade arbeitet, was er tut und was auf ein Ja wartet, ist für dich nicht freigegeben. Das sehen Geschäftsführung und Administrator.</span></p><p class=\"hinw\">${ico('info')}<span>Lohn bleibt geschlossen: Ihn rührt der Autopilot nie an.</span></p>`, 'eng fuell') + `<div class=\"tun\">${kn('mauto:2', 'Seine Rechte ansehen', 'lock')}</div>`;\n    if (st.tab === 1) return kopfT + band('neu') + tAkt(l, s)",1)])
# 3 was eine Schicht sperrt, zuerst
tausche('zuerst.js',[
 ("const f = l[0], liste = l.length === 1 ? ZAHLEN.ausFall(f) : null; return { t,","const f = l[0], liste = l.length === 1 ? ZAHLEN.ausFall(f) : null, um = Math.min(...l.map(f => (KLAR.gruppe(f) === 0 ? KLAR.offen(f)[0].von : Infinity))); return { t, um: um < Infinity ? um : null,",1),
 ("  /* Was ein anderer erledigt, ist nie die erste Meldung: zuerst das Eigene, darin die Reihenfolge der Tabelle */","  /* Was eine Schicht sperrt, steht vorn, nach ihrer Uhrzeit, auch wenn gerade ein anderer dran ist (Abnahme, 23.12.2026: Der TÜV für morgen, 07:00 Uhr, stand an vierter Stelle).\n     Sonst ist, was ein anderer erledigt, nie die erste Meldung: zuerst das Eigene, darin die Reihenfolge der Tabelle. um: Beginn der ersten Schicht, die der Punkt sperrt */",1),
 (".filter(q => q.n).sort((a, b) => (!!a.dran && a.dran !== p) - (!!b.dran && b.dran !== p) || a.i - b.i), eigen = p => offen(p).find(q => !q.dran || q.dran === (p || S.profil));",".filter(q => q.n).sort((a, b) => (a.um == null) - (b.um == null) || (a.um != null ? a.um - b.um : 0) || (!!a.dran && a.dran !== p) - (!!b.dran && b.dran !== p) || a.i - b.i), eigen = p => offen(p).find(q => q.um != null || !q.dran || q.dran === (p || S.profil));",1)])
tausche('ueberblick.js',[
 ("<h2>${eig.t}: ${tsd(eig.n)}</h2><p>${KLAR.fkt(eig.erst)}.${l.length ? ` Dazu ${zahl(l.length, 'Fall', 'Fälle')}, bei denen andere dran sind.` : ''}</p>`","<h2>${eig.t}: ${tsd(eig.n)}</h2><p>${KLAR.fkt(eig.erst)}${eig.dran && eig.dran !== p ? `, dran: ${eig.werT || PN[eig.dran]}` : ''}.${(n => (n ? ` Dazu ${zahl(n, 'Fall', 'Fälle')}, bei denen andere dran sind.` : ''))(l.filter(f => !(eig.fl || []).includes(f)).length)}</p>`",1),
 ("kn(eigZ ? ZUERST.befehl(eigZ) : 'fallId:' + erst.id, 'Mit dem Dringendsten anfangen', 'next')","kn(!eigZ ? 'fallId:' + erst.id : eigZ.f ? 'fallId:' + eigZ.f.id : ZUERST.befehl(eigZ), 'Mit dem Dringendsten anfangen', 'next')",1)])
# Probe 37: die neue Reihenfolge
p=W+'/abnahme/test-37-zuerst.mjs'; t=open(p,encoding='utf-8').read(); a="i = of.findIndex(x => x.dran && x.dran !== S.profil)"
b="eigenVor: i < 0 || of.slice(i).every(x => x.dran && x.dran !== S.profil)"
if t.count(a)==1 and t.count(b)==1:
    t=t.replace(a,"sp = of.filter(x => x.um != null), re = of.filter(x => x.um == null), i = re.findIndex(x => x.dran && x.dran !== S.profil)").replace(b,"eigenVor: (i < 0 || re.slice(i).every(x => x.dran && x.dran !== S.profil)) && of.slice(0, sp.length).every((x, k) => x.um != null && (!k || of[k - 1].um <= x.um))")
    t=t.replace("//   Z3  Was ein anderer erledigt, steht nie vor dem Eigenen, und dabei steht, wer dran ist.","//   Z3  Was eine Schicht sperrt, steht vorn, nach ihrer Uhrzeit. Sonst steht, was ein anderer erledigt, nie vor dem Eigenen, und dabei steht, wer dran ist."); open(p,'w',encoding='utf-8').write(t); print('ok test-37')
elif 'sp = of.filter' in t: print('test-37 schon da')
else: fehler.append(('test-37',t.count(a),t.count(b)))
print('FEHLER' if fehler else 'alles gesetzt',fehler)
