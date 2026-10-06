# La bande son du film : musique composée ici, sons des gestes, voix, mixage.
#
# La musique est synthétisée par ce script (nappes, arpège de piano doux,
# basse, pulsation légère) : elle appartient à Josan, aucune licence à garder.
# Elle baisse d'environ 12 dB quand la voix parle et remonte dans les pauses.
#
# Usage : python mischen.py <build>/<lang>/<episode>   (lit timeline.json, écrit mix.wav)

import json, os, sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def lesen(pfad):
    with wave.open(pfad) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return a


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def huelle(n, a, r):
    """Attaque et relâche linéaires, en secondes."""
    e = np.ones(n, np.float32)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


def tiefpass(x, fc):
    """Passe-bas d'ordre 1, appliqué deux fois."""
    a = np.exp(-2 * np.pi * fc / SR)
    return _iir(_iir(x, a), a)


def _iir(x, a):
    # y[n] = (1-a) x[n] + a y[n-1], résolu par convolution d'une exponentielle tronquée
    n = int(np.log(1e-4) / np.log(a)) + 1 if a > 0 else 1
    k = (1 - a) * a ** np.arange(n, dtype=np.float32)
    return fft_conv(x, k)[: len(x)]


def fft_conv(x, k, bloc=1 << 18):
    """Convolution par blocs (overlap-add) : la mémoire reste bornée quelle que
    soit la durée. Mesuré le 08.10 : en un seul bloc, 2 min 30 de stéréo
    prenaient près de 1 Go et le poste tombait sous 350 Mo libres."""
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


# ---------------------------------------------------------------- la musique
BPM = 84
TAKT = 4 * 60 / BPM
# Ré majeur lumineux : Dmaj9, Bm7(add11), Gmaj7(#11), A6sus
AKKORDE = [
    [50, 57, 62, 66, 69, 73, 76],
    [47, 54, 59, 62, 66, 69, 76],
    [43, 50, 55, 59, 62, 66, 73],
    [45, 52, 57, 62, 64, 66, 71],
]


def nappe(dauer):
    n = int(dauer * SR); t = np.arange(n) / SR
    links = np.zeros(n, np.float32); rechts = np.zeros(n, np.float32)
    lang_ = 2 * TAKT
    i = 0
    while i * lang_ < dauer:
        ak = AKKORDE[i % 4]
        s, e = int(i * lang_ * SR), min(n, int(((i + 1) * lang_ + 1.5) * SR))
        tt = t[s:e] - i * lang_
        env = huelle(e - s, 1.6, 1.8)
        for j, m in enumerate(ak[1:]):
            f = hz(m)
            for d, kanal in ((-0.12, links), (0.12, rechts)):
                ton = np.sin(2 * np.pi * (f + d) * tt) + 0.25 * np.sin(2 * np.pi * 2 * (f + d) * tt) + 0.08 * np.sin(2 * np.pi * 3 * f * tt)
                kanal[s:e] += (0.05 * env * ton * (1 + 0.15 * np.sin(2 * np.pi * 0.11 * tt + j))).astype(np.float32)
        # basse
        b = 0.16 * np.sin(2 * np.pi * hz(ak[0] - 12) * tt) * huelle(e - s, 0.4, 1.5)
        links[s:e] += b; rechts[s:e] += b
        i += 1
    return links, rechts


def piano(f, dauer=2.4):
    n = int(dauer * SR); t = np.arange(n) / SR
    env = np.exp(-t * 2.6) * huelle(n, 0.004, 0.05)
    ton = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.001 * f * t) * np.exp(-t * 3) + 0.12 * np.sin(2 * np.pi * 3.002 * f * t) * np.exp(-t * 5)
    return (ton * env).astype(np.float32)


def arpeggio(dauer, ab):
    n = int(dauer * SR)
    l = np.zeros(n + SR * 3, np.float32); r = np.zeros_like(l)
    achtel = TAKT / 8
    muster = [2, 3, 4, 5, 6, 4, 5, 3]
    k = int(ab / achtel)
    while k * achtel < dauer:
        i = int(k * achtel / (2 * TAKT))
        ak = AKKORDE[i % 4]
        m = ak[muster[k % 8]] + (12 if k % 16 in (4, 12) else 0)
        ton = piano(hz(m)) * (0.07 if k % 2 == 0 else 0.045)
        s = int(k * achtel * SR)
        pan = 0.5 + 0.3 * np.sin(k * 0.7)
        l[s:s + len(ton)] += ton * (1 - pan); r[s:s + len(ton)] += ton * pan
        k += 1
    return l[:n], r[:n]


def puls(dauer, ab):
    n = int(dauer * SR); x = np.zeros(n + SR, np.float32)
    viertel = TAKT / 4
    k = int(ab / viertel)
    while k * viertel < dauer:
        s = int(k * viertel * SR)
        if k % 2 == 0:  # pied doux sur 1 et 3
            m = int(0.25 * SR); t = np.arange(m) / SR
            x[s:s + m] += 0.22 * np.sin(2 * np.pi * (50 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 14)
        # souffle de charleston sur la croche
        m = int(0.06 * SR)
        hh = rng.standard_normal(m).astype(np.float32) * np.exp(-np.arange(m) / SR * 60)
        hh = hh - tiefpass(hh, 6000)
        s2 = int((k * viertel + viertel / 2) * SR)
        x[s2:s2 + m] += 0.03 * hh
        k += 1
    return x[:n]


def hall(l, r, mix=0.28):
    n = int(2.2 * SR); t = np.arange(n) / SR
    ir_l = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 2.8)
    ir_r = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 2.8)
    ir_l /= np.sqrt((ir_l ** 2).sum()); ir_r /= np.sqrt((ir_r ** 2).sum())
    wl = fft_conv(l, ir_l)[: len(l)]; wr = fft_conv(r, ir_r)[: len(r)]
    return l + mix * wl, r + mix * wr


