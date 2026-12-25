// JUMEAU-1 · 25.12.2026 — le direct du film : lu quand ça sonne, jamais en boucle ; chaque ligne part une fois.
import { describe, expect, it, vi } from "vitest";
import { filmStromNeu, gesteVon, OHNE_SIGNAL_MS } from "../filmStrom.js";

const T0 = Date.UTC(2026, 11, 25, 15, 0), zeile = (id, s, x = {}) => ({ id, ts: new Date(T0 + s * 1000).toISOString(), domaene: "bestaetigung", aktion: "schicht_bestaetigt", akteur: "Person A", rolle: "mitarbeiter", ref: null, details: { baustelle: "Ort 1" }, ...x });
function bank({ an = () => true, quelle, dok = null, signal = true }) {
  let uhr = T0, jobs = [], coup = null, echt = null; const post = [], lesen = vi.fn(async (a) => ({ eintraege: quelle(uhr, a), abgeschnitten: false })), ab = vi.fn();
  const s = filmStromNeu({ profil: "master", an, dok, netz: () => true, quelle: { da: () => true, lesen }, jetzt: () => uhr, schicken: (g) => post.push([uhr, g]), klingeln: (ruf, sig) => { coup = ruf; echt = sig; return ab; }, planen: (f, ms) => { const j = { f, am: uhr + ms }; jobs.push(j); return j; }, abbrechen: (j) => { jobs = jobs.filter((x) => x !== j); } });
  const bis = async (ms) => { const ziel = T0 + ms; for (;;) { jobs.sort((a, b) => a.am - b.am); const j = jobs[0]; if (!j || j.am > ziel) break; jobs.shift(); uhr = Math.max(uhr, j.am); j.f(); for (let i = 0; i < 8; i++) await Promise.resolve(); } uhr = ziel; };
  return { s, post, lesen, bis, ab, klingeln: () => { if (coup) { if (signal) echt(); coup(); } }, laeutet: () => !!coup };
}
describe("filmStrom", () => {
  it("avec le signal du serveur : lu à chaque coup, joué une seule fois, jamais ce qui était là avant ; sans coup, aucune lecture", async () => {
    const alle = [zeile("alt", -30), zeile("a", 3), zeile("b", 5)], b = bank({ quelle: (u) => alle.filter((z) => Date.parse(z.ts) <= u) }); b.s.los(); await b.bis(3000); expect(b.lesen).not.toHaveBeenCalled(); b.klingeln(); await b.bis(5000); b.klingeln(); await b.bis(60000);
    expect(b.post.flatMap(([, g]) => g.map((x) => x.id))).toEqual(["a", "b"]); for (const [uhr, g] of b.post) for (const x of g) expect(uhr - x.am).toBeLessThan(2000); expect(b.lesen).toHaveBeenCalledTimes(2); b.s.stop(); expect(b.ab).toHaveBeenCalled(); b.klingeln(); await b.bis(90000); expect(b.lesen).toHaveBeenCalledTimes(2);
  });
  it("sans signal : au plus une lecture toutes les 15 s, et le dernier coup n'est pas perdu", async () => {
    const b = bank({ quelle: (u) => [zeile("a", 29)].filter((z) => Date.parse(z.ts) <= u), signal: false }); b.s.los(); for (let ms = 0; ms < 30000; ms += 500) { b.klingeln(); await b.bis(ms); } await b.bis(50000);
    expect(OHNE_SIGNAL_MS).toBe(15000); expect(b.lesen.mock.calls.length).toBeLessThanOrEqual(3); expect(b.post.flatMap(([, g]) => g.map((x) => x.id))).toEqual(["a"]); b.s.stop();
  });
  it("ville cachée : aucune lecture ; au retour une seule. Clé éteinte : pas même une sonnette", async () => {
    let hoer = null; const dok = { hidden: true, addEventListener: (_, f) => { hoer = f; }, removeEventListener: () => {} }, b = bank({ quelle: () => [], dok }); b.s.los(); b.klingeln(); b.klingeln(); await b.bis(60000); expect(b.lesen).not.toHaveBeenCalled(); dok.hidden = false; hoer(); await b.bis(60100); expect(b.lesen).toHaveBeenCalledTimes(1); b.s.stop();
    const c = bank({ quelle: () => [], an: () => false }); c.s.los(); expect(c.laeutet()).toBe(false);
  });
  it("une lecture tombée ne perd rien", async () => {
    let n = 0; const b = bank({ quelle: (u) => { if (n++ === 0) throw new Error("Netz"); return [zeile("a", 1)].filter((z) => Date.parse(z.ts) <= u); } }), w = vi.spyOn(console, "warn").mockImplementation(() => {}); b.s.los(); await b.bis(1500); b.klingeln(); await b.bis(40000); expect(b.post.flatMap(([, g]) => g.map((x) => x.id))).toEqual(["a"]); w.mockRestore(); b.s.stop();
  });
  it("la geste porte des noms, l'heure et la source, et tait les semis et les démos", () => {
    const g = gesteVon(zeile("a", 0)); expect(g).toMatchObject({ id: "a", am: T0, a: "schicht_bestaetigt", bau: "Ort 1", person: "Person A", von: "mitarbeiter", nach: "einsatzleitung" }); expect(g.was).toBeTruthy(); expect(gesteVon(zeile("x", 0, { demo: true }))).toBe(null); expect(gesteVon({ id: 1 })).toBe(null);
  });
  it("paie, demandes et santé restent fermées : ni nom, ni sorte ; la machine se tait", () => {
    for (const x of [{ domaene: "zeitbefund", aktion: "lohn_freigegeben" }, { domaene: "antraege", aktion: "krankmeldung_eingereicht" }]) { const t = JSON.stringify(gesteVon(zeile("a", 0, { ...x, details: { mitarbeiter: "Person B" }, vorher: "1 200", grund: "krank" }))); expect(t).toContain("Vorgang"); for (const w of ["Person A", "Person B", "krank", "1 200"]) expect(t).not.toContain(w); }
    expect(gesteVon(zeile("a", 0, { details: { person: true } })).person).toBe("Person A");
    expect(gesteVon(zeile("s", 0, { domaene: "einsatzsteuerung", aktion: "ma_status_gemeldet", ref: "21.12-27.12.26:0:2:x", nachher: "Feierabend" }))).toMatchObject({ was: "Feierabend gemeldet", nach: "baustelle", nachher: "" });
  });
  it("ce que le serveur fait seul (20261224021100) : part du Zwilling, avec le nombre, sans personne", () => {
    const z = (aktion, akteur = "System") => gesteVon(zeile("v", 0, { domaene: "system", aktion, akteur, rolle: "system", nachher: "3", details: { anzahl: 3, arten: { x: 3 } } }));
    expect(z("server_hinweise")).toMatchObject({ von: "zwilling", nach: "signale", wer: "System", rolle: "", person: "", nachher: "" }); expect(z("server_hinweise").was).toMatch(/: 3$/);
    expect(z("server_auftraege", "Zwilling")).toMatchObject({ von: "zwilling", nach: "zwilling", wer: "Zwilling" }); expect(z("server_sicherung").nach).toBe("administrator");
  });
});
