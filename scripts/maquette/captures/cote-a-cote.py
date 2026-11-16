# MA-DESIGN-2 · deux PNG côte à côte : python3 cote-a-cote.py gauche.png droite.png sortie.png
import sys
from PIL import Image
a,b,o=sys.argv[1:4]
A=Image.open(a);B=Image.open(b)
h=max(A.height,B.height);C=Image.new('RGB',(A.width+B.width+12,h),'white')
C.paste(A,(0,0));C.paste(B,(A.width+12,0));C.save(o)
