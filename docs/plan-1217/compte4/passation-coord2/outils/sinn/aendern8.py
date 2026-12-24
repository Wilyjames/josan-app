B='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-jetzt/'
def ers(f,a,b,n=1):
    p=B+f; t=open(p,encoding='utf-8').read(); c=t.count(a)
    assert c==n,(f,a[:70],c)
    open(p,'w',encoding='utf-8').write(t.replace(a,b))
ers('teile/b2-werte.js',"['Gerettet', stdZ(o.std, r), o.std ? C.mint : C.rot, stdV(r)], ['Schon zugesagt', std(o.si), o.si ? C.mint : C.ink]]","['Gerettet', std(o.std), o.std ? C.mint : C.rot, r.st ? 'von ' + komma(Math.max(r.st / 60, o.std)) : ''], ['Zugesagt', o.si ? std(o.si) : 'noch nichts', o.si ? C.mint : C.ink]]")
# Meldung auf der Stadt: in Ruhe sagt sie, wer was tun muss (der Titel steht schon rechts) ; Verlauf, Vorschau und Simulation in ganzen Sätzen
ers('teile/b4-meldung.js',"t = e.leer ? e.l : e.tag + ' ' + e.z + ' · ' + e.l; c = C[e.c];","t = e.leer ? e.l : typeof VERLAUFK !== 'undefined' ? VERLAUFK.kopf().meldung : e.tag + ' ' + e.z + ' · ' + e.l; c = C[e.c];")
ers('teile/b4-meldung.js',"o ? 'Weg ' + ABC(l.indexOf(o)) + ': ' + o.n : 'Für diesen Fall gibt es keinen gerechneten Weg'","o ? wegSatz(o, l.indexOf(o)) : 'Für diesen Fall gibt es keinen gerechneten Vorschlag'")
ers('teile/b4-meldung.js',"'Die Wege werden neu gerechnet …'","'Die Vorschläge werden neu gerechnet …'")
ers('teile/b4-meldung.js',"else if (S.modus === 3) { const h","else if (S.modus === 3 && typeof VORAUSK !== 'undefined') { t = VORAUSK.kopf().meldung; i = 'future'; c = C.gelb; } else if (S.modus === 3) { const h")
ers('teile/b4-meldung.js',"t = s.art === 'jetzt' ? KLAR.titel(F()) :","t = s.art === 'jetzt' ? werMuss(F().f) || KLAR.titel(F()) :")
ers('teile/b4-meldung.js',"function meldung() {","""/* „Vorschlag A: PersonX springt ein“ · „Einsatzleitung: Schicht besetzen“ */
const wegSatz = (o, i) => { const p = o.x && !o.x.statisch ? o.x.p : [], n = typeof simName === 'function' ? simName(o) : o.n; return `Vorschlag ${ABC(i)}: ${n}${p.length ? (p.length === 1 ? ' springt ein' : ' springen ein') : ''}`; };
const werMuss = f => { const g = KLAR.griff(FALLE(S.fall) || { f }), h = HAUS[HORT(f.g || '')] || HAUS[f.g] || null; return g && h ? `${h.n}: ${g[1]}` : ''; };
function meldung() {""")
print('ok')
