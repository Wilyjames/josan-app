# Les voix du film et le minutage qui en découle.
#
# Lit build/drehbuch.json (écrit par bauen.mjs), fait dire chaque plan par la
# voix neuronale de sa langue (edge-tts), mesure la durée de chaque phrase et
# écrit build/<lang>/<episode>/timeline.json : début, fin, voix, sous-titres
# et instants des gestes. Le rendu de l'image et le mixage lisent ce fichier,
# rien d'autre : la voix commande le rythme.
#
# Usage : python stimmen.py <build> [de|tr ...]

import asyncio, json, os, subprocess, sys, wave, hashlib
import edge_tts
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
RATE = {'de': {'n': '-6%', 'e': '+0%'}, 'tr': {'n': '-10%', 'e': '-4%'}}
SR = 48000
VOR = 0.45      # silence avant la phrase
NACH = 0.55     # silence après la phrase
OHNE_TEXT = 2.2 # durée d'un plan muet


# finition de la voix (Wilfrid, 08.10 : « raffinée et douce ») : chaleur dans
# le bas médium, présence adoucie, sifflantes calmées, compression légère, une
# pièce à peine audible ; le niveau final se fait au mixage
FINITION = ('highpass=f=75,equalizer=f=200:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.4:g=-2,'
            'deesser=i=0.5:m=0.5:f=0.5,highshelf=f=9000:g=-1.5,'
            'acompressor=threshold=-22dB:ratio=2.2:attack=12:release=180:makeup=2,'
            'aecho=0.85:0.55:24|41:0.10|0.06')


async def sprechen(text, stimme, rate, mp3, wb, pitch='+0Hz'):
    com = edge_tts.Communicate(text, stimme, rate=rate, pitch=pitch, boundary='WordBoundary')
    woerter = []
    with open(mp3, 'wb') as f:
        async for c in com.stream():
            if c['type'] == 'audio':
                f.write(c['data'])
            elif c['type'] == 'WordBoundary':
                woerter.append({'t': c['offset'] / 1e7, 'd': c['duration'] / 1e7, 'w': c['text']})
    with open(wb, 'w', encoding='utf-8') as f:
        json.dump(woerter, f, ensure_ascii=False)


def nach_wav(mp3, wav, filter=None):
    extra = ['-af', filter] if filter else []
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', mp3, *extra, '-ac', '1', '-ar', str(SR), wav], check=True)
    with wave.open(wav) as w:
        return w.getnframes() / w.getframerate()


def untertitel(text, woerter, beginn, dauer, max_len=40):
    """Coupe la phrase en morceaux de deux lignes au plus, calés sur les mots dits."""
    worte = text.split()
    stuecke, cur = [], []
    for w in worte:
        probe = ' '.join(cur + [w])
        if cur and (len(probe) > max_len * 2 or (len(' '.join(cur)) > max_len and cur[-1][-1] in '.,:?!')):
            stuecke.append(cur); cur = [w]
        else:
            cur.append(w)
        if cur and cur[-1][-1] in '.?!' and len(' '.join(cur)) > 24:
            stuecke.append(cur); cur = []
    if cur:
        stuecke.append(cur)
    # instant de début de chaque morceau : le mot de même rang chez la voix,
    # ou une part proportionnelle aux lettres si les comptes divergent
    gesamt = sum(len(' '.join(s)) for s in stuecke)
    out, idx, acc = [], 0, 0
    for s in stuecke:
        if len(woerter) == len(worte):
            t0 = woerter[idx]['t']
        else:
            t0 = dauer * acc / max(gesamt, 1)
        out.append({'t': round(beginn + t0, 3), 'text': ' '.join(s)})
        idx += len(s); acc += len(' '.join(s))
    for i, s in enumerate(out):
        s['bis'] = out[i + 1]['t'] if i + 1 < len(out) else round(beginn + dauer + 0.25, 3)
    return out


def _wort(w):
    return ''.join(c for c in w.lower() if c.isalnum())


