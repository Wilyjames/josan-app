# leer.py L D F V C ziel : modèle vide (hasard) de la forme voulue, même fichier que le vrai
import sys,struct,random,os
L,D,F,V,C=map(int,sys.argv[1:6]); f=open(sys.argv[6],'wb'); pad=lambda b:b+b'\0'*(-len(b)%16)
fl=lambda n,v=.01:pad(struct.pack('<%df'%n,*[v]*n)); mat=lambda r,c:fl(r,.001)+os.urandom(r*((c+15)//16*16)); ln=lambda:pad(struct.pack('<%df'%(2*D),*([1.]*D+[0.]*D)))
f.write(struct.pack('<8i',0x31534c57,L,D,F,12,V,64,C)); f.write(mat(V,D)+mat(64,D)+ln())
for _ in range(L): f.write((mat(D,D)+fl(D))*4+ln()+mat(F,D)+fl(F)+mat(D,F)+fl(D)+ln())
f.write(mat(C,D)+fl(C)); print(sys.argv[6],round(f.tell()/1e6,2),'Mo')
