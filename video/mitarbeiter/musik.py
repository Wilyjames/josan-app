# La musique du film, version premium (Wilfrid, 08.10.2026 : « la musique doit
# être plus premium », « la vidéo très très agréable »). Composée ici, donc
# propriété de Josan, sans licence à garder.
#
# Ré majeur lumineux, 88 battements par minute. Quatre voix :
#   nappe   : dents de scie à bande limitée, trois voix désaccordées, filtre
#             doux qui respire, chorus stéréo, attaque lente ;
#   rhodes  : piano électrique en synthèse FM (cloche brève, corps chaud,
#             trémolo stéréo), arpèges en croches ;
#   piano   : piano feutré, une phrase rare et haute, très douce ;
#   basse   : ronde, sinus avec une touche d'harmonique, sous les fondamentales.
# Une pulsation discrète (pied feutré, shaker) arrive au deuxième tiers, et la
# nappe « respire » sur chaque temps. Réverbération de salle à décroissance
# par bandes, légère saturation à bande, puis normalisation.
#
# Tout est calculé par blocs : mémoire bornée (voir mischen.py, 08.10).

import numpy as np

SR = 48000
BPM = 88
SCHLAG = 60 / BPM
TAKT = 4 * SCHLAG
rng = np.random.default_rng(11)

# accords (MIDI) : D maj9, B m11, G maj9(#11), A 6/9 sus, E m9, G maj7, D/F#, A sus4
AKKORDE = [
    [38, 50, 57, 61, 64, 66, 69],
    [35, 47, 54, 57, 62, 64, 69],
    [31, 43, 50, 54, 57, 61, 66],
    [33, 45, 52, 59, 62, 64, 66],
    [28, 40, 47, 50, 54, 55, 59],
    [31, 43, 50, 54, 59, 62, 66],
    [30, 42, 50, 57, 62, 66, 69],
    [33, 45, 52, 57, 62, 64, 69],
]
# la phrase du piano feutré (MIDI, temps de départ en croches dans 2 mesures)
MELODIE = [(78, 0), (76, 3), (74, 4), (81, 8), (78, 11), (76, 12)]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def fft_conv(x, k, bloc=1 << 17):
    x = np.asarray(x, np.float32); k = np.asarray(k, np.float32)
    n = len(x) + len(k) - 1
    m = 1 << (bloc + len(k) - 2).bit_length()
    K = np.fft.rfft(k, m)
    y = np.zeros(n, np.float32)
    for s in range(0, len(x), bloc):
        seg = x[s:s + bloc]
        r = np.fft.irfft(np.fft.rfft(seg, m) * K, m)[: len(seg) + len(k) - 1]
        y[s:s + len(r)] += r.astype(np.float32)
    return y


def tiefpass_kern(fc, taps=511):
    t = np.arange(taps) - (taps - 1) / 2
    h = np.sinc(2 * fc / SR * t) * np.blackman(taps)
    return (h / h.sum()).astype(np.float32)


def bandpass_kern(f1, f2, taps=511):
    return tiefpass_kern(f2, taps) - tiefpass_kern(f1, taps)


# une période de dent de scie à bande limitée (40 harmoniques), lue par phase
_N = 4096
_ph = np.arange(_N) / _N
SAW = np.zeros(_N, np.float32)
for k in range(1, 41):
    SAW += (np.sin(2 * np.pi * k * _ph) / k * (1 - k / 44)).astype(np.float32)
SAW /= np.abs(SAW).max()


def osc(freq, n, start_phase=0.0):
    ph = (start_phase + np.cumsum(np.full(n, freq / SR, np.float64))) % 1.0
    return SAW[(ph * _N).astype(np.int64)]


def huelle(n, a, r):
    e = np.ones(n, np.float32)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na) ** 1.5
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def nappe(dauer):
    n = int(dauer * SR)
    L = np.zeros(n, np.float32); R = np.zeros(n, np.float32)
    lang = 2 * TAKT
    i = 0
    while i * lang < dauer:
        ak = AKKORDE[i % len(AKKORDE)]
        s = int(i * lang * SR); e = min(n, int(((i + 1) * lang + 2.2) * SR))
        m = e - s
        env = huelle(m, 1.8, 2.2)
        for j, note in enumerate(ak[1:]):
            f = hz(note)
            for cents, pan in ((-9, 0.25), (0, 0.5), (8, 0.75)):
                v = osc(f * 2 ** (cents / 1200), m, rng.random()) * env * (0.028 if note > 60 else 0.034)
                L[s:e] += v * (1 - pan); R[s:e] += v * pan
        i += 1
    # le filtre qui respire : deux passes, un filtre clair et un sombre, mêlés lentement
    hell, dunkel = tiefpass_kern(2600), tiefpass_kern(900)
    t = np.arange(n) / SR
    mix = (0.5 + 0.5 * np.sin(2 * np.pi * t / (4 * TAKT))).astype(np.float32)
    out = []
    for kanal in (L, R):
        a = fft_conv(kanal, hell)[255:255 + n]; b = fft_conv(kanal, dunkel)[255:255 + n]
        out.append(a * mix * 0.6 + b * (1 - mix * 0.6))
    # chorus : une copie décalée de 13 ms et modulée, de l'autre côté
    d = int(0.013 * SR)
    l, r = out
    l2 = l.copy(); r2 = r.copy()
    l2[d:] += 0.35 * r[:-d]; r2[d:] += 0.35 * l[:-d]
    return l2, r2


