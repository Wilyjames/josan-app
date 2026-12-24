import subprocess,re,os,sys,collections
A,B,OUT=sys.argv[1:4]
def g(*a): return subprocess.run(['git',*a],capture_output=True,text=True).stdout.split('\n')
ch=[f for f in g('diff','--name-only','--diff-filter=ACMRD',A,B) if f]
tests=[f for f in ch if re.search(r'\.test\.(js|jsx|mjs)$',f) and os.path.exists(f)]
quell=[f for f in ch if not re.search(r'\.test\.',f) and not f.startswith('docs/')]
alle=[f for f in g('ls-files') if re.search(r'\.test\.(js|jsx|mjs)$',f)]
txt={}
for f in alle:
    try: txt[f]=open(f,encoding='utf-8',errors='ignore').read()
    except: pass
nah=set(tests); zahl={}
WEG={'src/styles','legacy/App'}
for f in quell:
    b=re.sub(r'\.(js|jsx|mjs|css|json|sql|html)$','',f); t=b.split('/'); p='/'.join(t[-2:])
    if p in WEG or len(t)<2: continue
    r=[k for k,s in txt.items() if p in s]
    # gleicher Ordner : __tests__ neben der Datei mit dem nackten Namen
    d=os.path.dirname(f); r+= [k for k,s in txt.items() if k.startswith(d+'/') and re.search(r"[\"'/]"+re.escape(t[-1])+r"(\.[a-z]+)?[\"']",s)]
    zahl[p]=len(set(r))
    if len(set(r))<=int(os.environ.get('MAX','120')): nah|=set(r)
print(len(ch),'geändert',len(tests),'Proben',len(quell),'Quellen -> Auswahl',len(nah))
print('ausgelassen (zu allgemein):',[(k,v) for k,v in sorted(zahl.items(),key=lambda x:-x[1]) if v>int(os.environ.get('MAX','120'))])
open(OUT,'w').write('\n'.join(sorted(nah))+'\n')
