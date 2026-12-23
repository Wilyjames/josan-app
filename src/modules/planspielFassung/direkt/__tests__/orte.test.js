import { describe, it, expect } from "vitest";
import { teil, DOMAENEN, PROFILE, VOLL_MS } from "../teile/bau.js";
import { HAENGT_AN, GLOCKE, OHNE_TOR, zuLesen } from "../hilfe/orte.js";
import { trifft } from "../lauf.js";
import { kontextNeu } from "../kontext.js";

const ALLE = [...DOMAENEN, ...PROFILE.map((p) => "profil/" + p)], conf2 = "app_state#state:conf2", T0 = Date.UTC(2026, 11, 30, 9);
const Q = {}, IQ = { weeks: [] };
/** Ein Durchgang: welche Orte gelesen wurden, und was herauskam. */
const lauf = async ({ jetzt = T0, iq = IQ, q = Q, kaputt = [], wert = "a", ...o } = {}) => {
  const K = kontextNeu({ jetzt, profil: "chefin" }), gelesen = [];
  K.werte.set("I", { innenLesen: async (ref) => { const n = ref.ziel ? "profil/" + ref.ziel : ref.domaene; gelesen.push(n); if (kaputt.includes(n)) throw new Error("kein Netz"); return { art: "innen", modell: { titel: n + wert, modell1222: { titel: n + wert, objekte: [] } } }; } });
  K.werte.set("Q", q); K.werte.set("IQ", iq); return { ...(await teil.rechne(K, o)), gelesen };
};

describe("planspielFassung · direkt · welche Häuser eine Änderung trifft", () => {
  it("jeder Ort hat seine Liste, und jeder Name darin weckt den Teil auch wirklich", () => {
    expect(Object.keys(HAENGT_AN).sort()).toEqual([...ALLE].sort()); expect([...OHNE_TOR].filter((n) => !ALLE.includes(n))).toEqual([]);
    const taub = [...new Set(Object.values(HAENGT_AN).flat())].filter((y) => !teil.tabellen.some((x) => trifft(x, y))); expect(taub).toEqual([]);
  });
  it("eine Zusage trifft Plan, Personen, Baustellen und Geld, nicht den Fuhrpark; ein Fahrzeug nicht den Lohn", () => {
    const z = zuLesen(ALLE, { geaendert: [conf2] }); for (const n of ["wochenplan", "mitarbeiter", "baustelle", "finanzen", "profil/chefin", "profil/einsatzleiter", "profil/lnb"]) expect(z).toContain(n);
    for (const n of ["fuhrpark", "unterkunft", "material", "qm", "profil/fuhrpark"]) expect(z).not.toContain(n);
    const f = zuLesen(ALLE, { geaendert: ["app_state#state:fuhrpark"] }); expect(f).toContain("profil/fuhrpark"); expect(f).not.toContain("profil/lohn");
  });
  it("Unbekanntes liest alles: fremde Tabelle, der ganze Speicher, keine Angabe", () => {
    for (const geaendert of [["neue_tabelle"], ["app_state"], ["app_state#state:neu"], [conf2, "neue_tabelle"], null]) expect(zuLesen(ALLE, { geaendert })).toBe(null);
  });
  it("was schlecht gelesen war, kommt wieder dran; die Glocke trifft kein Haus (Teil glocke)", () => {
    expect(teil.tabellen.filter((x) => GLOCKE.some((y) => trifft(x, y)))).toEqual([]); expect(zuLesen(ALLE, { geaendert: ["app_state#state:notifv2"] })).toEqual([]); expect(zuLesen(ALLE, { geaendert: ["app_state#state:notifv2", "app_state#state:unterkunft"] })).toEqual(zuLesen(ALLE, { geaendert: ["app_state#state:unterkunft"] })); expect(zuLesen(ALLE, { geaendert: [], schlecht: ["material"] })).toEqual(["material"]);
  });
});

describe("planspielFassung · direkt · bau nach einer Änderung", () => {
  it("liest nur die getroffenen Häuser neu; die anderen bleiben dasselbe Objekt", async () => {
    const a = await lauf(), b = await lauf({ wert: "b", alt: { BAU: a.BAU }, geaendert: [conf2] });
    expect(a.gelesen).toHaveLength(ALLE.length); expect(b.gelesen).not.toContain("material"); expect(b.BAU.material).toBe(a.BAU.material); expect(b.BAU.wochenplan.m.titel).toBe("wochenplanb"); expect(Object.keys(b.BAU)).toEqual(Object.keys(a.BAU));
  });
  it("anderer Plan, anderer Tag oder unbekannte Herkunft: alles neu", async () => {
    const a = await lauf(), o = { alt: { BAU: a.BAU }, geaendert: [conf2] };
    expect((await lauf({ ...o, iq: { weeks: [1] } })).gelesen).toHaveLength(ALLE.length); expect((await lauf({ ...o, jetzt: T0 + 86400000 })).gelesen).toHaveLength(ALLE.length);
    expect((await lauf({ alt: { BAU: { ...a.BAU } }, geaendert: [conf2] })).gelesen).toHaveLength(ALLE.length);
  });
  it("die Uhr allein liest erst nach zehn Minuten wieder alles, auch wenn dazwischen einzelne Häuser neu waren", async () => {
    const a = await lauf(), uhr = (alt, min, geaendert = ["uhr"]) => lauf({ alt: { BAU: alt.BAU }, geaendert, jetzt: T0 + min * 60000 });
    expect((await uhr(a, 1)).gelesen).toEqual([]); const b = await uhr(a, 6, [conf2, "uhr"]); expect(b.gelesen.length).toBeLessThan(ALLE.length); expect((await uhr(b, VOLL_MS / 60000)).gelesen).toHaveLength(ALLE.length);
  });
  it("ein Haus, das nicht lesbar war, wird bei der nächsten Änderung wieder versucht", async () => {
    const a = await lauf({ kaputt: ["material"] }); expect(a.BAU.material).toEqual({ fehler: "kein Netz" });
    const b = await lauf({ alt: { BAU: a.BAU }, geaendert: [conf2] }); expect(b.gelesen).toContain("material"); expect(b.BAU.material.m.titel).toBe("materiala");
  });
  it("ein verworfener Durchgang lässt den alten Stand nicht als frisch gelten", async () => {
    const a = await lauf(), q2 = {}; await lauf({ wert: "b", q: q2, alt: { BAU: a.BAU }, geaendert: [conf2] });   // das Ergebnis geht verloren
    expect((await lauf({ q: q2, alt: { BAU: a.BAU }, geaendert: ["app_state#state:material"] })).gelesen).toContain("zwilling");
  });
});

describe('orte: aus einem Schnitt gelernt (K10)', () => {
  it('ein neuer Nachweis (verwaltung) liest auch die Projekte neu: dort steht, wie viele Schichten nicht stattfinden können', () => {
    expect(zuLesen(['projekte', 'fahrgemeinschaft', 'kraftstoff'], { geaendert: ['app_state#state:verwaltung'] })).toEqual(['projekte', 'fahrgemeinschaft'])
  })
})
