# Le mixage des vidéos par thème : la musique premium (musik.py), la voix
# douce, deux sons discrets. La musique s'efface sous la voix (environ 11 dB)
# et remonte doucement dans les respirations.
#
#   python mischen2.py <build>/<lang>/<thème> [...]   (lit timeline.json, écrit mix.wav)

import json, os, sys, wave
import numpy as np
from musik import musik, fft_conv, rhodes_ton, hz, SR

rng = np.random.default_rng(5)


def lesen(pfad):
    with wave.open(pfad) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768


def setzen(spur, klang, t, gain=1.0):
    s = int(t * SR)
    if s < 0 or s >= len(spur): return
    e = min(len(spur), s + len(klang))
    spur[s:e] += klang[: e - s] * gain


def souffle(dauer=0.9):
    """Un souffle feutré pour passer d'une scène à l'autre."""
    m = int(dauer * SR); t = np.arange(m) / SR
    x = rng.standard_normal(m).astype(np.float32)
    k = np.sinc(2 * 1800 / SR * (np.arange(401) - 200)) * np.blackman(401)
    x = fft_conv(x, (k / k.sum()).astype(np.float32))[200:200 + m]
    return (x * np.sin(np.pi * t / dauer) ** 2 * 0.6).astype(np.float32)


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
            setzen(stimme, v * (0.15 / rms), p['sprich'])
    stimme = np.tanh(stimme * 1.15) / 1.15

    sfx = np.zeros(n, np.float32)
    vorher = None
    for p in tl['plaene']:
        k = p['v']['k']
        if vorher is not None and k != vorher:
            setzen(sfx, souffle(), p['start'] - 0.3, 0.10)
        if k == 'checks':
            d = p.get('dauer_stimme', 4)
            for i in range(3):  # trois notes de piano électrique, montantes
                setzen(sfx, rhodes_ton(hz(74 + (0, 4, 7)[i]), 1.4) * 0.07, p['sprich'] + d * (0.22 + 0.27 * i))
        vorher = k

    ml, mr = musik(dauer)
    # la musique s'efface sous la voix, un peu avant qu'elle parle, et revient lentement
    env = np.zeros(n, np.float32)
    for p in tl['plaene']:
        if p.get('wav'):
            s = int(max(0, p['sprich'] - 0.25) * SR); e = int((p['sprich'] + p['dauer_stimme'] + 0.35) * SR)
            env[s:e] = 1
    rampe = np.hanning(int(0.9 * SR)).astype(np.float32); rampe /= rampe.sum()
    env = np.clip(fft_conv(env, rampe)[int(0.45 * SR): int(0.45 * SR) + n], 0, 1)
    # Wilfrid, 08.10 : « on doit egalement un peu plus ecouter la musique juste un peu plus »
    duck = 1 - 0.66 * env
    g = 0.52
    L = ml[:n] * duck * g + stimme + sfx
    R = mr[:n] * duck * g + stimme + sfx
    peak = max(np.abs(L).max(), np.abs(R).max())
    if peak > 0.95:
        L = np.tanh(L / peak * 1.1) * 0.9; R = np.tanh(R / peak * 1.1) * 0.9
    pcm = (np.clip(np.stack([L, R], axis=1), -1, 1) * 32767).astype(np.int16)
    with wave.open(os.path.join(ordner, 'mix.wav'), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(f"{ordner}: mix {dauer:.1f} s")


if __name__ == '__main__':
    for o in sys.argv[1:]:
        main(o)
