/* LEBEN.bahn: aus den Punkten einer Straße (Wege.route(a, b).pts) wird eine Fahrt oder ein Gang mit Gewicht:
   anfahren, vor der Kurve langsamer, runde Kurven, am Ziel bremsen, Fahrzeuge auf der rechten Spur. LEBEN.bei(bahn, q): q = Anteil der ZEIT zwischen Abfahrt und Ankunft. */
LEBENTEIL(L => {
  const { klemm, sanft, misch } = L;
  /* v = höchstes Tempo, a = anfahren, b = bremsen (Karteneinheiten am Boden, Sekunden), kurve = Radius, quer = Abstand zur Mitte nach rechts, achse = halber Achsabstand (daraus kommt die Blickrichtung: ein Fahrzeug dreht um seine Achsen, nicht um seine Mitte) */
  const ART = { wagen: { v: 74, a: 36, b: 48, kurve: 24, quer: 5.5, achse: 12, quer2: 34 }, bus: { v: 66, a: 29, b: 40, kurve: 27, quer: 5.5, achse: 17.5, quer2: 28 }, bagger: { v: 18, a: 14, b: 18, kurve: 12, quer: 8, achse: 7, quer2: 30 }, mensch: { v: 13.6, a: 22, b: 26, kurve: 7, quer: 10, achse: 2.4, quer2: 60 } };
  L.bahnArt = art => ART[art] || ART.mensch;
  L.bahn = (punkte, art = 'mensch', wahl) => {
    const K = Object.assign({}, L.bahnArt(art), wahl), G = punkte.map(p => L.boden(p[0], p[1])).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > .5);
    if (G.length < 2) { const p = G[0] || [0, 0]; G[0] = p; G[1] = [p[0] + 1, p[1]]; }
    /* rechte Spur: jede Strecke nach rechts versetzt, Ecken neu geschnitten ; am ersten und letzten Punkt wieder zur Tür */
    const n = G.length, D = []; for (let i = 0; i < n - 1; i++) { const l = Math.hypot(G[i + 1][0] - G[i][0], G[i + 1][1] - G[i][1]); D.push([(G[i + 1][0] - G[i][0]) / l, (G[i + 1][1] - G[i][1]) / l, l]); }
    const E = G.map((p, i) => { if (!i || i === n - 1 || !K.quer) return p; const a = D[i - 1], b = D[i], k = 1 + a[0] * b[0] + a[1] * b[1]; if (k < .2) return [p[0] - a[1] * K.quer, p[1] + a[0] * K.quer]; return [p[0] + (-a[1] - b[1]) / k * K.quer, p[1] + (a[0] + b[0]) / k * K.quer]; });
    /* runde Ecken, dann alle 2 Einheiten ein Punkt */
    const R = [E[0]], linie = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.ceil(l / 2)); for (let i = 1; i <= m; i++) R.push([misch(p[0], q[0], i / m), misch(p[1], q[1], i / m)]); };
    for (let i = 1; i < n - 1; i++) { const p = E[i], a = E[i - 1], b = E[i + 1], la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, ra = Math.min(K.kurve, la * .48), rb = Math.min(K.kurve, lb * .48), u = [p[0] + (a[0] - p[0]) / la * ra, p[1] + (a[1] - p[1]) / la * ra], w = [p[0] + (b[0] - p[0]) / lb * rb, p[1] + (b[1] - p[1]) / lb * rb]; linie(R[R.length - 1], u); const m = Math.max(4, Math.ceil((ra + rb) / 2)); for (let j = 1; j <= m; j++) { const t = j / m, s = 1 - t; R.push([s * s * u[0] + 2 * s * t * p[0] + t * t * w[0], s * s * u[1] + 2 * s * t * p[1] + t * t * w[1]]); } }
    linie(R[R.length - 1], E[n - 1]);
    const N = R.length, S = new Float64Array(N), V = new Float64Array(N), T = new Float64Array(N); for (let i = 1; i < N; i++) S[i] = S[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]);
    /* erlaubtes Tempo aus der Krümmung (über ± 3 Punkte), dann vorwärts anfahren und rückwärts bremsen */
    for (let i = 0; i < N; i++) { const a = R[Math.max(0, i - 3)], p = R[i], b = R[Math.min(N - 1, i + 3)], w1 = Math.atan2(p[1] - a[1], p[0] - a[0]), w2 = Math.atan2(b[1] - p[1], b[0] - p[0]); let d = i && i < N - 1 ? Math.abs(w2 - w1) : 0; if (d > Math.PI) d = 2 * Math.PI - d; const kr = d / (Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 || 1); V[i] = Math.min(K.v, Math.max(K.v * .16, Math.sqrt(K.quer2 / Math.max(kr, 1e-6)))); }
    V[0] = V[N - 1] = 0; for (let i = 1; i < N; i++) V[i] = Math.min(V[i], Math.sqrt(V[i - 1] ** 2 + 2 * K.a * (S[i] - S[i - 1]))); for (let i = N - 2; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[i + 1] ** 2 + 2 * K.b * (S[i + 1] - S[i])));
    for (let i = 1; i < N; i++) T[i] = T[i - 1] + 2 * (S[i] - S[i - 1]) / Math.max(1e-3, V[i] + V[i - 1]);
    return { art, K, R, S, V, T, ges: S[N - 1], dauer: T[N - 1] };
  };
  const suche = (F, x) => { let a = 0, b = F.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (F[m] <= x) a = m; else b = m; } return a; };
  const ort = (b, s) => { s = klemm(s, 0, b.ges); const i = suche(b.S, s), f = (s - b.S[i]) / (b.S[i + 1] - b.S[i] || 1); return [misch(b.R[i][0], b.R[i + 1][0], f), misch(b.R[i][1], b.R[i + 1][1], f)]; };
  /* Richtung der Sehne zwischen den Achsen ; am Anfang und Ende über die Strecke hinaus gerade verlängert */
  const richtung = (b, s, e) => { const p = ort(b, Math.min(s, b.ges - .5) - e), q = ort(b, Math.max(s, .5) + e); return Math.atan2(q[1] - p[1], q[0] - p[0]); };
  L.bei = (b, q) => {
    const t = klemm(q) * b.dauer, i = suche(b.T, t), d = b.T[i + 1] - b.T[i] || 1, u = klemm((t - b.T[i]) / d), v0 = b.V[i], v1 = b.V[i + 1], s = b.S[i] + (v0 * u + (v1 - v0) * u * u / 2) * d, v = misch(v0, v1, u), e = b.K.achse;
    /* wie es gleich weitergeht, über eine Viertelsekunde: daraus Bremslicht und Nicken */
    const vor = zz => { const w = klemm(zz, 0, b.dauer), j = suche(b.T, w), g = b.T[j + 1] - b.T[j] || 1; return misch(b.V[j], b.V[j + 1], klemm((w - b.T[j]) / g)); }, a = (vor(t + .2) - vor(t - .2)) / .4;
    const p = ort(b, s), blick = richtung(b, s, e); let l = richtung(b, s + e, 2) - blick; l = Math.atan2(Math.sin(l), Math.cos(l)); const [x, y] = L.karte(p[0], p[1]), aus = sanft(q * b.dauer / .5) * sanft((1 - q) * b.dauer / .5);
    return { x, y, blick, tempo: v / b.K.v, schub: klemm(a / b.K.b, -1, 1) * aus, bremst: sanft(-a / b.K.b * 1.6) * (v > .5 ? 1 : 0), lenk: klemm(l, -.6, .6) * aus, strecke: s };
  };
  /* Der Film kann schneller oder langsamer laufen als ein Mensch geht. Damit niemand rennt und nichts einschläft: weg = die Meter, nach denen Beine und Räder gehen.
     Liegt das Tempo auf dem Schirm in der Nähe des echten, stehen die Füße fest am Boden ; sonst gehen sie im natürlichen Takt.
     dauer = Sekunden im Film zwischen Abfahrt und Ankunft, film = Filmsekunden je echter Sekunde, sz = Größe der Figur. */
  L.meter = (b, strecke, dauer, film = 1, sz = 1) => { const m = L.MASS[b.art] * Math.max(.5, Math.round(sz * 2) / 2), v = b.ges / m / Math.max(1e-6, dauer / film), [u, o] = b.art === 'mensch' ? [1, 1.75] : [3, 15]; return strecke / m * klemm(v, u, o) / Math.max(1e-9, v); };
  L.MASS = { mensch: 10, helm: 10, wagen: 7.5, bus: 7.5, bagger: 7.5, gleis: 7.5, mast: 7.5 };   /* Karteneinheiten je Meter: ein Haus der Stadt ist 15 hoch, ein Mensch 16, ein Fahrzeug 39 lang */
});
