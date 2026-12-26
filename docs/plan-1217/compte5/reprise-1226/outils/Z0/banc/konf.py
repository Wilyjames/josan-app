import sys,re,difflib
for f in sys.argv[1:]:
    t=open(f).read()
    for i,m in enumerate(re.finditer(r'<<<<<<<[^\n]*\n(.*?)=======\n(.*?)>>>>>>>[^\n]*\n',t,re.S)):
        a,b=m.group(1).split('\n'),m.group(2).split('\n')
        print('#####',f,i,len(a)-1,len(b)-1)
        if len(a)==len(b):
            for x,y in zip(a,b):
                if x==y: continue
                for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,re.split(r'(\W)',x),re.split(r'(\W)',y),autojunk=False).get_opcodes():
                    if tag!='equal':
                        X=re.split(r'(\W)',x);Y=re.split(r'(\W)',y)
                        print(tag,'…'+''.join(X[max(0,i1-8):i1]),'\n   A:',''.join(X[i1:i2]),'\n   B:',''.join(Y[j1:j2]))
        else: print('A:',m.group(1)[:3000]);print('B:',m.group(2)[:3000])
