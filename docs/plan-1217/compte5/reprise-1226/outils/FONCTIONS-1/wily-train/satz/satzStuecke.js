// WILY · DER SATZLESER : SATZ → WORTSTÜCKE (wie beim Üben : Unigram, bester Weg nach Wahrscheinlichkeit). PUR, kein Lookbehind.
export function stueckeKarte({ p, s }) { const m = new Map(); let lang = 1; p.forEach((x, i) => { if (i > 3) { m.set(x, i); if (x.length > lang) lang = x.length; } }); return { m, s, lang, fremd: Math.min(...s) - 10 }; }
export function stuecke(satz, K, hoechstens = 62) {
  const t = `▁${String(satz).toLowerCase().normalize("NFKC").replace(/\s+/gu, " ").trim().replace(/ /gu, "▁")}`, z = Array.from(t), n = z.length; if (n < 2) return [3];
  const best = new Float64Array(n + 1).fill(-Infinity), von = new Int32Array(n + 1), id = new Int32Array(n + 1); best[0] = 0;
  for (let i = 0; i < n; i++) { if (best[i] === -Infinity) continue; let w = ""; for (let j = i; j < n && j - i < K.lang; j++) { w += z[j]; const k = K.m.get(w); if (k !== undefined) { const b = best[i] + K.s[k]; if (b > best[j + 1]) { best[j + 1] = b; von[j + 1] = i; id[j + 1] = k; } } } if (best[i] + K.fremd > best[i + 1]) { best[i + 1] = best[i] + K.fremd; von[i + 1] = i; id[i + 1] = 3; } }
  const aus = []; for (let i = n; i > 0; i = von[i]) if (!(id[i] === 3 && aus.at(-1) === 3)) aus.push(id[i]); return aus.reverse().slice(0, hoechstens);
}
