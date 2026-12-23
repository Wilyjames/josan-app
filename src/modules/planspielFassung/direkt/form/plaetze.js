// Die Plätze der Stadt: Baustellen im Südviertel, Personen im Ring um das Haus Mitarbeiter (Werkstatt: bauer/bauen.mjs). Rein.
// Zuerst die Plätze des Entwurfs; erst wenn sie nicht reichen, rückt alles enger zusammen. Niemand bleibt ohne Platz.
const PL = [[1221, 1080], [1378, 1080], [1273, 1100], [1326, 1100], [1247, 1060], [1352, 1065], [1300, 1146], [1238, 1160], [1362, 1160], [1300, 1184]]
const kandidaten = () => {
  const k = []
  for (let i = 34; i <= 52; i += 0.5) for (let j = 34; j <= 52; j += 0.5) { const x = 1300 + 26 * (i - j), y = 130 + 13 * (i + j); if (y < 1108 || y > 1372 || Math.abs(x - 1300) / 330 + Math.abs(y - 1220) / 176 > 1) continue; k.push([x, y, Math.hypot(x - 1300, (y - 1210) * 1.7)]) }
  return k.sort((a, b) => a[2] - b[2])
}
/** Setzt x und y an jede Baustelle: zuerst die der Woche (meiste Stunden vorn), dann die ruhenden. */
export function baustellenSetzen(bs) {
  const kand = kandidaten(), fern = []
  const frei = (x, y, f) => !fern.some(([a, b, r]) => Math.hypot(x - a, (y - b) * 1.55) < r * f)
  const setzen = (nr, eigen) => {
    let k = 0
    for (const f of [1, 0.8, 0.6, 0.4, 0.2]) for (const [x, y] of kand) { if (k >= nr.length) return; if (!frei(x, y, f)) continue; const b = bs[nr[k++]]; b.x = Math.round(x); b.y = Math.round(y); fern.push([x, y, eigen]) }
    for (; k < nr.length; k++) { const [x, y] = kand[k % kand.length]; bs[nr[k]].x = Math.round(x); bs[nr[k]].y = Math.round(y) }
  }
  const akt = bs.map((b, i) => i).filter((i) => bs[i].j).sort((a, b) => bs[b].std - bs[a].std)
  akt.slice(0, PL.length).forEach((i, k) => { [bs[i].x, bs[i].y] = PL[k]; fern.push([...PL[k], 40]) }); fern.push([1300, 1236, 52])
  setzen(akt.slice(PL.length), 40)
  setzen(bs.map((b, i) => i).filter((i) => !bs[i].j).sort((a, b) => bs[b].kw.localeCompare(bs[a].kw) || bs[b].std - bs[a].std), 29)
  return bs
}
/** Setzt x und y an jede Person: wer heute arbeitet (h, b), steht auf seiner Baustelle, sonst im Ring. */
export function personenSetzen(ma, bs) {
  const RI = [], hier = {}
  for (const [rx, ry, n] of [[126, 62, 44], [150, 75, 54], [174, 88, 62]]) for (let k = 0; k < n; k++) { const w = k / n * 6.2832 + 0.12, x = 1300 + rx * Math.cos(w), y = 949 + ry * Math.sin(w); if (Math.abs(x - 1300) < 58 && y < 958) continue; if (Math.abs(x - 1300) < 12) continue; RI.push([x, y]) }
  ma.map((m, i) => i).filter((i) => !ma[i].h).sort((a, b) => (ma[a].st === 'abwesend') - (ma[b].st === 'abwesend') || ma[a].z.localeCompare(ma[b].z)).forEach((i, k) => { const [x, y] = RI[k % RI.length]; ma[i].x = Math.round(x); ma[i].y = Math.round(y) })
  for (const m of ma) { if (!m.h) continue; const b = bs[m.b], k = hier[m.b] = (hier[m.b] ?? -1) + 1; m.x = Math.round(b.x - 20 + (k % 5) * 10 + (Math.floor(k / 5) % 2) * 5); m.y = Math.round(b.y + 16 + Math.floor(k / 5) * 7) }
  return ma
}
