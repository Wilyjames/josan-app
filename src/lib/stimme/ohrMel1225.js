// 25.12.2026 — josan:stimme_ohr_1225. Aus dem Ton (16 kHz, mono) die 80 Mel-Werte je 10 ms, genau wie das Modell sie gelernt hat (NeMo : 25 ms Hann, 512 Punkte, Vorbetonung 0,97, Slaney, je Band auf Mittel 0 und Streuung 1).
const TAKT = 16000, N = 512, FENSTER = 400, SCHRITT = 160, BAENDER = 80;
const zuMel = (f) => (f < 1000 ? f * 3 / 200 : 15 + Math.log(f / 1000) / (Math.log(6.4) / 27)), zuHz = (m) => (m < 15 ? m * 200 / 3 : 1000 * Math.exp((m - 15) * (Math.log(6.4) / 27)));
let filter = null, hann = null, dreh = null;
function bauen() {
  hann = new Float32Array(FENSTER); for (let i = 0; i < FENSTER; i++) hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (FENSTER - 1));
  const p = []; for (let i = 0; i < BAENDER + 2; i++) p.push(zuHz(zuMel(TAKT / 2) * i / (BAENDER + 1)));
  filter = []; for (let b = 0; b < BAENDER; b++) { const [l, m, r] = [p[b], p[b + 1], p[b + 2]], g = 2 / (r - l), w = []; let ab = -1; for (let k = 0; k <= N / 2; k++) { const f = k * TAKT / N, x = Math.max(0, Math.min((f - l) / (m - l), (r - f) / (r - m))) * g; if (x > 0) { if (ab < 0) ab = k; w.push(x); } } filter.push([Math.max(0, ab), Float32Array.from(w)]); }
  dreh = []; for (let n = 2; n <= N; n *= 2) { const c = new Float32Array(n / 2), s = new Float32Array(n / 2); for (let i = 0; i < n / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / n); s[i] = -Math.sin(2 * Math.PI * i / n); } dreh.push([n, c, s]); }
}
function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; } }
  for (const [n, c, s] of dreh) { const h = n / 2; for (let i = 0; i < N; i += n) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, x = re[b] * c[k] - im[b] * s[k], y = re[b] * s[k] + im[b] * c[k]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
}
/** → { werte: Float32Array(80 × T, Band für Band), T } */
export function melWerte(ton) {
  if (!filter) bauen();
  const L = ton.length, T = Math.floor(L / SCHRITT) + 1, werte = new Float32Array(BAENDER * T), re = new Float64Array(N), im = new Float64Array(N), v = new Float32Array(L), rand = (N - FENSTER) / 2;
  for (let i = 0; i < L; i++) v[i] = i ? ton[i] - 0.97 * ton[i - 1] : ton[0];
  for (let t = 0; t < T; t++) {
    re.fill(0); im.fill(0); const ab = t * SCHRITT - N / 2 + rand; for (let i = 0; i < FENSTER; i++) { const q = ab + i; if (q >= 0 && q < L) re[rand + i] = v[q] * hann[i]; }
    fft(re, im); for (let b = 0; b < BAENDER; b++) { const [k0, w] = filter[b]; let s = 0; for (let k = 0; k < w.length; k++) { const a = re[k0 + k], c = im[k0 + k]; s += w[k] * (a * a + c * c); } werte[b * T + t] = Math.log(s + 5.960464477539063e-8); }
  }
  for (let b = 0; b < BAENDER; b++) { let m = 0, q = 0; for (let t = 0; t < T; t++) m += werte[b * T + t]; m /= T; for (let t = 0; t < T; t++) q += (werte[b * T + t] - m) ** 2; const s = Math.sqrt(q / Math.max(1, T - 1)) + 1e-5; for (let t = 0; t < T; t++) werte[b * T + t] = (werte[b * T + t] - m) / s; }
  return { werte, T };
}
