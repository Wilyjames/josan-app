// Z2, 25.12.2026 (Chef : « Wily muss alle Aufträge können, mit allen Sätzen ») — Finanzen, Rechnungen, Statistik, Kunden, Leistungsnachweise : jede der 20 Weisen führt zu ihrer Karte, mit ihren Werten.
import { it, describe, expect, vi, beforeEach } from "vitest"; import fs from "node:fs"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "assistent:handeln_1221": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
schalterLeserSetzen(() => KARTE); beforeEach(() => schalterLeserSetzen(() => KARTE));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { weisen, weg } = await import("./_banc.js");
const ALLE = (process.env.DATEI ? [process.env.DATEI] : ["weisen.txt", "weisen-neu.txt", "weisen-neu2.txt", "weisen-mehr.txt", "weisen-regler.txt", "weisen-ln.txt", "weisen-knopf.txt", "weisen-rest.txt", "weisen-befund.txt"]).flatMap((d) => weisen(d)), ids = [...new Set(ALLE.map((x) => x.id))];
if (process.env.MESSEN) it("Messung", () => {
  const z = [], je = {}; for (const w of ALLE) { const r = weg(w.satz, w.drole, { unterwegs, bueroBefehl }), da = w.fragt ? /"frage":/u.test(JSON.stringify(r.f || {})) : r.id === w.id, fehlt = w.muss.filter((m) => !r.satz.toLowerCase().includes(m.toLowerCase())); je[w.id] = je[w.id] || [0, 0]; je[w.id][1] += 1; if (da && !fehlt.length) je[w.id][0] += 1; else z.push(`${w.id}\t${da ? "WERT " + fehlt : r.id}\t${w.satz}\t→ ${r.satz}`); }
  fs.writeFileSync(process.env.MESSEN, `${Object.entries(je).map(([k, [a, b]]) => `${k} ${a}/${b}`).join(" · ")}\nSUMME ${Object.values(je).reduce((s, x) => s + x[0], 0)}/${ALLE.length}\n${z.join("\n")}\n`);
}, 600000);
else describe.each(ids)("%s", (id) => {
  const l = ALLE.filter((x) => x.id === id); it("mindestens 20 Weisen", () => expect(l.length).toBeGreaterThanOrEqual(20));
  it.each(l.map((x) => [x.satz, x]))("%s", (_, w) => { const r = weg(w.satz, w.drole, { unterwegs, bueroBefehl }); if (w.fragt) return expect(JSON.stringify(r.f || {})).toMatch(/"frage":/u); expect(r.id, r.satz).toBe(id); for (const m of w.muss) expect(r.satz.toLowerCase()).toContain(m.toLowerCase()); });
});
