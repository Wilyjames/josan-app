# Essais de voix pour Wilfrid (« la voix doit être raffinée et douce »).
# Quatre voix par langue, chacune passée dans la même chaîne de finition :
# chaleur dans le bas médium, sifflantes adoucies, compression légère, une
# pièce très discrète. Un fichier par langue, les voix l'une après l'autre.
#
#   python stimmprobe.py <dossier de sortie>

import asyncio, os, subprocess, sys
import edge_tts, imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

TEXT = {
    'de': 'Öffne Heute. Oben siehst du deine Lage: heute, die nächsten sieben und die nächsten dreißig Tage. Darunter liegt deine Mappe für den Tag.',
    'tr': 'Bugün sekmesini aç. Üstte durumunu görürsün: bugün, önümüzdeki yedi ve otuz gün. Altında günün dosyası yer alır.',
}
STIMMEN = {
    'de': [('A', 'de-DE-SeraphinaMultilingualNeural', '-10%', '-2Hz'),
           ('B', 'de-DE-KatjaNeural', '-10%', '-2Hz'),
           ('C', 'de-DE-AmalaNeural', '-8%', '-1Hz'),
           ('D', 'en-US-AvaMultilingualNeural', '-8%', '-1Hz')],
    'tr': [('A', 'tr-TR-EmelNeural', '-12%', '-2Hz'),
           ('B', 'en-US-AvaMultilingualNeural', '-10%', '-1Hz'),
           ('C', 'de-DE-SeraphinaMultilingualNeural', '-10%', '-2Hz'),
           ('D', 'fr-FR-VivienneMultilingualNeural', '-10%', '-1Hz')],
}
# chaleur, douceur des « s », compression douce, une pièce à peine audible
FINITION = ('highpass=f=75,equalizer=f=200:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.4:g=-2,'
            'deesser=i=0.5:m=0.5:f=0.5,highshelf=f=9000:g=-1.5,'
            'acompressor=threshold=-22dB:ratio=2.2:attack=12:release=180:makeup=2,'
            'aecho=0.85:0.55:24|41:0.10|0.06,loudnorm=I=-17:TP=-2')


async def sprich(text, stimme, rate, pitch, datei):
    await edge_tts.Communicate(text, stimme, rate=rate, pitch=pitch).save(datei)


async def main():
    for lang, liste in STIMMEN.items():
        teile = []
        for name, stimme, rate, pitch in liste:
            roh = os.path.join(OUT, f'{lang}-{name}-roh.mp3')
            fein = os.path.join(OUT, f'{lang}-{name}.wav')
            await sprich(TEXT[lang], stimme, rate, pitch, roh)
            subprocess.run([FF, '-y', '-loglevel', 'error', '-i', roh, '-af', FINITION, '-ar', '48000', '-ac', '2', fein], check=True)
            teile.append(fein)
        # les voix l'une après l'autre, une seconde et demie de silence entre elles
        liste_txt = os.path.join(OUT, f'{lang}-liste.txt')
        stille = os.path.join(OUT, 'stille.wav')
        subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', '1.5', stille], check=True)
        with open(liste_txt, 'w') as f:
            for t in teile:
                f.write(f"file '{os.path.abspath(t)}'\nfile '{os.path.abspath(stille)}'\n")
        ziel = os.path.join(OUT, f'Stimmprobe-{lang.upper()}-A-B-C-D.mp3')
        subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', liste_txt, '-c:a', 'libmp3lame', '-b:a', '192k', ziel], check=True)
        print(ziel)

asyncio.run(main())
