import re,sys
def l(p):
    t=open(p,encoding='utf-8').read().replace('\\"','').replace('"','')
    return {int(m[0]):dict(x.split(': ',1) for x in ('n: '+m[0]+m[1]).split(', ')) for m in re.findall(r'\{n: (\d+)(, [^}]*)\}',t)}
a,b=l(sys.argv[1]),l(sys.argv[2])
for n in sorted(a):
    x,y=a[n],b.get(n,{})
    print(n,x['w'],'| Wochen gleich',x['wochen']==y.get('wochen'),'| kv gleich',x['kv']==y.get('kv'),'| state gleich',x['state']==y.get('state'),'| ich gleich',x['ich']==y.get('ich'),'|',x['ms'],'→',y.get('ms'),'ms |',x['ms2'],'→',y.get('ms2'),'ms')
