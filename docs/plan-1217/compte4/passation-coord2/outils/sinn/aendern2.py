import sys
D='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-jetzt/'
def r(f): return open(D+f,encoding='utf-8').read()
def w(f,t): open(D+f,'w',encoding='utf-8').write(t)
def ers(f,a,b,n=1):
    t=r(f)
    if t.count(a)!=n: print('FEHLT',f,t.count(a),a[:90]); sys.exit(1)
    w(f,t.replace(a,b))
F='teile/b2-werte.js'
ers(F,"""else if (S.profil !== 'gf' && RE.pr.l[S.profil]) m = RE.pr.l[S.profil].z.slice(0, 3).map(""","""else if (!KLAR.leitung(S.profil) && RE.pr.l[S.profil]) m = RE.pr.l[S.profil].z.slice(0, 3).map(""")
t=r(F); a=t.index("  else m = [UNGELESEN.has('sh') ?"); b=t.index("\n",a)
neu="""  else { /* Leitung: die ganze laufende Woche. Jede Zahl mit Einheit und Zeitraum ; „In Gefahr“ ist die Summe der Liste, die sich beim Antippen öffnet (klar.js). */
    const wo = RE.sh.wo, be = wo.bestaetigt === undefined ? g3erl[2] : wo.bestaetigt, g = KLAR.gefahr(), h = KLAR.summe(g), ohne = UNGELESEN.has('sh') || UNGELESEN.has('faelle');
    m = [['Bestätigt, KW ' + KWH, UNGELESEN.has('sh') || be === null ? NGW : komma(be), UNGELESEN.has('sh') || be === null ? C.gelb : C.mint, UNGELESEN.has('sh') ? '' : 'von ' + komma(wo.stunden) + ' Std.', 'bahnhoefe'], ['In Gefahr', ohne && !g.length ? NGW : g.length ? komma(h) + ' Std.' : 'nichts', ohne && !g.length ? C.gelb : g.length ? C.rot : C.mint, g.length ? zahl(g.length, 'Schicht', 'Schichten') : '', 'gefahr'], ['Baustellen', AKTIV.length, C.ink, 'diese Woche', 'haus:baustelle']]; }"""
t=t[:a]+neu+t[b:]
w(F,t)
ers(F,"""const d = S.modus === 0 && S.profil !== 'gf' && !S.live ? 'haus:' + (HAUSVON[DEIN()] || ['zwilling'])[0] : 'bahnhoefe'; $('werte').innerHTML = m.map(([n, v, c, e]) => `<button class="wert" data-do="${n === 'Baustellen' ? 'haus:baustelle' : n === 'Gefährdet' ? 'sim2' : d}" title="Antippen zeigt, was dahinter steht">""","""const d = S.modus === 0 && !KLAR.leitung(S.profil) && !S.live ? 'haus:' + (HAUSVON[DEIN()] || ['zwilling'])[0] : 'bahnhoefe'; $('werte').innerHTML = m.map(([n, v, c, e, z]) => `<button class="wert" data-do="${z || d}" title="Antippen zeigt, was dahinter steht">""")
print(r(F)[-1900:])
