# Nimmt Lohn, PIN, Kontakt, Geburt, Notfall, Gründe und Nachrichtentexte aus den lokalen Kopien. In place; druckt nur Zahlen.
import json,re,glob,os,hashlib
R='/tmp/claude-0/s/431028195639/scratchpad/final/echt/roh/'
WEG=re.compile(r'^(pin|tel|telefon|handy|mobil|geburtstag|geburtsdatum|notfall.*|steuerklasse|satz|stundensatz|stundenlohn|lohn(satz|nr)?|gehalt|iban|bic|kontonummer|personalnr|sozial.*|krankenkasse|startadresse|start_adresse|privatadresse|elbaid|passwort|token|geraet.*token|endpoint|p256dh|auth)$',re.I)
n=[0]
def mail(v):
    return 'b'+hashlib.sha1(str(v).strip().lower().encode()).hexdigest()[:10]+'@bank.test' if isinstance(v,str) and '@' in v else v
def rein(o,art=''):
    if isinstance(o,dict):
        for k in list(o):
            v=o[k]
            if WEG.match(k) and v not in (None,'',[],{}): o[k]=None if not isinstance(v,str) else ''; n[0]+=1
            elif k.lower() in ('email','mail') and isinstance(v,str) and '@' in v: o[k]=mail(v); n[0]+=1
            elif art=='mitarbeiter' and k=='start' and v: o[k]=''; n[0]+=1
            else: o[k]=rein(v,art)
        return o
    if isinstance(o,list): return [rein(x,art) for x in o]
    if isinstance(o,str) and '@' in o and re.fullmatch(r'\s*[\w.+-]+@[\w-]+\.[\w.]+\s*',o): n[0]+=1; return mail(o)
    return o
for f in sorted(glob.glob(R+'*.json')):
    b=os.path.basename(f)[:-5]
    if b.startswith('_') or os.path.exists(R+b+'.rein'): continue
    d=json.load(open(f)); v0=n[0]
    for r in d:
        if b=='kv_zeilen':
            if r['domaene']=='msgs' and isinstance(r['daten'],dict): r['daten']['text']='·'
            if r['domaene'] in ('antraege','sonstige_antraege') and isinstance(r['daten'],dict):
                for k in ('grund','detail','kollegeGrund','bearbeitungNotiz','notiz'):
                    if r['daten'].get(k): r['daten'][k]=''
            r['daten']=rein(r['daten'],'mitarbeiter' if r['domaene']=='stammdaten' else '')
        elif b=='app_state':
            try: w=json.loads(r['value'])
            except Exception: continue
            r['value']=json.dumps(rein(w,'mitarbeiter' if r['key']=='app:stammdaten' else ''),ensure_ascii=False)
        else:
            if b in ('antraege_kv_eintraege','sonstige_antraege') and isinstance(r.get('daten'),dict):
                for k in ('grund','detail','kollegeGrund','bearbeitungNotiz','notiz'):
                    if r['daten'].get(k): r['daten'][k]=''
            for k in list(r): r[k]=rein({k:r[k]})[k]
    json.dump(d,open(f,'w'),ensure_ascii=False); open(R+b+'.rein','w').close()
print('gereinigt',n[0],'Dateien',len(glob.glob(R+'*.rein')))
