# zusammen.py <neu> : benN.txt (i.n|profil|note|teil|grund) + festN.txt -> notenN.txt
import sys
B='/tmp/claude-0/s/542888767230/scratchpad/'+sys.argv[1]+'/'; d={i:open(B+f'fest{i}.txt').read().strip().split('\n') for i in range(1,5)}
for j in range(1,5):
    for l in open(B+f'ben{j}.txt'):
        x=l.rstrip('\n').split('|',4)
        if len(x)==5: i,n=x[0].strip().split('.'); d[int(i)].append('|'.join([n]+x[1:]))
for i in d: l=sorted([z for z in d[i] if z],key=lambda z:int(z.split('|')[0])); open(B+f'noten{i}.txt','w').write('\n'.join(l)+'\n'); print(i,len(l))
