#!/usr/bin/env python3
# feinmerge.py <datei…> : im Ordner eines angehaltenen Merges. Die Dateien haben sehr lange Zeilen; hier wird Stück für Stück (nach ; , > } ) und Leerzeichen) statt Zeile für Zeile verglichen.
# Geht alles auf, wird die Datei geschrieben. Sonst werden nur die strittigen Stücke gezeigt (gekürzt), und nichts wird geschrieben.
import re, subprocess, sys, tempfile, os
NL = '\u2028'
def zerlegen(t): return ''.join(s.replace('\n', NL) + '\n' for s in re.findall(r'[^;,>)}\s]*[;,>)}\s]|[^;,>)}\s]+$', t))
def fuegen(t): return t.replace('\n', '').replace(NL, '\n')
def git(*a): return subprocess.run(['git', *a], capture_output=True, text=True).stdout
LOESE = {}
if len(sys.argv) > 2 and sys.argv[1] == '--loese':
    import json; LOESE = json.load(open(sys.argv[2], encoding='utf-8')); sys.argv = sys.argv[:1] + list(LOESE)   # { datei: [Text je strittiger Stelle, der Reihe nach] }
for f in sys.argv[1:]:
    basis, wir, die = (git('show', ':%d:%s' % (n, f)) for n in (1, 2, 3)); d = tempfile.mkdtemp(); p = []
    for n, t in (('wir', wir), ('basis', basis), ('bus', die)):
        q = os.path.join(d, n); open(q, 'w', encoding='utf-8').write(zerlegen(t)); p.append(q)
        assert fuegen(zerlegen(t)) == t, 'Zerlegen ist nicht umkehrbar: ' + f
    r = subprocess.run(['git', 'merge-file', '-p', '--diff3', '-L', 'WIR', '-L', 'BASIS', '-L', 'BUS', *p], capture_output=True, text=True)
    if r.returncode == 0: open(f, 'w', encoding='utf-8').write(fuegen(r.stdout)); print(f, ': geht auf'); continue
    if f in LOESE:
        n, fertig, block = 0, [], None
        for z in r.stdout.split('\n'):
            if z.startswith('<<<<<<< '): block = 1
            elif z.startswith('>>>>>>> ') and block: fertig.append(LOESE[f][n].replace('\n', NL)); n += 1; block = None
            elif not block: fertig.append(z)
        assert n == len(LOESE[f]), 'Zahl der Lösungen passt nicht: ' + f
        open(f, 'w', encoding='utf-8').write(''.join(fertig).replace(NL, '\n')); print(f, ': gelöst,', n, 'Stellen'); continue
    aus, block, art = [], None, None; print('==', f, ':', r.returncode, 'strittige Stellen')
    for z in r.stdout.split('\n'):
        if z.startswith('<<<<<<< '): block = {'WIR': '', 'BASIS': '', 'BUS': ''}; art = 'WIR'
        elif z.startswith('||||||| '): art = 'BASIS'
        elif z == '=======' and block is not None: art = 'BUS'
        elif z.startswith('>>>>>>> '):
            for k in ('BASIS', 'WIR', 'BUS'): print('  %-5s %s' % (k, block[k].replace(NL, '⏎')[:700]))
            print('  --'); block = None
        elif block is not None: block[art] += z
