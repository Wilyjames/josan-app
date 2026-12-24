# Das Umland wird nach außen dunkler. Auf breiten, flachen Bildschirmen (Handy quer) liegt genau dieser Rand am Bildrand: Er wird sanft angehoben, die Mitte bleibt, wie sie ist.
import sys, numpy as np; from PIL import Image
alt, neu, hub, breite = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
u = np.asarray(Image.open(alt).convert('RGB')).astype(np.float32); H, W, _ = u.shape
x = np.minimum(np.arange(W), W - 1 - np.arange(W)) / W; y = np.minimum(np.arange(H), H - 1 - np.arange(H)) / H
d = np.minimum(x[None, :], y[:, None]); t = np.clip(1 - d / breite, 0, 1); t = t * t * (3 - 2 * t)
Image.fromarray(np.clip(u * (1 + hub * t)[..., None], 0, 255).round().astype(np.uint8)).save(neu, 'WEBP', quality=72, method=6)
m = np.asarray(Image.open(neu).convert('RGB')).astype(float).mean(axis=2); print([round(float(m[int(H*.2):int(H*.8), int(W*i/40):int(W*(i+1)/40)].mean()), 1) for i in range(12)])
