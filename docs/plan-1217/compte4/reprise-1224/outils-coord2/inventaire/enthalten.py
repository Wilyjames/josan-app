# pour chaque branche c4/c2/coord2 encore « manquante » : lignes de code qu'aucune tête ouverte ni la production ne portent
import subprocess,re,json,sys,time,collections
R='/home/user/josan-app'; H='2cb1d990d49'; S='/tmp/claude-0/s/431028195639/scratchpad/'
PF=['src','supabase/migrations','supabase/functions','workers','public/sw.js','index.html','vite.config.js']
def istTest(f): return bool(re.search(r'__tests__|\.test\.|(^|/)test/',f) or re.search(r'\.(json|md|txt|snap|tsv)$',f) or re.search(r'\.gen\.js$',f) or re.search(r'kern-[0-9a-f]+\.js',f))
norm=lambda l: re.sub(r'\s+',' ',l).strip()
def zaehlt(l): return len(l)>=12 and not re.match(r'^(//|\*|/\*|--|#|<!--)',l) and not re.match(r'^[\s{}()\[\];,]*$',l) and not re.match(r'^import .* from ',l)
t0=time.time()
p=subprocess.run(f"cd {R} && git archive {H} src supabase/migrations supabase/functions public/sw.js index.html vite.config.js | tar -xO --wildcards '*.js' '*.jsx' '*.mjs' '*.css' '*.sql' '*.html' '*.ts' 2>/dev/null",shell=True,capture_output=True)
prod={hash(norm(l)) for l in p.stdout.decode('utf8','replace').split('\n') if len(l)>11}
print('prod',len(prod),round(time.time()-t0),'s',flush=True)
def neu(ref,drei=True):
    d=subprocess.run(['git','-C',R,'diff','-U0','--no-renames','--no-ext-diff',f'{H}...{ref}' if drei else f'{H}..{ref}','--',*PF],capture_output=True).stdout.decode('utf8','replace')
    f='';o=[];te=False
    for l in d.split('\n'):
        if l.startswith('+++ '): f=l[6:]; te=istTest(f); continue
        if te or not l.startswith('+'): continue
        x=norm(l[1:])
        if zaehlt(x): o.append((f,x))
    return o
OFFEN='origin/coord2/probe-reihe-0953 155e0d809b7 2caac606744 e312c99f89b 7b48407b725 6bb58787d4c 40f84e9d7cc 011c41a5d6b c8f1a8fa0f4 99c936af9c2 5d2131c95bf 458643840dc 1589e9bfa6f 08abcb18b83 92ea98bc854 af8899afe1f 7c1ea8d38cb e71aaeb83e5 81a9fba88fc b4806b14fc5 eca8218e693 6a2d617c2dd b9e6c305d6d 0cb30ea50d6 1df6f530741 d14d4b60956 a8b3d83c40d 7065af8b6c0 01c22fbd776 2b6d7cfb330 e2c81c747d7 05436c62443 be91c3880f6 740abb6dc00 c597a0bc2b8 44058a2ead1 488ada20abf c457ba53f02 fca45b4af5b f027b20fbf7 6626b03a415 083a8cbc9ce 2280ed5fffa 09ff4f9e3d7'.split()
U=set()
for h in OFFEN:
    n=neu(h); U|={hash(x) for f,x in n}
print('têtes ouvertes',len(OFFEN),len(U),round(time.time()-t0),'s',flush=True)
L=json.load(open(S+'prod/inventar/lots-alle.json')); out={}
B=[o for o in L if o['st'] in('FEHLT','NÄCHSTE','DANACH') and o['b'].startswith(('c4/','c2/','coord2/'))]
kopf={x for x in OFFEN}
for o in B:
    n=neu(o['s']); r=[(f,x) for f,x in n if hash(x) not in prod and hash(x) not in U]
    out[o['b']]=(o['s'],o['st'],len(n),len(r),collections.Counter(f.split('/')[-1] for f,x in r).most_common(4),[x[:110] for f,x in r[:3]])
json.dump(out,open(S+'passation/passe/enthalten.json','w'),ensure_ascii=False)
print('branches',len(B),round(time.time()-t0),'s')
for b,v in sorted(out.items(),key=lambda x:-x[1][3]):
    if v[3]>0 and v[0] not in kopf: print(b,v[0],v[1],'neuf',v[2],'nulle part',v[3],v[4])
