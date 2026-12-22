// ============================================================
//  PLANSPIEL · TEMPO 1222 (planspiel:tempo_1222) — l'hôte : clé AUS = rien ; l'accesseur ; la semaine en cours ; le seul geste.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { TEMPO_SCHALTER, tempoAn, tempoAnlegen, tempoNeuMerken, felderFuer, tagFuer, tempoRechnen } from "../tempo1222.js";

const HEUTE = "2026-12-23";
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const zeilen = Array.from({ length: 20 }, (_, i) => plus("2026-12-21", -7 * (20 - i))).flatMap((montag) => [100, 98, 95, 92, 80].map((stunden, i) => ({ montag, glied: i + 1, stunden })));
const block = (titel, tage) => ({ titles: Array.from({ length: 7 }, (_, i) => (tage.includes(i) ? titel : "")), days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: tage.includes(i) ? "07:00-15:30" : "", sid: `s-${i}` })), pers: [{ perDay: Array.from({ length: 7 }, (_, t) => (tage.includes(t) ? { gemeldet: "Anna Muster", funktion: "150" } : { funktion: "", gemeldet: "" })) }] });
const q = (darf = true) => ({ soll: { soll: [{ ziel: "gesamt", wert: 0.95, einheit: "anteil" }], darf_regeln: darf }, leitstand: { weeks: [{ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [block("Nordring (erfunden)", [0, 2, 3])] }], historie: { zeilen }, projekte: [], soll: { soll: [{ ziel: "gesamt", wert: 0.95, einheit: "anteil" }] } } });
afterEach(() => schalterLeserSetzen(null));

describe("la clé", () => {
  it("AUS (absente, « aus », illisible) : PL_APP d'hier, aucun champ ; AN : des champs non énumérables", () => {
    expect(TEMPO_SCHALTER).toBe("planspiel:tempo_1222");
    for (const k of [{}, { [TEMPO_SCHALTER]: "aus" }]) { schalterLeserSetzen(() => k); expect(tempoAn()).toBe(false); }
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(tempoAn()).toBe(false);
    const aus = { _q: q() }; tempoAnlegen(aus, { an: () => false }); tempoNeuMerken(aus, ["chefin"], vi.fn()); expect(Reflect.ownKeys(aus)).toEqual(["_q"]);
    schalterLeserSetzen(() => ({ [TEMPO_SCHALTER]: "an" })); expect(tempoAn()).toBe(true);
    const an = { _q: q(), _heute: HEUTE }; tempoAnlegen(an); expect("tempo" in an).toBe(true); expect(Object.keys(an)).toEqual(["_q", "_heute"]);
  });
});

describe("le modèle", () => {
  it("les positions : 12 en arrière, 4 en avant avec le Zeitregler ; sans lui la semaine en cours seule", () => {
    const f = felderFuer(HEUTE, true); expect([f.length, f[0].n, f[16].n, f[12].montag, f[12].art]).toEqual([17, -12, 4, "2026-12-21", "jetzt"]); expect(felderFuer(HEUTE, false).map((x) => x.n)).toEqual([0]);
  });
  it("rien lu → gelesen: false (jamais des zéros) ; la semaine en cours garde aujourd'hui et la suite par le plan", () => {
    expect(tempoRechnen(null, { heute: HEUTE })).toEqual({ gelesen: false }); expect(tempoRechnen(q(), { heute: "" })).toEqual({ gelesen: false });
    const m = tempoRechnen(q(), { heute: HEUTE, mitZeit: true });
    expect(m.gelesen).toBe(true); expect(m.tag).toBe(HEUTE); expect(m.spiel.tage.map((t) => t.schichten)).toEqual([1, 0, 1, 1, 0, 0, 0]);
    expect(m.spiel.tage[3].je[1]).toBeGreaterThan(0); expect(m.spiel.tage[3].je[4]).toBe(null); expect(m.band.wochen).toHaveLength(17); expect(JSON.stringify(m)).not.toContain("Muster");
  });
  it("une autre semaine : lecture seule, aucun droit de régler ; un jour hors de la semaine n'est pas pris", () => {
    const m = tempoRechnen(q(), { heute: HEUTE, zeit: { jetzt: false, wert: "w:-2" }, darf: true, mitZeit: true });
    expect([m.art, m.jetzt, m.darfSoll, m.montag]).toEqual(["vergangenheit", false, false, "2026-12-07"]);
    const s = { montag: "2026-12-21", tage: [{ iso: "2026-12-21", schichten: 0 }, { iso: "2026-12-22", schichten: 2 }] };
    expect([tagFuer(s, "2026-12-21", "2027-01-01"), tagFuer(s, "2020-01-01", "2027-01-01"), tagFuer(s, null, "2026-12-21")]).toEqual(["2026-12-21", "2026-12-22", "2026-12-21"]);
  });
});

describe("« Übernehmen » : le seul geste", () => {
  const bauen = (qq, zeit = null) => { const sollSetzen = vi.fn(async () => ({ ok: true })), neu = vi.fn(async () => {}); const app = { _q: qq, _heute: HEUTE, zeit }; tempoAnlegen(app, { an: () => true, porten: { sollSetzen } }); tempoNeuMerken(app, ["chefin", null], neu); return { app, sollSetzen, neu }; };
  it("Leitung en « Jetzt » : une seule écriture par la porte existante (double clic compris), puis relecture", async () => {
    const { app, sollSetzen, neu } = bauen(q()); const v = app.tempo.schleife.vorschlag; expect(v.wert).toBe(0.8);
    const [a, b] = await Promise.all([app.tempoSoll(), app.tempoSoll()]);
    expect(a).toEqual({ fehler: false, text: "Gesamt-Soll gespeichert." }); expect(b).toBe(a); expect(sollSetzen).toHaveBeenCalledTimes(1);
    expect(sollSetzen.mock.calls[0][0]).toEqual({ ziel: "gesamt", geste: "ersetzen", wert: 0.8, einheit: "anteil", abgeleitet: { wert: 0.8, quelle: "historie" } }); expect(neu).toHaveBeenCalledTimes(1);
  });
  it("sans droit, ou hors « Jetzt » : rien n'est envoyé ; un refus du serveur est dit", async () => {
    for (const x of [bauen(q(false)), bauen(q(), { jetzt: false, wert: "w:-1" })]) { expect((await x.app.tempoSoll()).fehler).toBe(true); expect(x.sollSetzen).not.toHaveBeenCalled(); }
    const r = bauen(q()); r.sollSetzen.mockResolvedValue({ fehler: true, code: "42501" }); const a = await r.app.tempoSoll(); expect(a.fehler).toBe(true); expect(a.text.length).toBeGreaterThan(5); expect(r.neu).not.toHaveBeenCalled();
  });
});
