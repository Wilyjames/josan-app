import json,sys,re
p='docs/schalter/ETAT-CIBLE.json'
t=open(p).read()
blk='''  {
   "quelle": "read_from",
   "cle": "verlauf",
   "prod": "kv",
   "staging": "kv",
   "fiche": "docs/schalter/d2.md",
   "migration": "20261031161200_u1_eventlog_schreib_zeile.sql"
  },
'''
anchor='''  {
   "quelle": "read_from",
   "cle": "verlauf:lohnsatz_maske",'''
assert t.count(blk)==0 and t.count(anchor)==1
t=t.replace(anchor, blk+anchor)
open(p,'w').write(t)
d=json.loads(t)
L=d if isinstance(d,list) else next(v for v in d.values() if isinstance(v,list))
keys=[(e['quelle'],e['cle']) for e in L]
print(len(keys),len(set(keys)),keys.count(('read_from','verlauf')))
