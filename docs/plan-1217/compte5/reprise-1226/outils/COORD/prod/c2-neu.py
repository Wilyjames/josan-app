# c2-neu.py <datei mit dem neuen Absatz> : setzt den Absatz als neuesten Punkt oben in prets/COORD2.md (vor die erste Überschrift « ## HH:MM »)
import re, sys
p = '/tmp/claude-0/s/982755148180/scratchpad/bus/docs/plan-1217/planspiel-direkt-1223/prets/COORD2.md'
t = open(p, encoding='utf-8').read(); neu = open(sys.argv[1], encoding='utf-8').read().rstrip() + '\n\n'
m = re.search(r'^## \d\d:\d\d', t, re.M); assert m
open(p, 'w', encoding='utf-8').write(t[:m.start()] + neu + t[m.start():]); print('eingesetzt', neu.split('\n')[0])