def rhodes_ton(f, dauer=1.8):
    n = int(dauer * SR); t = np.arange(n) / SR
    idx = 1.8 * np.exp(-t * 6)  # le « tine » au début
    mod = np.sin(2 * np.pi * f * t) * idx
    corps = np.sin(2 * np.pi * f * t + mod)
    cloche = 0.12 * np.sin(2 * np.pi * f * 14.0 * t) * np.exp(-t * 40)
    env = np.exp(-t * 1.6) * huelle(n, 0.003, 0.08)
    return ((corps + cloche) * env).astype(np.float32)


def rhodes(dauer, ab):
    n = int(dauer * SR)
    L = np.zeros(n + SR * 2, np.float32); R = np.zeros_like(L)
    achtel = SCHLAG / 2
    muster = [3, 4, 5, 6, 5, 4, 3, 5]
    k = int(ab / achtel)
    while k * achtel < dauer:
        i = int(k * achtel / (2 * TAKT)) % len(AKKORDE)
        note = AKKORDE[i][muster[k % 8]]
        vel = 0.075 if k % 2 == 0 else 0.05
        vel *= 0.85 + 0.3 * rng.random()  # le jeu d'un humain
        ton = rhodes_ton(hz(note)) * vel
        s = int((k * achtel + rng.normal(0, 0.006)) * SR)
        s = max(0, s)
        tt = (s + np.arange(len(ton))) / SR
        pan = 0.5 + 0.35 * np.sin(2 * np.pi * 0.23 * tt)  # trémolo stéréo
        L[s:s + len(ton)] += ton * (1 - pan); R[s:s + len(ton)] += ton * pan
        k += 1
    return L[:n], R[:n]


def piano_ton(f, dauer=3.0):
    n = int(dauer * SR); t = np.arange(n) / SR
    ton = np.zeros(n, np.float32)
    for k, a in ((1, 1.0), (2, 0.42), (3, 0.18), (4, 0.08), (5, 0.04)):
        ton += (a * np.sin(2 * np.pi * f * k * 1.0005 ** k * t) * np.exp(-t * (1.1 + 0.9 * k))).astype(np.float32)
    feutre = np.exp(-t * 70) * rng.standard_normal(n).astype(np.float32) * 0.04
    return (ton + feutre) * huelle(n, 0.006, 0.3)


def melodie(dauer, ab):
    n = int(dauer * SR)
    L = np.zeros(n + SR * 4, np.float32); R = np.zeros_like(L)
    achtel = SCHLAG / 2
    phrase = 2 * TAKT
    p = int(ab / phrase)
    while p * phrase < dauer:
        if p % 2 == 1:  # une phrase sur deux : de l'air entre elles
            for note, step in MELODIE:
                s = int((p * phrase + step * achtel) * SR)
                ton = piano_ton(hz(note)) * 0.05
                e = min(len(L), s + len(ton))  # une note qui dépasse la fin s'écourte
                if s >= e: continue
                L[s:e] += ton[:e - s] * 0.58; R[s:e] += ton[:e - s] * 0.42
        p += 1
    return L[:n], R[:n]


def bass(dauer, ab):
    n = int(dauer * SR); x = np.zeros(n + SR * 2, np.float32)
    lang = 2 * TAKT
    i = int(ab / lang)
    while i * lang < dauer:
        f = hz(AKKORDE[i % len(AKKORDE)][0])
        for beat in (0, 3, 4, 6.5):
            s = int((i * lang + beat * SCHLAG) * SR)
            m = int(SCHLAG * 1.4 * SR); t = np.arange(m) / SR
            ton = (np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 1.8) * huelle(m, 0.01, 0.12)
            e = min(len(x), s + m)
            if e > s: x[s:e] += (ton[: e - s] * (0.15 if beat == 0 else 0.1)).astype(np.float32)
        i += 1
    return x[:n]


