import json,collections,re
S='/tmp/claude-0/s/129357222990/scratchpad/'; K=json.load(open(S+'sw-key.json')); D={}
kl=__import__('subprocess')
def rd(f):
    r={}
    for l in open(S+'note/'+f):
        c=l.strip().split('|')
        if len(c)>=3: r[c[0]]=c[1:4]+['']
    return r
A,B=rd('A.txt'),rd('B.txt'); gut={'richtig','gefragt'}
print(len(A),len(B)); ein=0; T7,T9=collections.Counter(),collections.Counter(); w=collections.Counter(); uneins=[]; verl=[]; gew=[]
def s(R,i,v): x=K[i]; return R[i][0 if x['X']==v else 1]
for i in K:
    a7,b7,a9,b9=s(A,i,7),s(B,i,7),s(A,i,9),s(B,i,9)
    for n,R in(('A',A),('B',B)):
        d=(s(R,i,7)=='richtig')-(s(R,i,9)=='richtig'); w[n,d]+=1
    T7[a7]+=.5;T7[b7]+=.5;T9[a9]+=.5;T9[b9]+=.5
    if a7==b7 and a9==b9: ein+=1
    else: uneins.append(i)
    d=((a7=='richtig')+(b7=='richtig'))-((a9=='richtig')+(b9=='richtig'))
    (verl if d<0 else gew if d>0 else []).append(i)
print('einig',ein,'von',len(K)); print('0,70',dict(T7)); print('0,90',dict(T9)); print(dict(w)); print('gewonnen',len(gew),'verloren',len(verl))
json.dump([verl,gew,uneins],open(S+'sw-urteil.json','w'))
for i in verl: print('VERL',i,K[i]['q'],'| 7:',s(A,i,7),s(B,i,7),'| 9:',s(A,i,9),s(B,i,9),'|',A[i][2][:110])
