#!/usr/bin/env python3
# unsere.py <datei…> : im angehaltenen Merge, Stück für Stück wie feinmerge.py ; an strittigen Stellen gilt unsere Fassung, alles andere vom Bus kommt mit
import re, subprocess, sys, tempfile, os
NL = '\u2028'
def zerlegen(t): return ''.join(s.replace('\n', NL) + '\n' for s in re.findall(r'[^;,>)}\s]*[;,>)}\s]|[^;,>)}\s]+$', t))
def fuegen(t): return t.replace('\n', '').replace(NL, '\n')
def git(*a): return subprocess.run(['git', *a], capture_output=True, text=True).stdout
for f in sys.argv[1:]:
    basis, wir, die = (git('show', ':%d:%s' % (n, f)) for n in (1, 2, 3)); d = tempfile.mkdtemp(); p = []
    if not basis: open(f, 'w', encoding='utf-8').write(wir); print(f, ': ganz unsere'); continue
    for n, t in (('wir', wir), ('basis', basis), ('bus', die)):
        q = os.path.join(d, n); open(q, 'w', encoding='utf-8').write(zerlegen(t)); p.append(q)
    r = subprocess.run(['git', 'merge-file', '-p', '--ours', *p], capture_output=True, text=True); neu = fuegen(r.stdout); open(f, 'w', encoding='utf-8').write(neu); print(f, ': unsere an den strittigen Stellen,', len(neu), 'Zeichen')
