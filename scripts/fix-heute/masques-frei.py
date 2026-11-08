# Masques T2 T3 T4 T8 (TABLEAU MA-DESIGN), échelle 530. argv: image app out_image out_app
import sys
from PIL import Image
img=Image.open(sys.argv[1]).convert('RGB'); app=Image.open(sys.argv[2]).convert('RGB')
# T8 : dans l'image, les deux lignes DRINGEND échangées (y 735–861 <-> 863–989)
a=img.crop((0,735,530,862)); b=img.crop((0,863,530,990)); img.paste(b,(0,735)); img.paste(a,(0,863))
# T4 : zone du compteur du héros (image décalée +4)
app.paste(img.crop((46,254,484,286)),(46,250))
# T2 : texte « Version … unterschrieben » de LN BS-021 (image décalée +43)
app.paste(img.crop((128,1249,470,1299)),(128,1206))
# T3 : carte Kontrolle BS-014 — celle de l'image (1566–1744) remplace celle de l'app (1518–1771)
w,h=app.size; top=app.crop((0,0,w,1518)); bot=app.crop((0,1771,w,h)); k=img.crop((0,1566,w,1744))
n=Image.new('RGB',(w,top.height+k.height+bot.height)); n.paste(top,(0,0)); n.paste(k,(0,1518)); n.paste(bot,(0,1518+k.height))
img.save(sys.argv[3]); n.save(sys.argv[4]); print(img.size,n.size)
