import re,os,json,glob,subprocess
exec(open(os.path.join(os.path.dirname(__file__),'inv.py')).read().split("c=json.load")[0])
p='docs/schalter/ETAT-CIBLE.json'; raw=open(p).read(); c=json.loads(raw)
fi={f"{e['quelle']}|{e['cle']}" for e in c['eintraege']}
add=[]
for k in sorted(set(inv)-fi):
    q,cle=k.split('|',1)
    fiche=None
    for md in sorted(glob.glob('docs/schalter/*.md')):
        if md.endswith('ETAT-CIBLE.md'): continue
        if cle in open(md).read(): fiche=md; break
    src=re.sub(r'--[^\n]*','',open(os.path.join(d,inv[k])).read())
    m=re.search(r"'"+re.escape(cle)+r"'\s*\)?\s*(?:=|is not distinct from)\s*'([a-z0-9_]+)'",src)
    if not m: m=re.search(r"'"+re.escape(cle)+r"'[\s\S]{0,200}?''\s*\)\s*(?:=|<>)\s*'([a-z0-9_]+)'",src)
    e={"quelle":q,"cle":cle,"prod":None,"staging":None}
    if m: e["valeur_ein"]=m[1]
    e.update({"fiche":fiche,"migration":inv[k]})
    c['eintraege'].append(e); add.append((k,e.get("valeur_ein"),fiche))
ind=1 if raw.startswith('{\n "') else 2
json.dump(c,open(p,'w'),ensure_ascii=False,indent=ind); open(p,'a').write('\n')
print(add)
