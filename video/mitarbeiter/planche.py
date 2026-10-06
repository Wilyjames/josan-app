# Planche de style pour la validation de Wilfrid (clause 492) : des captures
# de l'app dans un vrai cadre de téléphone, grandes et nettes, et une image du
# film à la nouvelle échelle (téléphone à 70 % de la largeur, mise en valeur
# par un léger flou autour de la zone, sans voile gris).
#
#   python planche.py <dossier des captures> <dossier de sortie>

import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BILDER, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FONT = 'C:/Windows/Fonts/'
def f(name, size): return ImageFont.truetype(FONT + name, size)
NAVY1, NAVY2 = (23, 57, 90), (10, 23, 38)
GOLD, GOLD2, CREAM = (201, 162, 39), (230, 203, 122), (244, 241, 234)


def hintergrund(w, h):
    """Bleu nuit en dégradé radial, une lueur dorée très douce en haut."""
    img = Image.new('RGB', (w, h), NAVY2)
    px = img.load()
    cx, cy = w * 0.5, h * 0.15
    rmax = (w ** 2 + h ** 2) ** 0.5
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            d = min(1, ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 / rmax * 1.6)
            c = tuple(int(NAVY1[i] * (1 - d) + NAVY2[i] * d) for i in range(3))
            px[x, y] = c
            if x + 1 < w: px[x + 1, y] = c
            if y + 1 < h:
                px[x, y + 1] = c
                if x + 1 < w: px[x + 1, y + 1] = c
    glow = Image.new('L', (w, h), 0)
    ImageDraw.Draw(glow).ellipse([w * 0.2, -h * 0.35, w * 0.8, h * 0.35], fill=46)
    glow = glow.filter(ImageFilter.GaussianBlur(w // 8))
    img.paste(Image.new('RGB', (w, h), GOLD), (0, 0), glow)
    return img


def mit_sicherheitszonen(screen):
    """Comme sur un vrai téléphone : une barre d'état en haut (l'île y loge,
    l'heure et le réseau à côté) et la zone du trait d'accueil en bas ; la
    capture de l'app vit entre les deux, rien de l'app n'est caché ni coupé."""
    src = screen.convert('RGB')
    w = src.width
    oben, unten = round(w * 0.13), round(w * 0.075)
    kopf = src.getpixel((w // 2, 4))
    fuss = src.getpixel((w // 2, src.height - 4))
    neu = Image.new('RGB', (w, src.height + oben + unten), kopf)
    neu.paste(src, (0, oben))
    d = ImageDraw.Draw(neu)
    d.rectangle([0, oben + src.height, w, neu.height], fill=fuss)
    hell = sum(kopf) < 380
    farbe = (255, 255, 255) if hell else (20, 24, 30)
    fz = f('seguisb.ttf', round(w * 0.042))
    d.text((round(w * 0.11), round(oben * 0.36)), '9:41', font=fz, fill=farbe)
    x = round(w * 0.79)
    for i in range(4):  # réseau
        hh = round(w * 0.012 * (i + 1))
        d.rounded_rectangle([x + i * round(w * 0.016), round(oben * 0.62) - hh, x + i * round(w * 0.016) + round(w * 0.01), round(oben * 0.62)], radius=2, fill=farbe)
    bx = round(w * 0.875)
    d.rounded_rectangle([bx, round(oben * 0.4), bx + round(w * 0.06), round(oben * 0.64)], radius=5, outline=farbe, width=3)
    d.rounded_rectangle([bx + 5, round(oben * 0.4) + 5, bx + round(w * 0.045), round(oben * 0.64) - 5], radius=3, fill=farbe)
    hl = round(w * 0.36)
    hf = (20, 24, 30) if sum(fuss) > 380 else (255, 255, 255)
    d.rounded_rectangle([w / 2 - hl / 2, neu.height - unten * 0.45, w / 2 + hl / 2, neu.height - unten * 0.45 + round(w * 0.012)], radius=6, fill=hf)
    return neu


def telefon(screen, breite):
    """Un téléphone moderne : écran aux coins arrondis, cadre graphite, île."""
    screen = mit_sicherheitszonen(screen)
    sw = breite
    sh = round(screen.height * sw / screen.width)
    scr = screen.convert('RGB').resize((sw, sh), Image.LANCZOS)
    rand = max(10, sw // 30)
    r = sw // 7
    W, H = sw + 2 * rand, sh + 2 * rand
    tel = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(tel)
    d.rounded_rectangle([0, 0, W - 1, H - 1], radius=r + rand, fill=(40, 44, 50, 255))
    d.rounded_rectangle([2, 2, W - 3, H - 3], radius=r + rand - 2, fill=(14, 16, 20, 255))
    d.rounded_rectangle([0, 0, W - 1, H - 1], radius=r + rand, outline=(120, 126, 136, 255), width=2)
    maske = Image.new('L', (sw, sh), 0)
    ImageDraw.Draw(maske).rounded_rectangle([0, 0, sw - 1, sh - 1], radius=r, fill=255)
    tel.paste(scr, (rand, rand), maske)
    iw, ih = sw // 3.4, sw // 13
    ImageDraw.Draw(tel).rounded_rectangle([W / 2 - iw / 2, rand + sw // 34, W / 2 + iw / 2, rand + sw // 34 + ih],
                                          radius=ih // 2, fill=(0, 0, 0, 255))
    return tel


def mit_schatten(board, tel, x, y):
    sch = Image.new('RGBA', board.size, (0, 0, 0, 0))
    form = Image.new('L', tel.size, 0)
    form.paste(tel.split()[3], (0, 0))
    sch.paste((0, 0, 0, 150), (x, y + tel.width // 16), form)
    sch = sch.filter(ImageFilter.GaussianBlur(tel.width // 14))
    board.alpha_composite(sch)
    board.alpha_composite(tel, (x, y))


def mitte(d, text, font, cx, y, fill):
    w = d.textlength(text, font=font)
    d.text((cx - w / 2, y), text, font=font, fill=fill)


def planche(name, shots, titel):
    tb, gap, rand = 600, 120, 170
    beispiel = telefon(Image.open(os.path.join(BILDER, f'de__{shots[0][0]}__tel.webp')), tb)
    W = rand * 2 + len(shots) * beispiel.width + (len(shots) - 1) * gap
    H = 330 + beispiel.height + 260
    board = hintergrund(W, H).convert('RGBA')
    d = ImageDraw.Draw(board)
    mitte(d, 'JOSAN COCKPIT  ·  MITARBEITER', f('seguisb.ttf', 34), W / 2, 90, GOLD)
    mitte(d, titel, f('segoeuil.ttf', 74), W / 2, 150, CREAM)
    for i, (shot, eyebrow, label) in enumerate(shots):
        tel = telefon(Image.open(os.path.join(BILDER, f'de__{shot}__tel.webp')), tb)
        x = rand + i * (tel.width + gap)
        mit_schatten(board, tel, x, 330)
        cx = x + tel.width / 2
        mitte(d, eyebrow, f('seguisb.ttf', 30), cx, 330 + tel.height + 70, GOLD2)
        mitte(d, label, f('segoeui.ttf', 42), cx, 330 + tel.height + 115, CREAM)
    board.convert('RGB').save(os.path.join(OUT, name), quality=92)


def filmbild(name, shot, fokus, untertitel):
    """Une image du film : 1080 × 1920, téléphone à 70 %, flou doux autour du fokus."""
    W, H = 1080, 1920
    board = hintergrund(W, H).convert('RGBA')
    src = Image.open(os.path.join(BILDER, f'de__{shot}__tel.webp')).convert('RGB')
    sx = src.width / 956
    x0, y0, w0, h0 = [round(v * sx) for v in fokus]
    weich = src.filter(ImageFilter.GaussianBlur(6))
    weich = Image.blend(weich, Image.new('RGB', src.size, (12, 24, 38)), 0.25)
    maske = Image.new('L', src.size, 0)
    ImageDraw.Draw(maske).rounded_rectangle([x0, y0, x0 + w0, y0 + h0], radius=36, fill=255)
    maske = maske.filter(ImageFilter.GaussianBlur(10))
    weich.paste(src, (0, 0), maske)
    rahmen = ImageDraw.Draw(weich)
    rahmen.rounded_rectangle([x0 - 6, y0 - 6, x0 + w0 + 6, y0 + h0 + 6], radius=40, outline=GOLD2, width=6)
    tel = telefon(weich, 640)
    mit_schatten(board, tel, (W - tel.width) // 2, 90)
    d = ImageDraw.Draw(board)
    fnt = f('seguisb.ttf', 46)
    zeilen = untertitel.split('\n')
    bh = 40 + 62 * len(zeilen)
    by = H - 90 - bh
    bw = max(d.textlength(z, font=fnt) for z in zeilen) + 80
    d.rounded_rectangle([(W - bw) / 2, by, (W + bw) / 2, by + bh], radius=28, fill=(4, 10, 20, 200))
    for i, z in enumerate(zeilen):
        mitte(d, z, fnt, W / 2, by + 22 + i * 62, CREAM)
    board.convert('RGB').save(os.path.join(OUT, name), quality=92)


planche('planche-1.jpg', [('plan', 'PLAN', 'Deine Woche'), ('stunden', 'STUNDEN', 'Deine Stunden'),
                          ('antr', 'ANTRÄGE', 'Deine Anträge')], 'Aperçu de la présentation : cadre, taille, netteté')
planche('planche-2.jpg', [('material', 'MATERIAL', 'Dein Material'), ('chat_dispo', 'CHAT', 'Schwarzes Brett'),
                          ('profil', 'PROFIL', 'Dein Profil')], 'Aperçu de la présentation : cadre, taille, netteté')
filmbild('filmbild.jpg', 'stunden', [22, 186, 912, 414],
         'Unter Stunden siehst du deine\nNetto-Arbeitsstunden.')
print('ok')
