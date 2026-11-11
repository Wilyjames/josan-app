import sys,json,glob,os
sys.argv=['x','1']; exec(open('last.py').read().split('# usage')[0])
mk=sys.argv[1] if False else None
import subprocess
marker=os.path.getmtime(MARK)
for f in sorted(glob.glob(D+'*list_events*'),key=os.path.getmtime):
    if os.path.getmtime(f)<marker: continue
    tx=last(f)
    if not tx: print('##',f[-18:],'NO TEXT'); continue
    ts,x=tx[-1]
    print('##',f[-18:],'@',ts,'len',len(x))
    print(x if len(x)<=A+B else x[:A]+'\n[...]\n'+x[-B:]); print('=====')
