import json,collections,sys
d=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/claude-0/s/431028195639/scratchpad/final/echt/app/bau.json'))
for k,v in d.items():
    m=v.get('m')
    if not m: print('##',k,v.get('art'),v.get('ms'),v.get('fehler'),'KEIN MODELL',(v.get('alt') or {}).get('n')); continue
    st=[(s.get('name'),sum(1 for o in m['objekte'] if o.get('stufe')==s['id'])) for s in m['achse']['stufen']]
    c=collections.Counter(o['zustand'] for o in m['objekte']); a=collections.Counter(o['art'] for o in m['objekte'])
    print('##',k,v['ms'],'ms',m.get('kw'),'|',m.get('frage'),'|',len(m['objekte']),dict(c),dict(a),'|',st,'| ng',[ (x if isinstance(x,str) else x.get('name')) for x in (m.get('nichtGelesen') or [])][:8])
