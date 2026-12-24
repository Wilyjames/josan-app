import sys
D='/tmp/claude-0/s/431028195639/scratchpad/sinn/bau-jetzt/'
t=open(D+'klar.js',encoding='utf-8').read()
a=t.index("  function karte(f) {"); b=t.index("\n",a)
t=t[:a]+"""  function karte(f) { const w = wann(f), s = w.l[0]; if (s && gruppe(f) < 2) { const fn = s.d >= 0 ? fnVon(s.d) : '', z = uhr(s.von) + '–' + uhr(s.bis) + ' Uhr'; return [s.bn + (fn ? ' · ' + fn : ''), /^(zusage|antrag)$/.test(SORTE(f.id)) ? 'Zuerst ' + tagName(s.tag) + ', ' + z : w.text + (s.std ? ' · ' + hs(s.std) : '') + (w.n > 1 ? ` · dazu ${w.n - 1} weitere` : ''), s.d]; } const q = frist(f); return [f.wer + ' ist dran', q.t[0].toUpperCase() + q.t.slice(1), -1]; }"""+t[b:]
open(D+'klar.js','w',encoding='utf-8').write(t); print('gut')
