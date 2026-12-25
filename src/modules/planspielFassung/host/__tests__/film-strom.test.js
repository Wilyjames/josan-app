// JUMEAU-1 · 25.12.2026 — le direct du film : chaque ligne neuve part une fois, avec les droits du journal ; éteint, rien n'est lu.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { eigene, filmStromNeu, gesteVon, rechtVon, TAKT_MS } from "../filmStrom.js";

const T0 = Date.UTC(2026, 11, 25, 15, 0), zeile = (id, s, x = {}) => ({ id, ts: new Date(T0 + s * 1000).toISOString(), domaene: "bestaetigung", aktion: "schicht_bestaetigt", akteur: "Person A", rolle: "mitarbeiter", ref: null, details: { baustelle: "Ort 1" }, ...x });
function bank({ profil = "master", an = () => true, quelle, sichtbar = () => true }) {
  let uhr = T0, jobs = [], klingel = null; const post = [], lesen = vi.fn(async (a) => ({ eintraege: quelle(uhr, a), abgeschnitten: false }));
  const s = filmStromNeu({ profil, an, da: () => true, sichtbar, netz: () => true, lesen, jetzt: () => uhr, schicken: (g) => post.push([uhr, g]), horchen: (f) => { klingel = f; return () => { klingel = null; }; }, planen: (f, ms) => { const j = { f, am: uhr + ms }; jobs.push(j); return j; }, abbrechen: (j) => { jobs = jobs.filter((x) => x !== j); } });
  const bis = async (ms) => { const ziel = T0 + ms; for (;;) { jobs.sort((a, b) => a.am - b.am); const j = jobs[0]; if (!j || j.am > ziel) break; jobs.shift(); uhr = Math.max(uhr, j.am); j.f(); for (let i = 0; i < 8; i++) await Promise.resolve(); } uhr = ziel; };
  return { s, post, lesen, bis, klingeln: () => klingel && klingel() };
}
describe("filmStrom", () => {
  it("joue ce qui arrive en moins de 2 s, une seule fois, jamais ce qui était là avant", async () => {
    const alle = [zeile("alt", -30), zeile("a", 3.1), zeile("b", 5)], b = bank({ quelle: (u) => alle.filter((z) => Date.parse(z.ts) <= u) }); b.s.los(); await b.bis(12000);
    expect(b.post.flatMap(([, g]) => g.map((x) => x.id))).toEqual(["a", "b"]); for (const [uhr, g] of b.post) for (const x of g) expect(uhr - x.am).toBeLessThan(2000); b.s.stop();
  });
  it("une sonnette relit tout de suite ; arrêté, plus rien", async () => {
    const b = bank({ quelle: () => [] }); b.s.los(); await b.bis(10); const n = b.lesen.mock.calls.length; b.klingeln(); await b.bis(200); expect(b.lesen.mock.calls.length).toBe(n + 1); b.s.stop(); await b.bis(20000); expect(b.lesen.mock.calls.length).toBe(n + 1);
  });
  it("clé éteinte, page cachée ou profil sans journal : aucune lecture", async () => {
    for (const x of [{ an: () => false }, { sichtbar: () => false }, { profil: "mitarbeiter" }]) { const b = bank({ quelle: () => [zeile("a", 1)], ...x }); b.s.los(); await b.bis(9000); expect(b.lesen).not.toHaveBeenCalled(); expect(b.post).toEqual([]); b.s.stop(); }
  });
  it("une lecture tombée ne perd rien", async () => {
    let n = 0; const b = bank({ quelle: (u) => { if (n++ === 1) throw new Error("Netz"); return [zeile("a", 1)].filter((z) => Date.parse(z.ts) <= u); } }); const w = vi.spyOn(console, "warn").mockImplementation(() => {}); b.s.los(); await b.bis(15000); expect(b.post.flatMap(([, g]) => g.map((x) => x.id))).toEqual(["a"]); w.mockRestore(); b.s.stop();
  });
  it("la geste porte des noms, l'heure et la source, et tait les semis et les démos", () => {
    const g = gesteVon(zeile("a", 0)); expect(g).toMatchObject({ id: "a", am: T0, a: "schicht_bestaetigt", bau: "Ort 1", person: "Person A", von: "mitarbeiter", nach: "einsatzleitung" }); expect(g.was).toBeTruthy(); expect(gesteVon(zeile("x", 0, { demo: true }))).toBe(null); expect(gesteVon({ id: 1 })).toBe(null);
  });
  it("paie, demandes et santé restent fermées : ni nom, ni sorte ; la machine se tait", () => {
    for (const x of [{ domaene: "zeitbefund", aktion: "lohn_freigegeben" }, { domaene: "antraege", aktion: "krankmeldung_eingereicht" }]) { const t = JSON.stringify(gesteVon(zeile("a", 0, { ...x, details: { mitarbeiter: "Person B" }, vorher: "1 200", grund: "krank" }))); expect(t).toContain("Vorgang"); for (const w of ["Person A", "Person B", "krank", "1 200"]) expect(t).not.toContain(w); }
    expect(gesteVon(zeile("a", 0, { details: { person: true } })).person).toBe("Person A");
  });
  it("les domaines de l'administration sont ceux de l'app", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8"), m = /EIGENE_VERLAUF_DOMAENEN=\{([\s\S]*?)\};/.exec(app); for (const [p, l] of Object.entries(eigene)) for (const d of l) { expect(m[1]).toContain(p); expect(m[1]).toContain(d); }
    expect((m[1].match(/^\s*\w+\s*:/gm) || []).length).toBe(Object.keys(eigene).length); expect(rechtVon("master")).toBe("alles"); expect(rechtVon(null)).toBe(null); expect(TAKT_MS).toBeLessThanOrEqual(1500);
  });
});
