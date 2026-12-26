import re,sys
def res(f,fn):
    s=open(f,encoding='utf8').read(); n=[0]
    def r(m): n[0]+=1; return fn(m[1],m[2])
    s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',r,s,flags=re.S); assert n[0]==1,(f,n[0]); open(f,'w',encoding='utf8').write(s)
w=sys.argv[1]
if w=='a1':
    def pl(a,b):
        x='export const LAGE_JSX_S5 = Object.freeze(['; h,t=a.split(x); b=b.split(x+'\n')[1]; k='  ...GELESEN_3, ...LAGE_JSX_WAHR,\n'; assert b.endswith(k); return h+x+'\n'+b[:-len(k)]+'  '+t.strip()+'\n'
    res('src/__tests__/smart-lage-1223/_platz.js',pl)
    res('src/legacy/App.jsx',lambda a,b:b.replace('falte={["genehmigt","abgelehnt","storniert"].includes(st)}','falte={false}'))
if w=='j3':
    res('src/modules/zwillingRegler/reglerPremium/modell.js',lambda a,b:a.split('\n')[0].replace('h.art;','h.art, was = verlaufWas(h);')+'\n'+a.split('\n')[1]+'\n  if (was) return was;\n')
if w=='ma1': res('src/modules/ma-design/ma-shell.css',lambda a,b:a+b)
