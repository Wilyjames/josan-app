// « 4 neue seit … » : ce qui s'ajoute après la première liste entière, nommé avec son heure. Faits inventés.
import { describe, it, expect } from "vitest";
import { RUHE_MS, zuwachsNeu } from "../zuwachs.js";
import { wasLiegtBei } from "../liste.js";

const t0 = Date.parse("2026-12-23T14:00:00Z"), f = (id, regel = "ausfall", o = {}) => ({ id, regel, schwere: "rot", text: "x", ...o });
const liste = (faelle, o = {}) => wasLiegtBei({ profil: "einsatzleiter", jetzt: t0, teile: { FILES: { einsatzleiter: { faelle, ...o } }, FAELLE: { faelle: [], nichtGelesen: [] }, DRAN: { vorgaenge: [], nichtGelesen: [] } } });
const alt = [f("a", "tausch_offen"), f("b", "tausch_offen")], vier = [1, 2, 3, 4].map((i) => f(`ereignis:ausfall:schicht:${i}`));
describe("zuwachs", () => {
  it("la première liste entière est la base ; une liste encore en route ne l'est pas", () => {
    const z = zuwachsNeu(); expect(z.sieh("p", liste([alt[0]], { abgeglichen: false, abgleicht: true }), t0)).toBe(null); expect(z.sieh("p", liste(alt), t0)).toBe(null); expect(z.sieh("p", liste(alt), t0 + 6e4)).toBe(null);
  });
  it("quatre faits de plus : le nombre, l'heure de Berlin, le sujet ; un réglé s'en va ; après une demi-heure, plus rien", () => {
    const z = zuwachsNeu(); z.sieh("p", liste(alt), t0); expect(z.sieh("p", liste([...alt, ...vier]), t0 + 12 * 6e4)).toEqual({ anzahl: 4, text: "4 neue seit 15:12 Uhr: Schichten ohne Besetzung" });
    expect(z.sieh("p", liste([...alt, ...vier.slice(1)]), t0 + 15 * 6e4).anzahl).toBe(3); expect(z.sieh("p", liste([...alt, ...vier]), t0 + 13 * 6e4 + RUHE_MS)).toBe(null); expect(z.sieh("p", liste([...alt, ...vier]), t0 + 14 * 6e4 + RUHE_MS)).toBe(null);
  });
  it("un autre profil a sa propre base", () => { const z = zuwachsNeu(); z.sieh("p", liste(alt), t0); expect(z.sieh("q", liste([...alt, ...vier]), t0)).toBe(null); });
});
