/* LEBEN: alles, was sich in der Stadt bewegt, als reine Rechnung. Gleiche Eingaben → gleiches Bild ; hier läuft keine Uhr und nichts wird gemerkt,
   darum darf der Zeitschieber vor und zurück. Gezeichnet wird auf EINE Fläche (canvas) über der Karte: 60 Menschen und 25 Fahrzeuge in einem Bild.
   Boden: X zeigt am Bildschirm nach rechts unten, Y nach links unten ; Höhe z nach oben. Maße der Körper in Metern. */
const LEBEN = {}, LEBENBAU = [], LEBENTEIL = f => { LEBENBAU.push(f); f(LEBEN); };   /* jedes Stück ist für sich lesbar: der eigene Rechner (leben-werker.js) baut sich dieselben Stücke noch einmal */
LEBENTEIL(L => Object.assign(L, (() => {
  const A = Math.SQRT1_2, B = A / 2, H = Math.sqrt(3) / 2;
  const klemm = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sanft = x => { x = klemm(x); return x * x * (3 - 2 * x); }, misch = (a, b, m) => a + (b - a) * m;
  /* Karte ↔ Boden */
  const boden = (x, y) => [(x / A + y / B) / 2, (y / B - x / A) / 2], karte = (X, Y) => [(X - Y) * A, (X + Y) * B];
  /* eine feste Zufallszahl 0…1 je Ding (keim) und Frage (n): kein Math.random, sonst wäre das Bild jedes Mal ein anderes */
  const zufall = (keim, n = 0) => { const s = Math.sin((keim + 1) * 127.1 + n * 311.7) * 43758.5453; return s - Math.floor(s); };
  /* Farben als [r,g,b] */
  const FEST = new Map(), farbe = f => { if (Array.isArray(f)) return f; let v = FEST.get(f); if (!v) { const n = parseInt(f.slice(1), 16); FEST.set(f, v = [n >> 16, n >> 8 & 255, n & 255]); } return v; };
  /* Licht auf einer Farbe: h = wie viel die Fläche abbekommt ; nachts dunkler und kühler, in der Dämmerung wärmer */
  const ton = (f, h, L, a = 1) => { const c = farbe(f), n = L.nacht, w = L.warm, r = h * misch(1, .74, n) * (1 + .05 * w), g = h * misch(1, .79, n) * (1 - .02 * w), b = h * misch(1, .88, n) * (1 - .12 * w); return `rgba(${klemm(c[0] * r, 0, 255) | 0},${klemm(c[1] * g, 0, 255) | 0},${klemm(c[2] * b, 0, 255) | 0},${a})`; };
  /* ---------- Das Licht über Berlin ----------
     Sonnenstand aus der Zeit (Millisekunden, wie Date.now()), auf etwa ein halbes Grad genau. h = Höhe, a = Richtung ab Nord im Uhrzeigersinn, beides in Grad. */
  function sonne(ms, br = 52.52, la = 13.405) {
    const R = Math.PI / 180, d = ms / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * R, q = 280.459 + .98564736 * d, l = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = 23.439 * R;
    const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), de = Math.asin(Math.sin(e) * Math.sin(l)), st = ((18.697374558 + 24.06570982441908 * d) * 15 + la) * R - ra, p = br * R;
    const h = Math.asin(Math.sin(p) * Math.sin(de) + Math.cos(p) * Math.cos(de) * Math.cos(st)), a = Math.atan2(-Math.sin(st), Math.tan(de) * Math.cos(p) - Math.sin(p) * Math.cos(st));
    return { h: h / R, a: (a / R + 360) % 360 };
  }
  /* nacht 0…1 (ab 2° über bis 7° unter dem Horizont), warm 0…1 (tiefe Sonne) ; sx, sy = wohin ein Meter Höhe seinen Schatten wirft ; ss = wie kräftig */
  function licht(ms) {
    const s = sonne(ms), nacht = 1 - sanft((s.h + 7) / 9), warm = sanft(1 - Math.abs(s.h - 1) / 9), w = s.a * Math.PI / 180, l = s.h > .5 ? Math.min(1.9, 1 / Math.tan(s.h * Math.PI / 180)) : 1.9, [X, Y] = boden(Math.sin(w), -Math.cos(w)), n = Math.hypot(X, Y) || 1;
    return { nacht, warm, sonne: s, sx: -X / n * l, sy: -Y / n * l, ss: sanft(s.h / 7) * .34 };
  }
  /* Ein Rahmen: ein Körper, der auf dem Boden bei (x, y) steht und in Richtung blick schaut. m = Karteneinheiten je Meter.
     v = voraus, r = nach rechts, z = hoch. p() gibt den Punkt auf der Karte, t() seine Tiefe (größer = näher bei uns). */
  function rahmen(x, y, blick, m) {
    const c = Math.cos(blick), s = Math.sin(blick), vx = (c - s) * A * m, vy = (c + s) * B * m, rx = (-s - c) * A * m, ry = (c - s) * B * m, hz = -H * m, tv = (c + s) * B, tr = (c - s) * B;
    return { x, y, m, c, s, vx, vy, rx, ry, hz, p: (v, r, z) => [x + v * vx + r * rx, y + v * vy + r * ry + z * hz], t: (v, r, z) => v * tv + r * tr + z * .5,
      /* sieht man eine Fläche mit dieser Normalen? */ sicht: (v, r, z) => v * tv * 2 * H + r * tr * 2 * H + z * .5,
      /* wie viel Licht sie bekommt */ hell: (v, r, z, L) => { const X = v * c - r * s, Y = v * s + r * c, n = Math.hypot(v, r, z) || 1, l = Math.hypot(L.sx, L.sy, .9); return .7 + .16 * z / n + .16 * klemm((-X * L.sx - Y * L.sy + z * .9) / n / l) * (1 - L.nacht) + .1 * (X - Y) / n; },
      /* der Schatten eines Punktes auf dem Boden */ sch: (v, r, z, L) => { const X = L.sx * z * m, Y = L.sy * z * m; return [x + v * vx + r * rx + (X - Y) * A, y + v * vy + r * ry + (X + Y) * B]; } };
  }
  const flaeche = (c, P, f) => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); c.fillStyle = f; c.fill(); };
  /* die äußere Hülle vieler Punkte, für den Schatten eines Fahrzeugs */
  const huelle = P => { P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const k = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), z = Q => { const h = []; for (const p of Q) { while (h.length > 1 && k(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...z(P), ...z(P.reverse())]; };
  const blatt = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  return { blatt, A, B, H, klemm, sanft, misch, boden, karte, zufall, farbe, ton, sonne, licht, rahmen, flaeche, huelle };
})()));
