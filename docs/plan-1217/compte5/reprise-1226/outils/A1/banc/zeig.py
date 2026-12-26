import json,re,sys
S='/tmp/claude-0/s/265598599156/scratchpad/'; n,b=sys.argv[1],sys.argv[2]
rows={l.split('\t')[0]:l.rstrip('\n').split('\t') for l in open(S+f'leitung/{n}.tsv')}
for h in('h0','h1'):
  for l in open(S+f'm1/{n}-{h}-{b}.out'):
    x=json.loads(l); T=x.get('teile') or [x.get('t') or x.get('fehler') or '']; T=[t for t in T if not t.startswith('Das Wichtigste')]
    T=[re.sub(r'(Quelle: .*?Uhr|War das hilfreich\?.*|Warum\? Zur Quelle|Wenn niemand etwas tut .*?Fakten)','',t.split(' ☆ ',1)[-1]) for t in T]
    print(f"{x['id']} {x['drole'][:6]} « {rows[x['id']][2]} »\n   SOLL {rows[x['id']][3]}\n   IST K{int(bool(x.get('karte')))} "+"\n    ‖ ".join(t[:400] for t in T))
