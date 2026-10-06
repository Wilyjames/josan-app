# La planche PLANCHE-503.png (clause 503) : huit à douze captures du film,
# claires et sombres, plusieurs thèmes, dans un cadre de téléphone sur le fond
# bleu nuit de la maison. Ne bloque rien : se fait en passant.
#   python video/mitarbeiter/planche-503.py <dossier des captures> <png de sortie> [nom de capture …]
import os, sys
from PIL import Image, ImageDraw, ImageFont

SZENEN, OUT = sys.argv[1], sys.argv[2]
NAMEN = sys.argv[3:] or [
    'de__01-start__web', 'de__02-heute__lage', 'de__03-plan__woche', 'de__10-antraege__uebersicht',
    'de__11-stunden__netto', 'de__09-material__start', 'tr__02-heute__lage', 'tr__13-profil__anzeige~dunkel',
    'de__02-heute__lage~dunkel', 'de__03-plan__woche~dunkel', 'de__11-stunden__netto~dunkel', 'de__09-material__start~dunkel',
]
NAVY1, NAVY2, GOLD, CREAM = (27, 62, 96), (10, 23, 38), (201, 162, 39), (244, 241, 234)
W = 420  # largeur d'un écran sur la planche
H = round(W * 2532 / 1170)
R = 46   # rayon des coins
COLS = 4
PAD = 40


def hintergrund(w, h):
    img = Image.new('RGB', (w, h), NAVY2)
    px = img.load()
    for y in range(h):
        t = y / h
        c = tuple(round(NAVY1[i] * (1 - t) + NAVY2[i] * t) for i in range(3))
        for x in range(0, w):
            px[x, y] = c
    return img


def telefon(bild):
    """Un écran arrondi dans un cadre fin, ombre douce."""
    s = bild.convert('RGB').resize((W, H), Image.LANCZOS)
    rahmen = Image.new('RGBA', (W + 24, H + 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(rahmen)
    d.rounded_rectangle([0, 0, W + 23, H + 23], R + 12, fill=(20, 23, 28, 255), outline=(78, 84, 94, 255), width=2)
    maske = Image.new('L', (W, H), 0)
    ImageDraw.Draw(maske).rounded_rectangle([0, 0, W - 1, H - 1], R, fill=255)
    rahmen.paste(s, (12, 12), maske)
    return rahmen


def main():
    bilder = []
    for n in NAMEN:
        p = os.path.join(SZENEN, n + '.png')
        if not os.path.exists(p):
            p2 = os.path.join(SZENEN, n + '.webp')
            if os.path.exists(p2): p = p2
            else:
                print('absent :', n); continue
        bilder.append((n, Image.open(p)))
    rows = (len(bilder) + COLS - 1) // COLS
    w = PAD * 2 + COLS * (W + 24) + (COLS - 1) * PAD
    h = PAD * 2 + 120 + rows * (H + 24 + 56) + (rows - 1) * PAD
    img = hintergrund(w, h)
    d = ImageDraw.Draw(img)
    try:
        f1 = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 44); f2 = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 22)
    except Exception:
        f1 = f2 = ImageFont.load_default()
    d.text((PAD, PAD), 'JOSAN COCKPIT · MITARBEITER · PLANCHE 503', font=f1, fill=GOLD)
    d.text((PAD, PAD + 60), 'Captures du film par thème, 390 × 844 à facteur 3, claires et sombres, allemand et turc', font=f2, fill=CREAM)
    for i, (n, b) in enumerate(bilder):
        x = PAD + (i % COLS) * (W + 24 + PAD); y = PAD + 120 + (i // COLS) * (H + 24 + 56 + PAD)
        schatten = Image.new('RGBA', (W + 64, H + 64), (0, 0, 0, 0))
        ImageDraw.Draw(schatten).rounded_rectangle([20, 32, W + 44, H + 56], R + 12, fill=(0, 0, 0, 120))
        from PIL import ImageFilter
        schatten = schatten.filter(ImageFilter.GaussianBlur(14))
        img.paste(schatten, (x - 20, y - 20), schatten)
        t = telefon(b)
        img.paste(t, (x, y), t)
        d.text((x, y + H + 32), n.replace('__', ' · ').replace('~', ' · '), font=f2, fill=CREAM)
    img.save(OUT, optimize=True)
    print(OUT, img.size, len(bilder), 'captures')


main()
