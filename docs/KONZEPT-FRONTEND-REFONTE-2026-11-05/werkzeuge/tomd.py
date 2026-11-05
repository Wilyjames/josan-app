import json,sys,os,glob
def emit(v,depth,out):
    if isinstance(v,dict):
        for k,x in v.items():
            if isinstance(x,(dict,list)):
                out.append('\n'+'#'*min(depth,6)+' '+k); emit(x,depth+1,out)
            else:
                out.append(f'**{k}**: {x}')
    elif isinstance(v,list):
        for i,x in enumerate(v):
            if isinstance(x,(dict,list)):
                out.append('\n'+'#'*min(depth,6)+f' [{i+1}]'); emit(x,depth+1,out)
            else:
                out.append(f'- {x}')
    else: out.append(str(v))
for f in sorted(glob.glob('agents/rapport-*.json')):
    j=json.load(open(f,encoding='utf-8'))
    out=[]; emit(j,2,out)
    m='agents/md/'+os.path.basename(f)[8:-5]+'.md'
    open(m,'w',encoding='utf-8').write('\n'.join(out))
    print(m, len(out), sum(len(x) for x in out))
