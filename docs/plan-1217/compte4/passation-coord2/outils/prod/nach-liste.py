# Zieht die Liste NACH in vertretung-pglite.test.js nach: fehlende Migrationen an ihren Platz, überzählige heraus. Aufruf im Worktree.
import re,os
D='src/modules/tagesbericht/__tests__/vertretung-pglite.test.js'; D1='20261125200000_tagesbericht_vertretung.sql'
t=open(D,encoding='utf-8').read(); a=t.index('const NACH = ['); b=t.index('const liste = migrationsListe()'); k=t[a:b]
soll=sorted(f for f in os.listdir('supabase/migrations') if re.match(r'\d{14}_.+\.sql$',f)); soll=soll[soll.index(D1)+1:]
da=re.findall(r'"(\d{14}_[^"]+\.sql)"',k)
for f in [x for x in da if x not in soll]:
    k,n=re.subn(r'"'+re.escape(f)+r'",? ?','',k); print('heraus',f,n)
da=[x for x in da if x in soll]
for f in [x for x in soll if x not in da]:
    vor=[x for x in da if x<f][-1]; k=k.replace(f'"{vor}"',f'"{vor}", "{f}"',1); da=sorted(da+[f]); print('dazu  ',f)
ende=re.findall(r'"(\d{14}_[^"]+\.sql)"',k); print('gleich:',ende==soll,len(ende))
open(D,'w',encoding='utf-8').write(t[:a]+k+t[b:])
