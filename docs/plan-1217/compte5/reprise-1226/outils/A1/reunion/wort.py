import subprocess,re,os
S='/tmp/claude-0/s/265598599156/scratchpad/wm/'; os.makedirs(S,exist_ok=True)
fs=['src/modules/assistent/components/AssistentFrage.jsx','src/modules/assistent/unterwegs.js','src/modules/assistent/voll1224/antwortTraegt1225.js','src/modules/assistent/voll1224/zweiAuftraege1225.js']
enc=lambda s:'\n'.join(t.replace('\n','\x01') for t in re.findall(r'\w+|[^\S\n]+|\n|[^\w\s]',s))+'\n'
for f in fs:
  for n,k in((1,'b'),(2,'o'),(3,'t')):
    open(S+k,'w').write(enc(subprocess.run(['git','show',f':{n}:{f}'],capture_output=True,text=True).stdout))
  r=subprocess.run(['git','merge-file','-p','--diff3',S+'o',S+'b',S+'t'],capture_output=True,text=True)
  out=r.stdout
  print(f,'konflikte',r.returncode)
  if r.returncode:
    for m in re.finditer(r'<<<<<<< .*?\n(.*?)\|\|\|\|\|\|\| .*?\n(.*?)=======\n(.*?)>>>>>>> .*?\n',out,re.S):
      d=lambda s:s.replace('\n','').replace('\x01','\n')
      print('  O:',repr(d(m[1])[:400]),'\n  B:',repr(d(m[2])[:300]),'\n  T:',repr(d(m[3])[:400]))
  open(S+os.path.basename(f)+'.roh','w').write(out)
  if not r.returncode: open(f,'w').write(out.replace('\n','').replace('\x01','\n'))
