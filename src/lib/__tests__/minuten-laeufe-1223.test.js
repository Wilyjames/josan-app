// 23.12 (C2) · compter par tranches = compter minute par minute.
import { describe, it, expect } from "vitest";
import { minutenLaeufe, imFenster } from "../minutenLaeufe1223.js";

let s = 5; const z = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 65536) % n; };
describe("minutenLaeufe", () => {
  it("2000 Schichten tirées au sort, avec minuit et heure sautée ou doublée", () => {
    for (let k = 0; k < 2000; k++) {
      const tage = [new Date(2026, 9, 24), new Date(2026, 9, 25)], gel = []; let t = z(1440), d = tage[0], n = z(1500);
      const sprung = z(3) === 0 ? z(1500) : -1, um = z(2) ? 60 : -60;
      for (let i = 0; i < n; i++) { gel.push({ t, d }); t += 1; if (i === sprung) t = Math.max(0, t + um); if (t >= 1440) { t -= 1440; d = tage[1]; } }
      const v = z(5) ? z(1440) : null, w = z(5) ? z(1441) : null, l = minutenLaeufe(gel);
      const drin = (m) => (v == null || w == null ? true : v <= w ? m >= v && m < w : m >= v || m < w);
      for (const tag of tage) expect(l.filter((x) => x.d === tag).reduce((a, x) => a + imFenster(x.a, x.b, v, w), 0)).toBe(gel.filter((g) => g.d === tag && drin(g.t)).length);
      const ab = z(1500); if (l.some((x) => x.i === ab)) expect(l.filter((x) => x.i >= ab).reduce((a, x) => a + x.b - x.a, 0)).toBe(gel.length - ab);
    }
  });
  it("une minute non entière : null, l'appelant compte une à une ; liste vide : rien", () => { expect(minutenLaeufe([{ t: 1.5, d: null }])).toBe(null); expect(minutenLaeufe([])).toEqual([]); });
});
