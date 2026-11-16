#!/usr/bin/env python3
# KOMM-12 · le contraste MESURÉ AU PIXEL de l'écran Team (Dispo).
# Les nappes en dégradé ne se lisent pas dans getComputedStyle : le fond réel est pris sur une
# SECONDE capture, la même page avec toute l'encre en transparent (komm-12-kontrast-boxen.cjs).
# Usage : node komm-12-kontrast-boxen.cjs  puis  python3 komm-12-kontrast.py
import json, re, sys
from collections import Counter
from PIL import Image
D = sys.argv[1] if len(sys.argv) > 1 else "/tmp/komm-12-kontrast"
R = json.load(open(D + "/boxen.json"))
def lum(c):
    def f(v):
        v /= 255.0
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2])
def encre(s):
    m = re.findall(r"[\d.]+", s)
    return tuple(round(float(x) * 255) for x in m[:3]) if s.startswith("color(") else tuple(round(float(x)) for x in m[:3])
rouges = 0
for k, cibles in R.items():
    img = Image.open(f"{D}/{k}-fond.png").convert("RGB"); W, H = img.size; mauvais = []
    for n, v in cibles.items():
        if not v: continue
        x, y, w, h = v["box"]
        px = [img.getpixel((xx, yy)) for yy in range(max(0, y), min(H, y + h)) for xx in range(max(0, x), min(W, x + w))]
        if len(px) < 9: continue
        fond = Counter(px).most_common(1)[0][0]; e = encre(v["encre"])
        r = (max(lum(e), lum(fond)) + .05) / (min(lum(e), lum(fond)) + .05)
        seuil = 3.0 if (v["fs"] >= 18.66 or (v["fs"] >= 14 and v["fw"] >= 700)) else 4.5
        if r < seuil: mauvais.append(f"{n} {r:.2f}<{seuil} encre{e} fond{fond}")
    rouges += len(mauvais)
    print(k, "OK — tous ≥ seuil" if not mauvais else "ROUGE: " + " | ".join(mauvais))
print("ROUGES:", rouges)
sys.exit(1 if rouges else 0)