def teile_zeiten(teile, lang, woerter, sprich, dauer):
    """L'instant de chaque partie : le premier mot dit qui commence comme le mot
    donné (après la partie précédente), un peu avant qu'il sonne ; à défaut une
    part proportionnelle de la phrase."""
    out, vorher = [], 0.0
    n = len(teile)
    for i, t in enumerate(teile):
        e = dict(t)
        if i == 0:
            e['t'] = round(sprich, 3)
        else:
            ziel = _wort(((t.get('wort') or {}).get(lang)) or '')
            tt = None
            if ziel:
                for w in woerter:
                    if w['t'] > vorher + 0.2 and _wort(w['w']).startswith(ziel[:max(3, len(ziel) - 1)]):
                        tt = w['t']; break
            if tt is None:
                tt = dauer * i / n
                e['geschaetzt'] = True
            e['t'] = round(sprich + max(0.0, tt - 0.55), 3)  # 08.10 : l'image arrive SUR le mot (le fondu dure ~1 s)
            vorher = tt
        out.append(e)
    return out


async def episode(build, lang, ep):
    ordner = os.path.join(build, lang, ep['id'])
    os.makedirs(ordner, exist_ok=True)
    t = 0.0
    plaene, vorher = [], None
    for p in ep['plaene']:
        text = p.get(lang)
        eintrag = {'id': p['id'], 'who': p.get('who', 'n'), 'v': p['v'], 'start': round(t, 3)}
        if text:
            say = (p.get('say') or {}).get(lang, text)
            cfg = STIMMEN[lang][eintrag['who']]
            if isinstance(cfg, dict):  # themen.mjs : voix, débit, hauteur, et la finition
                stimme, rate, pitch, filt = cfg['stimme'], cfg['rate'], cfg['pitch'], FINITION
            else:
                stimme, rate, pitch, filt = cfg, RATE[lang][eintrag['who']], '+0Hz', None
            schluessel = hashlib.sha1(f'{say}|{stimme}|{rate}|{pitch}|{filt}'.encode()).hexdigest()[:12]
            mp3 = os.path.join(ordner, f"{p['id']}-{schluessel}.mp3")
            wb = mp3[:-4] + '.json'
            wav = mp3[:-4] + '.wav'
            if not os.path.exists(wav):
                await sprechen(say, stimme, rate, mp3, wb, pitch)
                nach_wav(mp3, wav, filt)
            with wave.open(wav) as w:
                dauer = w.getnframes() / w.getframerate()
            with open(wb, encoding='utf-8') as f:
                woerter = json.load(f)
            # un plan qui garde le même décor enchaîne plus court
            vor = 0.3 if vorher and vorher == p['v'].get('k') else VOR
            sprich = t + vor
            eintrag.update({'text': text, 'wav': os.path.abspath(wav), 'sprich': round(sprich, 3),
                            'dauer_stimme': round(dauer, 3),
                            'untertitel': untertitel(text, woerter, sprich, dauer)})
            ende = sprich + dauer + NACH + p.get('nach', 0)
            # le geste tombe sur le mot qui nomme le bouton, à défaut au milieu
            eintrag['tap'] = round(sprich + dauer * 0.55, 3) if p['v'].get('tap') else None
            # clause 503 : chaque partie commence sur le mot que la voix dit
            if p['v'].get('teile'):
                eintrag['v'] = dict(p['v'], teile=teile_zeiten(p['v']['teile'], lang, woerter, sprich, dauer))
        else:
            ende = t + p.get('nach', OHNE_TEXT)
            eintrag.update({'text': '', 'untertitel': [], 'tap': None})
        eintrag['ende'] = round(ende, 3)
        plaene.append(eintrag)
        vorher = p['v'].get('k')
        t = ende
    out = {'lang': lang, 'id': ep['id'], 'nr': ep.get('nr'), 'titel': ep['titel'][lang], 'uhr': (ep.get('uhr') or {}).get(lang),
           'dauer': round(t, 3), 'plaene': plaene}
    with open(os.path.join(ordner, 'timeline.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print(f'{lang} {ep["id"]}: {t:.1f} s, {len(plaene)} plans')


async def main():
    build = sys.argv[1]
    langs = sys.argv[2:] or ['de', 'tr']
    with open(os.path.join(build, 'drehbuch.json'), encoding='utf-8') as f:
        d = json.load(f)
    global STIMMEN
    STIMMEN = d['STIMMEN']
    for lang in langs:
        for ep in d['EPISODEN']:
            await episode(build, lang, ep)

asyncio.run(main())
