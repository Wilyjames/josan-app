/* Die echten Straßen unserer Stadt: Raster 26 × 13, jede sechste Zeile ist Straße, der Fluss nur über die 8 Brücken. */
const Wege = (() => {
  const A = 26, B = 13, MX = 1300, MY = 130, pt = (i, j) => [MX + (i - j) * A, MY + (i + j) * B], gitter = (x, y) => { const u = (x - MX) / A, v = (y - MY) / B; return [(u + v) / 2, (v - u) / 2]; };
  const LO = -14, HI = 74, N = HI - LO + 1, key = (i, j) => (i - LO) * N + (j - LO), BR = [27, 31, 35, 39], weg = new Set();
  const fluss = (i, j) => (i >= 20 && i < 23 && j >= 20) || (j >= 20 && j < 23 && i >= 20);
  [[14, 27], [7, 31], [14, 35], [7, 39]].forEach(([i0, j]) => { for (let i = i0; i <= 24; i++) weg.add(key(i, j)); });
  [[27, 14], [31, 7], [35, 14], [39, 7]].forEach(([i, j0]) => { for (let j = j0; j <= 24; j++) weg.add(key(i, j)); });
  for (let j = 45; j <= 48; j++) weg.add(key(25, j)); for (let i = 45; i <= 48; i++) weg.add(key(i, 25)); for (let i = -8; i <= 18; i++) weg.add(key(i, 23)); for (let i = -4; i <= 18; i++) weg.add(key(i, 37)); for (let j = -4; j <= 18; j++) weg.add(key(37, j));
  const frei = (i, j) => { if (i < LO || i > HI || j < LO || j > HI) return false; if (weg.has(key(i, j))) return true; if (fluss(i, j)) return false; const m = v => ((v % 6) + 6) % 6 === 0; return m(i) || m(j); };
  const nah = (x, y) => { const [gi, gj] = gitter(x, y); let best = null, bd = 1e9; for (let i = Math.floor(gi) - 5; i <= gi + 5; i++) for (let j = Math.floor(gj) - 5; j <= gj + 5; j++) if (frei(i, j)) { const d = Math.hypot(i + .5 - gi, j + .5 - gj); if (d < bd) { bd = d; best = [i, j]; } } return best; };
  const MEM = new Map();
  function route(a, b) {
    const k = a.x + ',' + a.y + '>' + b.x + ',' + b.y; if (MEM.has(k)) return MEM.get(k);
    const S = nah(a.x, a.y), Z = nah(b.x, b.y); let pts = [[a.x, a.y], [b.x, b.y]];
    if (S && Z) {
      const D = new Map(), V = new Map(), H = [[0, 0, S[0], S[1], -1]], D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; D.set(key(...S) * 5, 0); let ende = null;
      while (H.length) { let m = 0; for (let q = 1; q < H.length; q++) if (H[q][0] < H[m][0]) m = q; const [, g, i, j, r] = H.splice(m, 1)[0], ks = key(i, j) * 5 + r + 1; if (g > (D.get(ks) ?? (r < 0 ? 0 : 1e9)) + 1e-6) continue; if (i === Z[0] && j === Z[1]) { ende = ks; break; }
        D4.forEach(([di, dj], n) => { const u = i + di, v = j + dj; if (!frei(u, v)) return; const c = g + (weg.has(key(u, v)) ? .92 : 1) + (r >= 0 && r !== n ? 1.6 : 0), kn = key(u, v) * 5 + n + 1; if (c < (D.get(kn) ?? 1e9)) { D.set(kn, c); V.set(kn, ks); H.push([c + (Math.abs(u - Z[0]) + Math.abs(v - Z[1])) * .92, c, u, v, n]); } }); }
      if (ende != null) { const L = []; for (let c = ende; c != null; c = V.get(c)) { const z = Math.floor(c / 5); L.unshift(pt(Math.floor(z / N) + LO + .5, z % N + LO + .5)); } pts = [[a.x, a.y], ...L, [b.x, b.y]]; const E = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const p = E[E.length - 1], c = pts[i], n = pts[i + 1]; if (Math.abs((c[0] - p[0]) * (n[1] - c[1]) - (c[1] - p[1]) * (n[0] - c[0])) > 1) E.push(c); } E.push(pts[pts.length - 1]); pts = E; }
    }
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const r = { pts, len, ges: len[len.length - 1] }; MEM.set(k, r); return r;
  }
  const bei = (r, q) => { const l = r.ges * Math.min(1, Math.max(0, q)); let i = 1; while (i < r.len.length - 1 && r.len[i] < l) i++; const [x, y] = r.pts[i - 1], [u, v] = r.pts[i], t = (l - r.len[i - 1]) / ((r.len[i] - r.len[i - 1]) || 1); return [x + (u - x) * t, y + (v - y) * t, u >= x ? 1 : -1]; };
  const pfad = (r, bis = 1, rad = 13) => { let P = r.pts; if (bis < 1) { const l = r.ges * bis; P = r.pts.filter((_, i) => r.len[i] < l); const [x, y] = bei(r, bis); P = [...P, [x, y]]; } if (P.length < 2) return ''; let d = `M${P[0][0]} ${P[0][1]}`; for (let i = 1; i < P.length - 1; i++) { const [a, b] = P[i - 1], [c, e] = P[i], [f, g] = P[i + 1], la = Math.hypot(c - a, e - b) || 1, lb = Math.hypot(f - c, g - e) || 1, ra = Math.min(rad, la / 2), rb = Math.min(rad, lb / 2); d += `L${(c - (c - a) / la * ra).toFixed(1)} ${(e - (e - b) / la * ra).toFixed(1)}Q${c} ${e} ${(c + (f - c) / lb * rb).toFixed(1)} ${(e + (g - e) / lb * rb).toFixed(1)}`; } const z = P[P.length - 1]; return d + `L${z[0].toFixed(1)} ${z[1].toFixed(1)}`; };
  /* eine Strecke aus festen Punkten, zum Beispiel der Fußweg auf einer Baustelle */
  const linie = pts => { const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, len, ges: len[len.length - 1] }; };
  /* dieselbe Strecke in der Gegenrichtung (eine Antwort geht den Weg der Frage zurück) */
  const umgekehrt = r => linie(r.pts.slice().reverse());
  /* ein Stück derselben Strecke, von Anteil q0 bis Anteil q1 (zum Beispiel die Fahrt bis kurz vor die Baustelle und danach der Fußweg) */
  const stueck = (r, q0, q1) => { const a = r.ges * q0, b = r.ges * q1, p0 = bei(r, q0), p1 = bei(r, q1); return linie([[p0[0], p0[1]], ...r.pts.filter((_, i) => r.len[i] > a + .5 && r.len[i] < b - .5), [p1[0], p1[1]]]); };
  return { route, bei, pfad, pt, BR, linie, umgekehrt, stueck };
})();
