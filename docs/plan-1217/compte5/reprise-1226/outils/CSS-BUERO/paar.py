import sys
from PIL import Image
S='/tmp/claude-0/s/896468818415/scratchpad/cr/'
i,n=sys.argv[1:3];y=int(sys.argv[3]) if len(sys.argv)>3 else 0;H=int(sys.argv[4]) if len(sys.argv)>4 else 2600
a=[Image.open(S+f'{d}-{i}/{n}.jpg') for d in('r17','n1')];h=min(H,max(x.height for x in a)-y);o=Image.new('RGB',(2500,h),'red')
for k,x in enumerate(a):o.paste(x.crop((205,y,1440,min(x.height,y+h))),(k*1255,0))
o.save(S+f'p-{n}-{y}.jpg',quality=72);print(S+f'p-{n}-{y}.jpg',[x.size for x in a])
