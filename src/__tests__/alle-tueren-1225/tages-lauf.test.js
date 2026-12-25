// FONCTIONS-1 (25.12.2026) — le travail du jour de la Leitung part sur n'importe quel écran : une fois par jour, vrai monde, clés lues. Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { tagesLauf, heuteFestzuhalten, _tagesLaufLeeren, _SCHRITTE, VERSUCHE } from "../../modules/zwillingRegler/leitstand/tagesLauf1225.js";
import { tagesLaufTakt, TAGES_START_MS, TAGES_TAKT_MS } from "../../modules/zwillingRegler/q2/vorausNachholen1223.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { V_WEEKS } from "../../modules/zwillingRegler/__tests__/browser/f5b-szenen-messung.js";

const welt = (o = {}) => { const schritte = { a: vi.fn(async () => true), b: vi.fn(async () => true) };
  return { schalter: () => true, darf: () => true, wer: () => ({ drole: "chefin" }), tag: () => "2026-12-25", echt: async () => true, schritte, ...o }; };
beforeEach(() => _tagesLaufLeeren());

describe("tagesLauf", () => {
  it("chaque pas une fois par jour ; le lendemain, de nouveau", async () => {
    const w = welt(); expect(await tagesLauf(() => 1, w)).toEqual(["a", "b"]); expect(await tagesLauf(() => 1, w)).toBeNull(); expect(w.schritte.a).toHaveBeenCalledTimes(1);
    expect(await tagesLauf(() => 1, { ...w, tag: () => "2026-12-26" })).toEqual(["a", "b"]);
  });
  it("clé éteinte, carte pas lue, autre poste, personne, monde de démonstration ou non lu : rien ne part", async () => {
    for (const o of [{ schalter: () => false }, { darf: () => false }, { wer: () => ({ drole: "lohn" }) }, { wer: () => null }, { echt: async () => false }, { echt: async () => null }]) { const w = welt(o); expect(await tagesLauf(() => 1, w)).toBeNull(); expect(w.schritte.a).not.toHaveBeenCalled(); }
  });
  it("un pas qui tombe ou qui attend n'arrête pas l'autre, revient au passage suivant, trois fois au plus", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {}); const w = welt(); w.schritte.a = vi.fn(async () => { throw new Error("503"); });
    expect(await tagesLauf(() => 1, w)).toEqual(["b"]); for (let i = 0; i < 4; i += 1) await tagesLauf(() => 1, w);
    expect(w.schritte.a).toHaveBeenCalledTimes(VERSUCHE); expect(w.schritte.b).toHaveBeenCalledTimes(1); warn.mockRestore();
  });
  it("deux passages en même temps : un seul travaille", async () => { const w = welt(); const [x, y] = await Promise.all([tagesLauf(() => 1, w), tagesLauf(() => 1, w)]); expect([x, y]).toContain(null); expect(w.schritte.a).toHaveBeenCalledTimes(1); });
});

describe("la Vorhersage de la semaine", () => {   // plan inventé : semaines du 07.12. et du 14.12.
  const montage = (heute, vorhersagen = []) => heuteFestzuhalten({ vorhersagen, weeks: V_WEEKS, heute }).map((v) => v.montag);
  afterEach(() => { _readFromFuerBank(null); });
  it("la semaine qui court chaque jour ; la suivante seulement à partir du vendredi ; jamais deux fois", () => {
    expect(montage("2026-12-10")).toEqual(["2026-12-07"]); expect(montage("2026-12-11")).toEqual(["2026-12-07", "2026-12-14"]);
    expect(montage("2026-12-13", [{ montag: "2026-12-07", stunden: 1 }])).toEqual(["2026-12-14"]);
  });
  it("posée au nom du Zwilling ; plan absent ou Vorhersagen non lues : elle attend", async () => {
    _readFromFuerBank({ "zwilling:modul_verhalten_1213": "an" }); const t = { vorhersagenLesen: vi.fn(async () => []), festhalten: vi.fn(async () => ({})) };
    expect(await _SCHRITTE.vorhersage({ heute: "2026-12-10", q: { weeks: [] } }, t)).toBe(false); expect(t.vorhersagenLesen).not.toHaveBeenCalled();
    expect(await _SCHRITTE.vorhersage({ heute: "2026-12-10", q: { weeks: V_WEEKS } }, { ...t, vorhersagenLesen: async () => null })).toBe(false); expect(t.festhalten).not.toHaveBeenCalled();
    expect(await _SCHRITTE.vorhersage({ heute: "2026-12-10", q: { weeks: V_WEEKS } }, t)).toBe(true);
    expect(t.festhalten.mock.calls).toHaveLength(1); expect(t.festhalten.mock.calls[0][0][0]).toMatchObject({ montag: "2026-12-07" }); expect(t.festhalten.mock.calls[0][1]).toBe("Zwilling");
  });
});

describe("le branchement", () => {
  it("part 25 s après l'ouverture, puis toutes les 10 minutes ; onglet caché : rien ; écran parti : arrêté", async () => {
    vi.useFakeTimers(); const lauf = vi.fn(async () => null); let da = true; const halt = tagesLaufTakt(() => 1, { laden: async () => ({ tagesLauf: lauf }), sichtbar: () => da });
    await vi.advanceTimersByTimeAsync(TAGES_START_MS - 1); expect(lauf).not.toHaveBeenCalled(); await vi.advanceTimersByTimeAsync(1); expect(lauf).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(TAGES_TAKT_MS); expect(lauf).toHaveBeenCalledTimes(2); da = false; await vi.advanceTimersByTimeAsync(TAGES_TAKT_MS); expect(lauf).toHaveBeenCalledTimes(2);
    da = true; halt(); await vi.advanceTimersByTimeAsync(TAGES_TAKT_MS * 2); expect(lauf).toHaveBeenCalledTimes(2); vi.useRealTimers();
  });
  it("la lecture anticipée de la Kette a de nouveau quelqu'un qui l'appelle", () => {
    expect(readFileSync("src/modules/smart/lageErste.js", "utf8")).toMatch(/import\("\.\.\/zwillingRegler\/leitstand\/vorab1224\.js"\)/);
  });
});
