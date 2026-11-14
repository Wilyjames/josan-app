import re,os,json,sys
d='supabase/migrations'; out={k:{} for k in ['c15','schreib_zeile','lies_zeile','kv_spiegel','read_from']}
for f in sorted(x for x in os.listdir(d) if x.endswith('.sql')):
    s=re.sub(r'--[^\n]*','',open(os.path.join(d,f)).read())
    def add(q,k): out[q].setdefault(k,f)
    for m in re.finditer(r"c15_tuer_zu\(\s*'{1,2}([a-z0-9_]+)'",s): add('c15',m[1])
    for m in re.finditer(r"app_state_c15_schalter\s*\(\s*tuer[^)]*\)\s*values([\s\S]*?);",s):
        for v in re.finditer(r"\(\s*'([a-z0-9_]+)'\s*,\s*(true|false)",m[1]): add('c15',v[1])
    for q,fn in [('schreib_zeile','schreib_zeile_an'),('lies_zeile','lies_zeile_an'),('kv_spiegel','kv_spiegel_an')]:
        for m in re.finditer(fn+r"\(\s*'{1,2}([a-z0-9_]+)'",s): add(q,m[1])
    for m in re.finditer(r"key\s*=\s*'read_from'[^;]{0,200}?\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'",s): add('read_from',m[1])
    for m in re.finditer(r"\bvalue\s*(?:->>|\?)\s*'([a-z0-9_.:]+)'[^;]{0,200}?key\s*=\s*'read_from'",s): add('read_from',m[1])
inv={f"{q}|{k}":f for q,v in out.items() for k,f in v.items()}
c=json.load(open('docs/schalter/ETAT-CIBLE.json'))
fi={f"{e['quelle']}|{e['cle']}" for e in c['eintraege'] if e['quelle'] not in ('ma_schalter','matrix_schalter')}
print('MANQUE', json.dumps({k:inv[k] for k in sorted(set(inv)-fi)},indent=0))
print('EN TROP', sorted(fi-set(inv)))