def puls(dauer, ab):
    n = int(dauer * SR)
    pied = np.zeros(n + SR, np.float32); shaker = np.zeros(n + SR, np.float32)
    duck = np.ones(n + SR, np.float32)
    sk = bandpass_kern(5000, 11000)
    k = int(ab / SCHLAG)
    while k * SCHLAG < dauer:
        s = int(k * SCHLAG * SR)
        m = int(0.32 * SR); t = np.arange(m) / SR
        e = min(len(pied), s + m)
        pied[s:e] += (0.2 * np.sin(2 * np.pi * (46 + 55 * np.exp(-t * 28)) * t) * np.exp(-t * 11)).astype(np.float32)[: e - s]
        dm = int(0.38 * SR); e2 = min(len(duck), s + dm)
        duck[s:e2] = np.minimum(duck[s:e2], (1 - 0.32 * np.exp(-np.arange(dm) / SR * 9))[: e2 - s])
        for sub in (0.5, 0.75) if k % 2 else (0.5,):
            s2 = int((k + sub) * SCHLAG * SR); m2 = int(0.07 * SR)
            tt = np.arange(m2) / SR
            # attaque de 4 ms : sans elle, chaque coup claque jusqu'à 24 kHz
            hh = rng.standard_normal(m2).astype(np.float32) * (np.minimum(1, tt / 0.004) * np.exp(-tt * 70)).astype(np.float32)
            e3 = min(len(shaker), s2 + m2)
            if e3 > s2: shaker[s2:e3] += (hh * (0.014 if sub == 0.5 else 0.008))[: e3 - s2]
        k += 1
    shaker = fft_conv(shaker, sk)[255:255 + len(shaker)]
    return pied[:n], shaker[:n], duck[:n]


def hall(L, R, mix=0.32):
    """Salle à décroissance par bandes : les graves durent, les aigus s'éteignent vite."""
    n = int(3.2 * SR); t = np.arange(n) / SR
    pre = int(0.022 * SR)
    def ir():
        b = []
        for f1, f2, dec in ((40, 400, 2.0), (400, 2500, 2.6), (2500, 9000, 4.5)):
            no = rng.standard_normal(n).astype(np.float32) * np.exp(-t * dec).astype(np.float32)
            b.append(fft_conv(no, bandpass_kern(f1, f2))[255:255 + n])
        x = np.concatenate([np.zeros(pre, np.float32), sum(b)])
        return x / np.sqrt((x ** 2).sum())
    wl = fft_conv(L, ir())[: len(L)]; wr = fft_conv(R, ir())[: len(R)]
    return L + mix * wl, R + mix * wr


def musik(dauer):
    """Le lit musical complet, stéréo, pour une durée donnée (en secondes)."""
    n = int(dauer * SR)
    nl, nr = nappe(dauer)
    rl, rr = rhodes(dauer, ab=min(6.0, dauer * 0.12))
    ml, mr = melodie(dauer, ab=min(14.0, dauer * 0.3))
    b = bass(dauer, ab=min(10.0, dauer * 0.2))
    pied, shaker, duck = puls(dauer, ab=min(18.0, dauer * 0.35))
    # la pulsation se tait dans les six dernières secondes
    aus = np.ones(n, np.float32); m = min(n, int(6 * SR)); aus[-m:] = np.linspace(1, 0, m)
    L = nl * duck + rl * duck + ml + b + pied * aus
    R = nr * duck + rr * duck + mr + b + pied * aus
    L, R = hall(L, R)
    # le shaker reste sec : dans la salle, il devenait un mur d'aigus
    L = L + shaker * 0.9 * aus; R = R + shaker * 1.1 * aus
    fe = huelle(n, 2.0, 3.5)
    L *= fe; R *= fe
    # saturation à bande, douce, puis niveau
    L = np.tanh(L * 1.6) / 1.6; R = np.tanh(R * 1.6) / 1.6
    peak = max(np.abs(L).max(), np.abs(R).max(), 1e-6)
    return (L / peak * 0.8).astype(np.float32), (R / peak * 0.8).astype(np.float32)


if __name__ == '__main__':
    import sys, wave
    dauer = float(sys.argv[2]) if len(sys.argv) > 2 else 75
    L, R = musik(dauer)
    pcm = (np.stack([L, R], axis=1) * 32767).astype(np.int16)
    with wave.open(sys.argv[1], 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(sys.argv[1], f'{dauer:.0f} s')
