import json,glob,subprocess,re,os
R=set();L={}
for f in glob.glob('docs/ablaeufe-1216/dissection/lohn/lot-0*.registre.json'):
    for p,v in json.load(open(f))['fichiers'].items(): R.add(p);L[p]=(v['lignes'],os.path.basename(f)[:6])
ls=[x for x in subprocess.check_output(['git','ls-files','src','supabase'],text=True).split('\n') if x and '__tests__' not in x and re.search(r'\.(js|jsx|ts|sql|mjs)$',x)]
src=[x for x in ls if x.startswith('src/')]
dirs=('src/modules/lohn/','src/modules/abschluss/','src/modules/abwesenheit/','src/modules/zeitbefund/')
P=set(x for x in src if x.startswith(dirs))
P|=set(x for x in R if os.path.exists(x))
nm=re.compile(r'(lohn|datev|vorschuss|abzug|azk|vma|zuschl|feiert|urlaub|krank|mindestlohn|nachweisPdf|stundenkonto|kondition|payroll|austritt|arbeitstage|pauseRegel|vertrag)',re.I)
cand=[x for x in src if x not in P and nm.search(os.path.basename(x))]
# importers of money core
P2=set(cand)
print('registre',len(R),'absent',[x for x in R if not os.path.exists(x)][:9]);
print('perim',len(P),'cand',len(cand)); print('\n'.join(cand))
json.dump({'R':L,'P':sorted(P),'C':cand},open('../audit.json','w'))
un=[x for x in sorted(P) if x not in R]
print('NON LUS',len(un));print('\n'.join(f"{sum(1 for _ in open(x,errors='ignore'))} {x}" for x in un))
