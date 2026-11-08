#!/usr/bin/env python3
# MA-DESIGN-2b · prépare la porte : la référence (ecrans/*.png, 530 ou 1374 px de large) ramenée
# à la largeur de la capture (390 / 1440), la bande « contenu » de la référence (sans l'en-tête
# Titre+cloche ni la barre d'onglets, qui sont la coquille de 1b) alignée verticalement sur la
# capture du composant seul (recherche du décalage qui minimise l'écart), puis les deux bandes de
# même taille écrites pour scripts/maquette/ecart.cjs.
# python3 vergleich.py <ref.png> <app.png> <out-ref.png> <out-app.png> <haut_ref_px_à_390> <bas_ref_px_à_390> [x0 x1]
import sys, os
from PIL import Image, ImageChops, ImageStat, ImageFilter
ref, app, oref, oapp, haut, bas = sys.argv[1:7]
A = Image.open(app).convert("RGB")
R = Image.open(ref).convert("RGB")
R = R.resize((A.width, round(R.height * A.width / R.width)), Image.LANCZOS)
haut, bas = int(haut), int(bas)
if len(sys.argv) > 8:   # bureau : seulement la zone de contenu (sans la colonne de menu)
    x0, x1 = int(sys.argv[7]), int(sys.argv[8]); R = R.crop((x0, 0, x1, R.height)); A = A.crop((x0, 0, x1, A.height))
H = min(bas - haut, A.height)
best = None
for dy in range(-40, 41, 2):
    t = haut + dy
    if t < 0 or t + H > R.height: continue
    d = ImageStat.Stat(ImageChops.difference(R.crop((0, t, R.width, t + H)).convert("L"), A.crop((0, 0, A.width, H)).convert("L"))).mean[0]
    if best is None or d < best[0]: best = (d, t)
t = best[1]
import os
if os.environ.get("BANDES"):
    # Mode « par bandes » : chaque bande de la capture (BANDES px) cherche sa place dans la
    # référence (±60 px autour de la position attendue) — un décalage vertical hérité d'en haut
    # (p. ex. la loi du pouce, button min-height 44 px) ne compte plus sur toute la page.
    B = int(os.environ["BANDES"]); RAYON = int(os.environ.get("RAYON", "60")); out = Image.new("RGB", (R.width, H)); y = 0; vers = 0
    while y < H:
        h = min(B, H - y); a = A.crop((0, y, A.width, y + h)).convert("L"); bb = None
        for dy in range(-RAYON, RAYON + 1):
            ty = t + y + vers + dy
            if ty < 0 or ty + h > R.height: continue
            for dx in range(-4, 5):   # et ±4 px à l'horizontale (rééchantillonnage 530 → 390)
                d = ImageStat.Stat(ImageChops.difference(R.crop((dx, ty, R.width + dx, ty + h)).convert("L"), a)).mean[0]
                if bb is None or d < bb[0]: bb = (d, ty, dx)
        if bb is None: bb = (0, max(0, min(t + y + vers, R.height - h)), 0)   # dérive au-delà du bas de la référence : position valide la plus proche
        out.paste(R.crop((bb[2], bb[1], R.width + bb[2], bb[1] + h)), (0, y)); vers = bb[1] - t - y; y += h
    out.save(oref); A.crop((0, 0, A.width, H)).save(oapp)
    print(f"bandes de {B} px, dernier décalage {vers}, hauteur {H}")
else:
    R.crop((0, t, R.width, t + H)).save(oref); A.crop((0, 0, A.width, H)).save(oapp)
    print(f"bande ref {t}..{t+H} (décalage {t-haut}), hauteur {H}")

# FLOU=r : les deux bandes floutées (rayon r px) écrites à côté (…-flou.png). Tolère la graisse
# 700 → 800 (--fw-stark, différence voulue n° 1 de la palette) et l'anticrénelage des glyphes ;
# les blocs, couleurs, positions et retours à la ligne restent comptés.
if os.environ.get("FLOU"):
    r = float(os.environ["FLOU"])
    for f in (oref, oapp):
        Image.open(f).filter(ImageFilter.GaussianBlur(r)).save(f.replace(".png", "-flou.png"))
