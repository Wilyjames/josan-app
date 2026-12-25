// JUMEAU-1 (24.12.2026) · la ville ↔ l'app pour les boutons « lösen » : la forme des identifiants, l'aller, l'appui, le retour. Rien d'écrit.
import { describe, it, expect, vi } from "vitest";
import { loesenForm, teil } from "../../direkt/bauer/loesen.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { empfangNeu, loesenAnschliessen, AN_MARKE } from "../empfang.js";
import { KANAL } from "../../../../lib/zwilling/loesen/vertrag.js";

const W = { drole: "kraftstoff", name: "Test", jetzt: new Date() }, D = [{ id: "anfrage:1", namen: ["Probe Eins"] }, { id: "anfrage:2", namen: ["Probe Zwei"] }];
const ruf = (E, d) => { const l = []; return E({ kanal: KANAL, v: 1, ...d }, (m) => l.push(m)).then(() => l); };

describe("Die Stadt löst · die Post", () => {
  it("nur offene Dinge bekommen ihre Kennung, mit den Personen dahinter", () => {
    expect(loesenForm({ o: [{ z: "x" }, { z: "ok" }, { z: "w" }, { z: "x" }] }, [[{ o: { id: "anfrage:1", links: ["mitarbeiter:m1", "baustelle:b"] } }], [{ o: { id: "a" } }], [{ o: { id: "ln:1", links: [{ id: "schicht:1" }] } }, { o: { id: "ln:2" } }], []])).toMatchObject({ i: { 0: "anfrage:1", 2: ["ln:1", "ln:2"] }, p: { 0: ["m1"] } });
  });
  it("Schalter aus : der Teil liefert leer, nicht nichts ; sonst sagt die Stadt « nicht gelesen » und legt ihre Lesung nicht mehr ab", async () => {
    schalterLeserSetzen(() => ({})); const r = await teil.rechne({ D1: { o: [] }, DINGE: [] }); for (const w of teil.liefert) expect(r[w]).not.toBe(undefined); expect(r.Z_loesen).toBe(null); schalterLeserSetzen(null);
  });
  it("fragen : die Knöpfe sofort, danach wer schon erinnert hat", async () => {
    const E = empfangNeu({ wer: () => W, darf: () => true, erinnert: async (u, l) => ({ [l[0]]: { wort: "erinnert, 23:12" } }) }), l = await ruf(E, { art: "loesung-lesen", nr: 1, ursache: "beleg", dinge: D });
    expect(l.map((m) => m.art)).toEqual(["loesung-knoepfe", "loesung-schon"]); expect(l[0].knoepfe[0]).toMatchObject({ id: "beleg-erinnern", knopf: "2 Personen jetzt erinnern", haupt: true }); expect(l[0].zeilen["anfrage:2"][0].kurz).toBe("Erinnern"); expect(l[1].schon["anfrage:1"].wort).toBe("erinnert, 23:12");
  });
  it("drücken, dann zurück : die Seite sieht nur, dass es einen Weg zurück gibt ; zweimal zurück geht nicht", async () => {
    const zur = []; const E = empfangNeu({ wer: () => W, darf: () => true, tun: async (x) => ({ ok: true, getan: x.dinge.map((d) => d.id), nicht: [], text: "2 Personen erinnert, 23:12", namen: ["a"], zurueck: { porte: "p", args: { geheim: 1 } } }), zurueck: async (z, g) => { zur.push([z, g]); return { ok: true, getan: g, nicht: [], text: "zurück" }; } });
    const [r] = await ruf(E, { art: "loesung-tun", nr: 7, ursache: "beleg", loesung: "beleg-erinnern", dinge: D }); expect(r).toMatchObject({ art: "loesung-stand", nr: "7", ok: true, zurueck: true }); expect(JSON.stringify(r)).not.toContain("geheim");
    expect((await ruf(E, { art: "loesung-zurueck", nr: 8, von: 7 }))[0]).toMatchObject({ zurueckgenommen: true, ok: true }); expect(zur[0][0].args.geheim).toBe(1); expect((await ruf(E, { art: "loesung-zurueck", nr: 9, von: 7 }))[0].ok).toBe(false);
  });
  it("still nachgelesen, ob es noch zurückgeht : Nein mit Grund, sonst bleibt der Knopf ; nichts wird dabei zurückgenommen", async () => {
    let zu = null, weg = 0; const E = empfangNeu({ wer: () => W, darf: () => true, tun: async (x) => ({ ok: true, getan: x.dinge.map((d) => d.id), nicht: [], text: "frei", namen: [], zurueck: { porte: "p", args: { a: 1 } } }), zurueck: async (z, g) => { weg++; return { ok: true, getan: g, nicht: [], text: "" }; }, kann: async (z) => { expect(z.args.a).toBe(1); return zu ? { geht: false, text: zu } : { geht: true }; } });
    await ruf(E, { art: "loesung-tun", nr: 7, ursache: "beleg", loesung: "beleg-erinnern", dinge: D }); const frag = async (von = 7) => (await ruf(E, { art: "loesung-zurueck-geht", nr: 8, von }))[0]; expect(await frag()).toMatchObject({ art: "loesung-zurueck-geht", nr: "8", geht: true });
    zu = "Der Beleg ist da."; expect(await frag()).toMatchObject({ geht: false, text: "Der Beleg ist da." }); expect(await frag(99)).toMatchObject({ geht: true }); expect(weg).toBe(0);
  });
  it("ohne Recht auf den Zwilling, fremde Fassung, unbekannte Ursache : nichts läuft", async () => {
    let n = 0; const tun = async () => { n++; return {}; }; for (const [E, d] of [[empfangNeu({ wer: () => W, darf: () => false, tun }), {}], [empfangNeu({ wer: () => W, darf: () => true, tun }), { v: 9 }], [empfangNeu({ wer: () => W, darf: () => true, tun }), { ursache: "constructor" }]])
      expect((await ruf(E, { art: "loesung-tun", nr: 1, ursache: "beleg", loesung: "beleg-erinnern", dinge: D, ...d }))[0].ok).toBe(false); expect(n).toBe(0);
  });
  it("ein fremdes Fenster wird nicht gehört ; die Marke steht nur, solange der Schirm da ist", () => {
    const M = new Map(), H = [], seite = { location: { pathname: "/planspiel-fassung/direkt.html" }, postMessage: (m) => aus.push(m) }, aus = [], rief = [];
    const F = { location: { origin: "https://a" }, sessionStorage: { getItem: (k) => M.get(k) ?? null, setItem: (k, v) => M.set(k, v), removeItem: (k) => M.delete(k) }, addEventListener: (a, f) => H.push(f), removeEventListener: () => H.pop(), document: { querySelectorAll: () => [{ contentWindow: seite }] } };
    const ab = loesenAnschliessen({ fenster: F, annehmen: async (d) => { rief.push(d.nr); } }); expect(M.get(AN_MARKE)).toBe("1"); const e = (x) => H[0]({ data: { kanal: KANAL, art: "loesung-tun", nr: 1 }, origin: "https://a", source: seite, ...x });
    e({ source: {} }); e({ origin: "https://b" }); expect(rief).toEqual([]); e({}); expect(rief).toEqual([1]); ab(); expect(H).toHaveLength(0); expect(M.has(AN_MARKE)).toBe(false);
  });
  it("die Stadt lädt sich neu, während die App nachliest : der Beweis kommt auch bei der neuen Seite an", () => {
    const H = [], neu = () => { const l = []; return { l, location: { pathname: "/planspiel-fassung/stadt.html" }, postMessage: (m) => l.push(m.art) }; }, alt = neu(), jetzt = neu(), sags = [];
    const F = { location: { origin: "https://a" }, sessionStorage: null, addEventListener: (a, f) => H.push(f), removeEventListener: () => H.pop(), document: { querySelectorAll: () => [{ contentWindow: alt }, { contentWindow: jetzt }] } };
    loesenAnschliessen({ fenster: F, annehmen: async (d, sag) => { sags.push(sag); } }); const e = (source, art) => H[0]({ data: { kanal: KANAL, art, nr: 1 }, origin: "https://a", source });
    e(alt, "loesung-tun"); sags[0]({ art: "loesung-stand" }); expect([alt.l, jetzt.l]).toEqual([["loesung-stand"], []]); e(jetzt, "loesung-nachlesen"); sags[0]({ art: "loesung-beweis" }); expect(jetzt.l).toEqual(["loesung-beweis"]);
  });
  it("die Knöpfe kommen einmal, wenn gelesen ist, was hier geht ; dauert das Lesen, erst alle, dann neu gebaut ; „schon erinnert“ immer zuletzt", async () => {
    const dauert = (ms) => async () => { await new Promise((r) => { setTimeout(r, ms); }); return true; }, arten = async (o) => (await ruf(empfangNeu({ wer: () => W, darf: () => true, erinnert: async (u, l) => ({ [l[0]]: { wort: "x" } }), ...o }), { art: "loesung-lesen", nr: 1, ursache: "beleg", dinge: D })).map((m) => m.art);
    expect(await arten({ wissen: dauert(20) })).toEqual(["loesung-knoepfe", "loesung-schon"]); expect(await arten({ wissen: dauert(60), geduld: 5 })).toEqual(["loesung-knoepfe", "loesung-knoepfe", "loesung-schon"]);
    expect(await arten({ wissen: async () => { throw new Error("x"); } })).toEqual(["loesung-knoepfe", "loesung-schon"]);
  });
  it("die Zeile der Stadt nennt ihre Meldungen und den Tag der Schicht ; eine Frist ist kein Tag", () => {
    const f = loesenForm({ o: [{ z: "x" }, { z: "w" }, { z: "w" }] }, [[{ o: { id: "signal:1", auch: ["signal:1", "signal:2"], links: ["schicht:2026-12-28:3-1"] } }], [{ o: { id: "signal:3", frist: "2026-12-30", links: ["schicht:2026-12-28:3-1", "schicht:2026-12-28:3-2"] } }], [{ o: { id: "schicht:2026-12-28:0-6" } }]]);
    expect(f.a).toEqual({ "signal:1": ["signal:1", "signal:2"] }); expect(f.t).toEqual({ 0: "2026-12-29", 2: "2027-01-03" });
  });
  it("eine lange Karte : die Seite hört alle 20 Sekunden, dass es läuft ; ein Ziel kommt als Adresse, ein fremdes nicht", async () => {
    vi.useFakeTimers(); try { let los; const E = empfangNeu({ wer: () => W, darf: () => true, tun: () => new Promise((r) => { los = r; }) }), l = []; const p = E({ kanal: KANAL, v: 1, art: "loesung-tun", nr: 1, ursache: "beleg", loesung: "x", dinge: D }, (m) => l.push(m));
      await vi.advanceTimersByTimeAsync(45000); expect(l.map((m) => m.art)).toEqual(["loesung-laeuft", "loesung-laeuft"]); los({ ok: false, getan: [], nicht: [], text: "Als Nächstes", namen: [], oeffnen: { text: "Im Lohn ansehen", view: "lohnauto", lohnSeg: "pruefung" } }); await p; await vi.advanceTimersByTimeAsync(60000);
      expect(l).toHaveLength(3); expect(l[2].oeffnen).toMatchObject({ text: "Im Lohn ansehen", seg: "pruefung" }); expect(l[2].oeffnen.pfad).toMatch(/^\//); } finally { vi.useRealTimers(); }
  });
});
