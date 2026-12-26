import sys,os
from PIL import Image
B='/tmp/claude-0/s/255725519948/scratchpad/'
g,p,br,sp,out=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
n=sys.argv[6].split(','); th=sys.argv[7].split(',') if len(sys.argv)>7 else ['hell','dunkel']
D=B+'pa/'+g+'/'; w,h=(390,844) if br==390 else (1440,900)
l=[f'{x}-{br}-{p}-{t}.png' for t in th for x in n]
im=Image.new('RGB',(sp*(w+10),((len(l)+sp-1)//sp)*(h+10)),'red')
for i,f in enumerate(l):
    if os.path.exists(D+f): im.paste(Image.open(D+f).convert('RGB').resize((w,h)) if Image.open(D+f).size!=(w,h) else Image.open(D+f).convert('RGB'),((i%sp)*(w+10),(i//sp)*(h+10)))
    else: print('fehlt',f)
im.save(B+out)
