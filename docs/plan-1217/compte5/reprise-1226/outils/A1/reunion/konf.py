import subprocess,re,difflib,sys
fs=subprocess.check_output(['git','diff','--name-only','--diff-filter=U'],text=True).split()
fs=[f for f in fs if f.endswith(('.js','.jsx'))]
def g(n,f): return subprocess.run(['git','show',f':{n}:{f}'],capture_output=True,text=True).stdout
tok=lambda s: re.findall(r'\w+|\s+|[^\w\s]',s)
for f in fs:
  b,o,t=[g(i,f) for i in(1,2,3)]
  print('#####',f)
  bl=b.split('\n')
  for name,x in(('OURS',o),('THEIRS',t)):
    xl=x.split('\n')
    sm=difflib.SequenceMatcher(None,bl,xl,autojunk=False)
    for op,i1,i2,j1,j2 in sm.get_opcodes():
      if op=='equal': continue
      A=tok('\n'.join(bl[i1:i2])); B=tok('\n'.join(xl[j1:j2]))
      s2=difflib.SequenceMatcher(None,A,B,autojunk=False)
      for o2,a1,a2,c1,c2 in s2.get_opcodes():
        if o2=='equal': continue
        print(f'{name} L{i1+1}: …{"".join(A[max(0,a1-8):a1])[-60:]!r} -[{"".join(A[a1:a2])[:300]}] +[{"".join(B[c1:c2])[:500]}]')
