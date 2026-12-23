// K11 · 23.12.2026 — Die Antwort des Quality Managers steht mit der Stadt da, nicht erst nach allen Teilen. Ist ihre Lesung langsam oder fällt sie aus, wartet die Stadt nicht auf sie. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { ersteTeile, nochOffen, WIEDER } from "../oeffnen.js";
import { dauerlaufNeu } from "../dauerlauf.js";
import { alleTeile } from "../lauf.js";
import { kontextNeu } from "../kontext.js";
const T0 = Date.UTC(2026, 11, 30, 9), kurz = (l) => l.map((t) => t.name), warte = (ms) => new Promise((r) => setTimeout(r, ms));
/** `files` braucht `dauer(n)` ms beim n-ten Mal; „viel“ ist alles, was erst im zweiten Schritt kommt. */
const stadt = async ({ dauer = () => 1, profil = "qm", zwei = true, faellt = () => false, wer = profil } = {}) => {
  let n = 0; const da = [], t = (name, liefert, braucht, rechne, o = {}) => ({ name, liefert, braucht, tabellen: [], rechne, ...o });
  const teile = [t("d1", ["D1"], [], async () => ({ D1: 1 })), t("kern", ["Z_kern"], [], async () => ({ Z_kern: 1 })), t("viel", ["VIEL"], ["D1"], async () => ({ VIEL: 1 })),
    t("files", ["FILES"], [], async () => { const i = n++; await warte(dauer(i)); if (faellt(i)) throw new Error("Offene Fälle: nicht gelesen"); return { FILES: { qm: [1, 2] } }; }), t("qm", ["QM"], ["FILES"], async (K) => ({ QM: { n: K.FILES.qm.length } })),
    t("rest", ["D2"], ["D1"], async (K) => ({ D2: { qm: K.werte.get("QM") || null, viel: K.werte.get("VIEL") || null } }), { gern: ["QM", "VIEL"] })];
  const t0 = Date.now(), d = dauerlaufNeu({ teile, wiederMs: [], atmen: null, fenster: false, danachMs: 60, inZweiZeiten: () => zwei, kontext: async (alt) => kontextNeu({ alt, jetzt: T0, profil, wer }),
    fertig: (s) => { da.push({ erst: s.erst ? kurz(s.erst) : null, D2: s.K.werte.get("D2"), ms: Date.now() - t0 }); } });
  await d.start(); d.halt(); return { da, gelesen: () => n };
};
describe("die Antwort eines Berufs kommt mit der Stadt", () => {
  it("nur beim Quality Manager, nur beim ersten Öffnen, und nur die zwei Teile, die er dafür braucht", async () => {
    const { teile } = await alleTeile(), ohne = kurz(ersteTeile(teile)), qm = kurz(ersteTeile(teile, true, "qm"));
    expect(qm.filter((n) => !ohne.includes(n)).sort()).toEqual(["files", "qm"]); for (const p of ["chefin", "master", "einsatzleiter", "mitarbeiter", null]) expect(kurz(ersteTeile(teile, true, p)), p).toEqual(ohne);
    expect(kurz(ersteTeile(teile, WIEDER, "qm"))).toEqual(kurz(ersteTeile(teile, WIEDER)));
  });
  it("die erste Lieferung trägt sie schon; am Ende dasselbe wie in einem Durchgang, und die Liste ist einmal gelesen", async () => {
    const a = await stadt(), b = await stadt({ zwei: false }); expect(a.da.map((x) => !!x.erst)).toEqual([true, false]); expect(a.da[0].D2).toEqual({ qm: { n: 2 }, viel: null });
    expect(a.da[1].D2).toEqual(b.da[0].D2); expect(a.gelesen()).toBe(1); expect((await stadt({ profil: "chefin" })).da[0].D2.qm).toBe(null);
    expect((await stadt({ profil: "chefin", wer: "qm" })).da[0].D2.qm).toEqual({ n: 2 });   // liest mit der Sicht der Leitung, ist aber Quality Manager
  });
  it("ist die Lesung langsam, öffnet die Stadt ohne sie und nennt sie als noch offen; sie kommt mit dem Rest", async () => {
    const { da } = await stadt({ dauer: (i) => (i ? 1 : 1500) }); expect(da[0].D2).toEqual({ qm: null, viel: null }); expect(da[0].ms).toBeLessThan(800); expect(da[0].erst).not.toContain("files"); expect(da[0].erst).not.toContain("qm");
    expect(da.at(-1).D2).toEqual({ qm: { n: 2 }, viel: 1 }); expect(nochOffen([{ name: "files", liefert: ["FAELLE"] }], [])).toHaveLength(1);
  });
  it("fällt sie beim ersten Mal aus, öffnet die Stadt trotzdem und der zweite Schritt liest sie noch einmal", async () => {
    const { da, gelesen } = await stadt({ faellt: (i) => i === 0 }); expect(da[0].D2.qm).toBe(null); expect(da.at(-1).D2.qm).toEqual({ n: 2 }); expect(gelesen()).toBe(2);
  });
});
