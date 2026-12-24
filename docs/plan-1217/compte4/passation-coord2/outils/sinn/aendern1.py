import re,sys
D='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-jetzt/'
def r(f): return open(D+f,encoding='utf-8').read()
def w(f,t): open(D+f,'w',encoding='utf-8').write(t)
def ers(f,a,b,n=1):
    t=r(f)
    if t.count(a)!=n: print('FEHLT',f,t.count(a),a[:90]); sys.exit(1)
    w(f,t.replace(a,b))
# Reihenfolge: klar.js direkt nach echt.js
t=r('reihenfolge.txt')
if 'klar.js' not in t: w('reihenfolge.txt',t.replace('echt.js\n','echt.js\nklar.js\n',1))
# a2: die Fälle eines Profils ; die Leitung sieht alle, zuerst was eine Schicht kostet
ers('teile/a2-szene.js',"""function faelle() { const p = S.profil; if (p === 'lo') return []; const l = p === 'gf' ? FALL.filter(f => f.id !== 'lohn-aussen') : FALL.filter(f => f.id !== 'lohn-aussen' && f.p.split(' ').includes(p)), e = (PROFIL.find(x => x[0] === p) || [])[2]; return [...l].sort((a, b) => (b.id === e) - (a.id === e) || (b.werc === p) - (a.werc === p)); }""",
"""/* Leitung (Geschäftsführung, Administrator): alle offenen Fälle. Jedes andere Profil: seine Fälle, zuerst die, bei denen es selbst dran ist.
   Darin gilt überall dieselbe Reihenfolge (klar.js): was eine Schicht kostet, das Nächste zuerst, dann die Woche, das Büro, die App. */
const FAELLE = {};
function faelleVon(p) { if (p === 'lo') return []; if (FAELLE[p]) return FAELLE[p]; const l = KLAR.leitung(p), q = FALL.filter(f => f.id !== 'lohn-aussen' && (l || f.p.split(' ').includes(p))); return (FAELLE[p] = q.sort((a, b) => (l ? 0 : (b.werc === p) - (a.werc === p)) || KLAR.nach(a, b))); }
function faelle() { return faelleVon(S.profil); }""")
# d2: ein Profil beginnt mit seinem dringendsten Fall
ers('teile/d2-befehl.js',"""const f = (PROFIL.find(x => x[0] === p) || [])[2]; S.modus = 0;""","""S.modus = 0;""")
ers('teile/d2-befehl.js',"""if (f && FALLE(f)) fallSetzen(f, null); else { const l = faelle(); if (l.length) fallSetzen(l[0].id, null); else { S.fall = ''; S.t = 0; S.haus = ''; S.spielt = false; } }""","""{ const l = faelle(); if (l.length) fallSetzen(l[0].id, null); else { S.fall = ''; S.t = 0; S.haus = ''; S.spielt = false; } }""")
# c3: „Jetzt“ hält in der Gegenwart an ; Kommendes nur, wenn man es selbst wählt
ers('teile/c3-bild.js',"""{ const v = stufe(), max = F().s.length * DAU - .01; S.t = Math.min(max, S.t + dt * S.tempo); if (S.t >= max) S.spielt = false;""","""{ const v = stufe(), max = laufEnde(); S.t = Math.min(max, S.t + dt * S.tempo); if (S.t >= max) S.spielt = false;""")
ers('teile/c3-bild.js',"""const TAKTE = [];""","""const TAKTE = [];
/* „Jetzt“ läuft bis zur Gegenwart und bleibt dort stehen: Was noch nicht passiert ist, spielt nur, wer selbst einen späteren Schritt wählt. */
const laufEnde = () => { const f = F(); return (stufe() <= f.j ? f.j + 1 : f.s.length) * DAU - .01; };""")
# d3: Abspielen zeigt, wie es dazu kam ; Profile mit ihrem dringendsten Fall
ers('teile/d3-act.js',"""if (S.modus === 0 && S.t >= F().s.length * DAU - .1) S.t = 0;""","""if (S.modus === 0 && !S.spielt && S.t >= laufEnde() - .1) S.t = 0;""")
ers('teile/d3-act.js',"""S.t = ((stufe() + 1) % F().s.length) * DAU + .02;""","""S.t = ((stufe() + 1) % (stufe() <= F().j ? F().j + 1 : F().s.length)) * DAU + .02;""")
ers('teile/d3-act.js',"""${PROFIL.map(([k, t, f]) => { const id = oid(k === 'lo' ? 'prof.lohn' : k), p = RE.pr.l[k], N = f && FALLE(f); return `<button class="${S.profil === k ? 'an' : ''}" data-do="profil:${k}">${sym(icV(id), O[id].f)}<span>${t}<small>${N ? N.n : 'nur sichtbar'}</small>${p && p.zt ? `<small class="hell">${p.zt}</small>` : ''}</span></button>`; }).join('')}""","""${PROFIL.map(([k, t]) => { const id = oid(k === 'lo' ? 'prof.lohn' : k), l = faelleVon(k), N = l[0]; return `<button class="${S.profil === k ? 'an' : ''}" data-do="profil:${k}">${sym(icV(id), O[id].f)}<span>${t}<small>${N ? KLAR.titel(N) : k === 'lo' ? 'nur sichtbar' : 'gerade ruhig'}</small>${l.length > 1 ? `<small class="hell">${l.length} offene Fälle</small>` : ''}</span></button>`; }).join('')}""")
ers('teile/d3-act.js',"""fenster('17 Profile, jedes mit eigener Ankunft', `<p>Jede Person sieht zuerst ihr Gebäude und ihren wichtigsten Fall.</p>""","""fenster('Mit wessen Augen?', `<p>17 Profile. Jedes sieht zuerst, was bei ihm am dringendsten ist.</p>""")
ers('teile/d3-act.js',"""${FALL.slice(0, 5).map(f => `<button data-do="fallId:${f.id}">${sym(icV(oid(f.ort)), f.z === 'x' ? C.rot : C.gelb)}<span>${f.karte[0]}<small>${f.n} · dran: ${f.wer}</small></span></button>`).join('')}""","""${(hatFall() ? faelle() : faelleVon('gf')).slice(0, 5).map(f => `<button data-do="fallId:${f.id}">${sym(icV(oid(f.ort)), f.z === 'x' ? C.rot : C.gelb)}<span>${KLAR.titel(f)}<small>${KLAR.karte(f)[1]} · dran: ${f.wer}</small></span></button>`).join('')}""")
ers('teile/d3-act.js',"""case 'josan': { const f = hatFall() ? F() : FALL[0] || KEINER, o = f.f.opt[0]; return fenster('Josan', `<div class="sprich">${ico('chat')}<span>${f.f.ti}. ${f.f.x} ${o ?""","""case 'josan': { const f = hatFall() ? F() : faelleVon('gf')[0] || KEINER, o = f.f.opt[0]; return fenster('Josan', `<div class="sprich">${ico('chat')}<span>${KLAR.titel(f)}. ${KLAR.satz(f)} ${o ?""")
# b3: Marken und Uhr der Zeitleiste in Worten
ers('teile/b3-zeit.js',"""l = f.map((s, i) => [s.z.replace('Schritt ', 'S'), i]);""","""l = f.map((s, i) => [s.art === 'plan' ? 'Schritt ' + (i - F().j) : s.z, i]);""")
ers('teile/b3-zeit.js',"""!s ? 'Stand' : s.art === 'echt' ? 'Passiert' : s.art === 'jetzt' ? 'Stand' : 'Noch nicht';""","""!s ? 'Stand' : s.art === 'echt' ? s.d.replace(/ um .*$/, '').replace(/^(..) (\\d\\d\\.\\d\\d\\.).*$/, '$1 $2') : s.art === 'jetzt' ? 'Jetzt' : 'Kommt noch';""")
ers('teile/b3-zeit.js',"""s.art === 'jetzt' ? UM : s.z.replace('Schritt ', 'S'))""","""s.art === 'jetzt' ? UM : s.art === 'plan' ? 'Schritt ' + (stufe() - F().j) : s.z)""")
# b4: die Zeile auf der Karte
ers('teile/b4-meldung.js',"""t = (s.art === 'echt' ? s.z + ' · ' : s.art === 'jetzt' ? 'Jetzt · ' : 'Noch nicht passiert · ') + s.l;""","""t = s.art === 'jetzt' ? KLAR.titel(F()) : s.art === 'echt' ? s.z + ' · ' + KLAR.logT(s) : 'Kommt noch · ' + KLAR.fkt(s.l);""")
print('gut')
