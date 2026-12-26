import re
def res(f,fn):
    t=open(f).read(); n=[0]
    def r(m):
        n[0]+=1; return fn(n[0]-1,m.group(1),m.group(2))
    t=re.sub(r'<<<<<<<[^\n]*\n(.*?)=======\n(.*?)>>>>>>>[^\n]*\n',r,t,flags=re.S); open(f,'w').write(t); print(f,n)
def must(s,a,b,c=1):
    assert a in s,a[:80]; return s.replace(a,b,c)
def plan(i,A,B):
    if i==0:
        a=A[A.index('[/ (?:fangen|fanga'):A.index('[/ (?:die |der |de )?(?:früh|spät')]
        return must(B,'const GANZ = [...MUNDART, ','const GANZ = [...MUNDART, '+a)
    z=A.split('\n'); extra=re.search(r'\.replace\(/passiert.*?"\$1\?"\)',z[1]).group(0)
    B=must(B,'.replace(/:(?=\\s)/gu, ",")','.replace(/:(?=\\s)/gu, ",")'+extra)
    return B+z[2]+'\n'
res('src/lib/assistent/planFrage1225.js',plan)
def unt(i,A,B):
    if i==0:
        B=must(B,'gespraech1225.js";','gespraech1225.js"; import { ohneGefahr, maOhneGefahr } from "./voll1224/gefahr1225.js";')
        return must(B,'import { maSinn,','import { nieHeute } from "./voll1224/nieHeute1226.js"; import { tagDerWoche, kommenderTag, zeitraumKlar } from "./voll1224/tagDerWoche1226.js"; import { maSinn,')
    return must(B,'if (pf && !NICHT_PLAN_S2.test(kl) && !NICHT_PLAN.test(txt(roh)) && ','if (pf && ((!NICHT_PLAN_S2.test(kl) && !NICHT_PLAN.test(txt(roh)) && !NICHT_PLAN.test(kl)) || /^wie\\s?viele?\\s+leute\\s+brauchen\\s+wir(?!\\p{L})/iu.test(txt(roh))) && ')
res('src/modules/assistent/unterwegs.js',unt)
def kw(i,A,B):
    if i==0: return 'import { probeStatt } from "./nurProbe1226.js"; '+A
    return A+B.split('\n',1)[1]
res('src/modules/assistent/voll1224/kartenWache.js',kw)
res('src/modules/assistent/voll1224/mundLn1225.js',lambda i,A,B: must(B,'/sperr|keine','/(?:^|[^b])sperr|keine'))
res('src/modules/assistent/voll1224/zweiAuftraege1225.js',lambda i,A,B:'import { GANZ_GELD } from "./mundFehlt1225.js"; '+A)