# ---------------------------------------------------------------- les sons
def klick():
    m = int(0.05 * SR); t = np.arange(m) / SR
    s = 0.5 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 120) + 0.25 * rng.standard_normal(m) * np.exp(-t * 400)
    return s.astype(np.float32)


def rauschen(dauer=0.7):
    m = int(dauer * SR); t = np.arange(m) / SR
    x = rng.standard_normal(m).astype(np.float32)
    x = tiefpass(x, 2500) - tiefpass(x, 300)
    env = np.sin(np.pi * t / dauer) ** 2
    return (0.5 * x * env).astype(np.float32)


def glocke():
    m = int(1.8 * SR); t = np.arange(m) / SR
    s = np.zeros(m, np.float32)
    for f, a, d in ((1318.5, 0.35, 2.5), (2637, 0.15, 4), (3520 * 1.01, 0.07, 6), (1975.5, 0.12, 3)):
        s += (a * np.sin(2 * np.pi * f * t) * np.exp(-t * d)).astype(np.float32)
    return s * huelle(m, 0.002, 0.1)


def erledigt():
    a = piano(hz(74), 1.6) * 0.5
    b = piano(hz(78), 1.6) * 0.45
    c = piano(hz(81), 1.6) * 0.4
    out = np.zeros(len(a) + int(0.16 * SR), np.float32)
    out[: len(a)] += a; out[int(0.08 * SR): int(0.08 * SR) + len(b)] += b; out[int(0.16 * SR): int(0.16 * SR) + len(c)] += c
    return out


def setzen(spur, klang, t, gain=1.0):
    s = int(t * SR)
    if s >= len(spur): return
    e = min(len(spur), s + len(klang))
    spur[s:e] += klang[: e - s] * gain


# ---------------------------------------------------------------- le mixage
def main(ordner):
    with open(os.path.join(ordner, 'timeline.json'), encoding='utf-8') as f:
        tl = json.load(f)
    dauer = tl['dauer'] + 0.6
    n = int(dauer * SR)

    stimme = np.zeros(n, np.float32)
    for p in tl['plaene']:
        if p.get('wav'):
            v = lesen(p['wav'])
            rms = np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2) + 1e-9)
            setzen(stimme, v * (0.16 / rms), p['sprich'])
    stimme = np.tanh(stimme * 1.2) / 1.2

    sfx = np.zeros(n, np.float32)
    vorher = None
    for p in tl['plaene']:
        k = p['v']['k']
        if vorher is not None and k != vorher:
            setzen(sfx, rauschen(), p['start'] - 0.25, 0.22)
        if p.get('tap'):
            setzen(sfx, klick(), p['tap'], 0.35)
        if k == 'mail' and p['v'].get('stage') == 0:
            setzen(sfx, glocke(), p['start'] + 0.9, 0.3)
        if k == 'home':
            setzen(sfx, erledigt(), p['start'] + 1.25, 0.5)
        if k == 'checks':
            d = p.get('dauer_stimme', 4)
            for i in range(3):
                setzen(sfx, klick(), p['sprich'] + d * (0.22 + 0.27 * i), 0.25)
                setzen(sfx, piano(hz(81 + 2 * i), 1.2) * 0.12, p['sprich'] + d * (0.22 + 0.27 * i))
        if k == 'logo':
            setzen(sfx, rauschen(1.6), 0.0, 0.25)
        vorher = k

    # musique : nappe dès l'ouverture, piano après 2 s, pulsation après le titre
    nl, nr = nappe(dauer)
    al, ar = arpeggio(dauer, ab=2 * TAKT if tl['id'].startswith('00') else 0)
    pu = puls(dauer, ab=4 * TAKT)
    ml, mr = hall(nl + al, nr + ar, 0.35)
    ml += pu; mr += pu
    # fondu d'entrée et de sortie
    fe = huelle(n, 1.2, 2.5)
    ml *= fe[: len(ml)]; mr *= fe[: len(mr)]

    # ducking : la musique descend un peu avant que la voix parle et remonte
    # doucement après ; on le tire du minutage, pas du signal
    env = np.zeros(n, np.float32)
    for p in tl['plaene']:
        if p.get('wav'):
            s = int(max(0, p['sprich'] - 0.15) * SR); e = int((p['sprich'] + p['dauer_stimme'] + 0.2) * SR)
            env[s:e] = 1
    rampe = np.hanning(int(0.6 * SR)).astype(np.float32); rampe /= rampe.sum()
    env = np.clip(fft_conv(env, rampe)[int(0.3 * SR): int(0.3 * SR) + n], 0, 1)
    duck = 1 - 0.74 * env  # environ -12 dB
    musik_gain = 0.55
    ml = ml * duck * musik_gain; mr = mr * duck * musik_gain

    L = ml + stimme + sfx * 0.9
    R = mr + stimme + sfx * 0.9
    peak = max(np.abs(L).max(), np.abs(R).max())
    if peak > 0.95:
        L = np.tanh(L / peak * 1.1) * 0.9; R = np.tanh(R / peak * 1.1) * 0.9
    stereo = np.stack([L, R], axis=1)
    pcm = (np.clip(stereo, -1, 1) * 32767).astype(np.int16)
    with wave.open(os.path.join(ordner, 'mix.wav'), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"{ordner}: mix {dauer:.1f} s, crête {peak:.2f}")


if __name__ == '__main__':
    for o in sys.argv[1:]:
        main(o)
