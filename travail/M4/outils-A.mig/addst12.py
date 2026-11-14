import json
p='supabase/baseline/manifest-abweichungen.json'
m=json.load(open(p)); a=m['ausstehend'] if 'ausstehend' in m else m
a['20261113433299']=["funktion:lohnkosten_je_baustelle(p_monat text, p_demo boolean)","koerper:lohnkosten_je_baustelle(p_monat text, p_demo boolean)"]
json.dump(m,open(p,'w'),ensure_ascii=False,indent=2); open(p,'a').write('\n')
