import sys
D='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-jetzt/'
def r(f): return open(D+f,encoding='utf-8').read()
def w(f,t): open(D+f,'w',encoding='utf-8').write(t)
def ers(f,a,b,n=1):
    t=r(f)
    if t.count(a)!=n: print('FEHLT',f,t.count(a),a[:110]); sys.exit(1)
    w(f,t.replace(a,b))
K='klar.js'; B='teile/b5-jetzt.js'
# Grund in der Liste „In Gefahr“: Der Fall weiß es genauer als der Plan
ers(K,"""const x = m.get(k(s)); if (x) x.f = x.f || f.id; else m.set(k(s), { ...s, gr: so === 'posten' ? (stelle(f).n > 1 ? stelle(f).n + ' Personen fehlen' : stelle(f).fn + ' fehlt') : GRUND[so], f: f.id }); }); });""","""const x = m.get(k(s)), gr = so === 'posten' ? (stelle(f).n > 1 ? stelle(f).n + ' Personen fehlen' : (stelle(f).fn || 'eine Person') + ' fehlt') : GRUND[so]; if (x) { if (!x.f) { x.f = f.id; if (so === 'posten') x.gr = gr; } } else m.set(k(s), { ...s, gr, f: f.id }); }); });""")
# Kein Weg: sagen, was geprüft wurde
ers(K,"""if (!o) return { stand: 'keiner', grund: fkt(L(f.f.oo)[0] || '') };""","""if (!o) { const auto = /^(fahrzeug|tuev|fahrzeug-bedarf)$/.test(SORTE(f.id)), q = (RF() || {}).kand || {}, wn = L(q.w).filter(x => x && x[1]).slice(0, 2).map(x => `${x[1]} × ${fkt(x[0])}`); return { stand: 'keiner', titel: auto ? 'Kein anderes Auto gefunden' : 'Kein Ersatz gefunden', grund: auto ? 'Unter den Autos und Fahrern von heute passt keines. Bitte von Hand zuordnen.' : q.g ? `${zahl(q.g, 'Person', 'Personen')} geprüft, keine passt${wn.length ? ': ' + wn.join(', ') : ''}.` : fkt(L(f.f.oo)[0] || '') || 'Niemand ist frei und hat alle Nachweise.' }; }""")
ers(B,"""<strong>Kein Ersatz gefunden</strong><small>${v.grund || er || 'Der Rechenkern hat niemanden gefunden, der frei ist und alle Nachweise hat.'}</small>""","""<strong>${v.titel || 'Kein Ersatz gefunden'}</strong><small>${v.grund || er}</small>""")
# Zeitleiste: „Jetzt“ steht auf der Marke „Jetzt“, nicht am Anfang von Schritt 1
ers('teile/b3-zeit.js',"""v = m === 3 ? S.hor : m === 1 ? (S.live ? S.live.i : S.vf) : S.t, s = m === 0 && hatFall() ? schritt() : null;""","""s = m === 0 && hatFall() ? schritt() : null, v = m === 3 ? S.hor : m === 1 ? (S.live ? S.live.i : S.vf) : s && s.art === 'jetzt' ? F().j * DAU + .1 : S.t;""")
C='stil-w0-klar.css'; t=r(C)
t=t.rstrip()
assert t.endswith('}')
t+="""
@media(max-width:740px){#werte .wert:nth-child(n+2) em{display:none}}
"""; w(C,t)
print('gut')
