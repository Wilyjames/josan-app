# Seiten-Änderungen (gegen f0c9df0d3b2) in die gebaute Seite von dist-team3 einsetzen, aus einer unberührten Kopie
import glob,subprocess,difflib,shutil,os
S='/tmp/claude-0/s/419036702540/scratchpad/'; d=S+'seite-w'; base='docs/plan-1217/planspiel-direkt-1223/seite/'
shutil.rmtree(S+'dist-team3/planspiel-fassung',ignore_errors=True); subprocess.run('git -C /home/user/josan-app archive origin/c4/stadt-kontrolle-pm-1224 public/planspiel-fassung | tar x -C '+S+'pfx',shell=True,check=True); shutil.move(S+'pfx/public/planspiel-fassung',S+'dist-team3/planspiel-fassung')
p=glob.glob(S+'dist-team3/planspiel-fassung/direkt-*.js')[0]; t=open(p,encoding='utf-8').read()
fs=subprocess.run(['git','-C',d,'diff','--name-only','f0c9df0d3b2','--',base],capture_output=True,text=True).stdout.split()
for f in fs:
    if f.endswith('.css'):
        neu=''.join(x[1:]+'\n' for x in subprocess.run(['git','-C',d,'diff','f0c9df0d3b2','--',f],capture_output=True,text=True).stdout.split('\n') if x.startswith('+') and not x.startswith('+++'))
        for c in glob.glob(S+'dist-team3/planspiel-fassung/ps-*.css'): open(c,'a',encoding='utf-8').write('\n'+neu)
        continue
    alt=subprocess.run(['git','-C',d,'show','f0c9df0d3b2:'+f],capture_output=True,text=True).stdout.split('\n'); neu=open(d+'/'+f,encoding='utf-8').read().split('\n')
    for op,a,b,c,e in difflib.SequenceMatcher(None,alt,neu,autojunk=False).get_opcodes():
        if op=='equal': continue
        k=1 if a==b else 0; A='\n'.join(alt[a:b+k]); B='\n'.join(neu[c:e]+alt[b:b+k]); n=t.count(A); print(f.split('/')[-1],op,n); assert n==1; t=t.replace(A,B)
open(p,'w',encoding='utf-8').write(t)
