import re,subprocess,sys,tempfile,os
f=sys.argv[1]
R={1:sys.argv[2],2:'HEAD',3:sys.argv[3]}
def show(n): return subprocess.run(['git','show',f'{R[n]}:{f}'],capture_output=True,text=True).stdout
def tok(t): return "\n".join(x.replace("\n","␤") for x in re.findall(r'\w+|\n|[^\w\n]',t))+"\n"
d=tempfile.mkdtemp(); 
for n,l in((1,'b'),(2,'o'),(3,'t')): open(d+'/'+l,'w').write(tok(show(n)))
r=subprocess.run(['git','merge-file','-p','--diff3','-L','O','-L','B','-L','T',d+'/o',d+'/b',d+'/t'],capture_output=True,text=True).stdout
out='';mode=None;buf={}
nc=0
for l in r.split("\n")[:-1]:
    if l=='<<<<<<< O': mode='O';buf={'O':'','B':'','T':''};nc+=1;continue
    if l=='||||||| B': mode='B';continue
    if l=='=======' and mode: mode='T';continue
    if l=='>>>>>>> T':
        mode=None; print(f"--- {f} #{nc}\n O[{buf['O'][:700]}]\n B[{buf['B'][:400]}]\n T[{buf['T'][:700]}]"); out+=f"⟪{nc}O⟫{buf['O']}⟪{nc}T⟫{buf['T']}⟪{nc}E⟫"; continue
    c=l.replace("␤","\n")
    if mode: buf[mode]+=c
    else: out+=c
if '-w' in sys.argv: open(f,'w').write(out)
