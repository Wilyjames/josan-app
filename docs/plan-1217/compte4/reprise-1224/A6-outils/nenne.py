import sys
p='src/__tests__/c2-parcours-1222/_commitsApp1223.js';t=open(p,encoding='utf8').read()
for z in sys.argv[1:]:
    art,sha,txt=z.split('|');a=('export const COMMITS_APP_1223' if art=='c' else 'export const FUSIONEN_APP_1223')+' = Object.freeze([\n'
    assert t.count(a)==1; t=t.replace(a,a+f'  "{sha}",   // A6, lu le 24.12 : {txt}\n',1)
open(p,'w',encoding='utf8').write(t)
