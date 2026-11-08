#!/usr/bin/env python3
# MA-DESIGN-2b · mesure du bureau PAR COLONNE (DÉCIDÉ A 05:02Z) : les bandes horizontales traversaient trois
# colonnes (menu, liste, panneau) qui ne se décalent pas ensemble. Pour chaque colonne de l'app (x0 x1, lus au
# DOM : .mx-col), la colonne de la référence est cherchée à ±40 px à l'horizontale (écart moyen minimal sur
# le haut), puis les deux colonnes de même largeur sont écrites pour vergleich.py (bandes) et ecart.cjs.
# python3 spalten.py <ref.png> <app.png> <x0> <x1> <out-ref.png> <out-app.png>
import sys
from PIL import Image, ImageChops, ImageStat
ref, app, x0, x1, oref, oapp = sys.argv[1:7]; x0, x1 = int(x0), int(x1)
R = Image.open(ref).convert("RGB"); A = Image.open(app).convert("RGB")
H = min(R.height, A.height); a = A.crop((x0, 100, x1, min(H, 700))).convert("L"); best = None
for dx in range(-40, 41):
    if x0 + dx < 0 or x1 + dx > R.width: continue
    d = ImageStat.Stat(ImageChops.difference(R.crop((x0 + dx, 100, x1 + dx, min(H, 700))).convert("L"), a)).mean[0]
    if best is None or d < best[0]: best = (d, dx)
dx = best[1]
R.crop((x0 + dx, 0, x1 + dx, R.height)).save(oref); A.crop((x0, 0, x1, A.height)).save(oapp)
print(f"colonne {x0}..{x1}, référence décalée de {dx} px")
