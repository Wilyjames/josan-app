// FONCTIONS-1 (25.12.2026) · eine fällige Maßnahme : der nächste Schritt mit einem Druck, und zurück ; dazu die übrigen Meldungen der Assistenten, die nur einen Fingerabdruck nennen.
import { beforeEach, describe, expect, it } from "vitest";
import { kurzHash } from "../../../../modules/zwillingZustand/kurzHash.js";
import { gemeintVon, meldungLesen, meldungVergessen } from "../meldung.js";
import { knoepfeFuer } from "../register.js";
import { LOESUNGEN } from "../u-massnahme.js";
import { mnTueren } from "../u-massnahme-tueren.js";
beforeEach(() => meldungVergessen());
const C = { drole: "chefin", name: "Test" }, S = { drole: "statistiker", name: "Test" }, D = `massnahme:${kurzHash("e-1")}`;
function haus(status, mehr = {}) {
  const e = { id: "e-1", status, frist: "2026-12-20", erreicht: null, ...mehr }, tat = [];
  return { e, tat, heute: () => "2026-12-25", repo: async () => ({ liste: async () => [e], statusSetzen: async (id, s, von, notiz) => { tat.push([s, notiz]); e.status = s; return e; }, korrigieren: async ({ felder }) => { e.frist = felder.frist; return e; }, wirkungErfassen: async (id, z) => { e.erreicht = z; e.status = z >= 100 ? "Wirkung bestätigt" : "Ohne Wirkung"; return e; } }) };
}
const druck = (T, id, wer, eingabe) => { const l = LOESUNGEN.find((x) => x.id === id); return T[l.porte](l.args([{ id: D }], { eingabe }), wer); };
const meldung = (status) => ({ id: `voraus:assistent:statistik:entscheidung:${kurzHash("e-1")}`, name: `Maßnahme überfällig · Musterstadt · ${status}` });
describe("Der Zwilling löst · die fällige Maßnahme", () => {
  it("der Knopf ist der nächste Schritt", async () => {
    const da = async (s, wer = C) => { const d = meldung(s); await meldungLesen("spaet", [d], { H: {} }); return knoepfeFuer("spaet", [d], wer).knoepfe.map((x) => x.id); };
    expect(await da("Vorgeschlagen")).toEqual(expect.arrayContaining(["massnahme-annehmen", "massnahme-frist", "massnahme-ablehnen"])); expect((await da("Vorgeschlagen"))[0]).toBe("massnahme-annehmen"); expect((await da("Entschieden"))[0]).toBe("massnahme-starten"); expect((await da("In Umsetzung")).slice(0, 2)).toEqual(["massnahme-fertig", "massnahme-ergebnis"]); expect((await da("Umgesetzt"))[0]).toBe("massnahme-ergebnis"); expect((await da("In Umsetzung", { drole: "lohn" })).some((x) => /^massnahme/u.test(x))).toBe(false);
  });
  it("annehmen und zurück ; inzwischen weitergeführt : nichts überschrieben ; ablehnen braucht den Grund", async () => {
    const H = haus("Vorgeschlagen"), T = mnTueren(H), r = await druck(T, "massnahme-annehmen", C); expect([r.getan, H.e.status]).toEqual([[D], "Entschieden"]); expect((await T.mnZurueck(r.zurueck.args, C)).getan).toEqual([D]); expect(H.e.status).toBe("Vorgeschlagen");
    const r2 = await druck(T, "massnahme-annehmen", C); H.e.status = "In Umsetzung"; expect((await T.mnZurueck(r2.zurueck.args, C)).text).toMatch(/weitergeführt/u); expect(H.e.status).toBe("In Umsetzung"); expect((await druck(T, "massnahme-annehmen", C)).nicht[0][1]).toMatch(/In Umsetzung/u);
    expect((await druck(T, "massnahme-ablehnen", C, "")).getan).toEqual([]); await druck(T, "massnahme-ablehnen", C, "Zu teuer"); expect(H.tat.at(-1)).toEqual(["Abgelehnt", "Zu teuer"]); expect((await druck(mnTueren(haus("Vorgeschlagen")), "massnahme-annehmen", { drole: "lohn" })).getan).toEqual([]);
  });
  it("Frist verschieben und zurück ; Ergebnis : Komma und Punkt, leer ist kein Ergebnis", async () => {
    const H = haus("Vorgeschlagen"), T = mnTueren(H), r = await druck(T, "massnahme-frist", C, "2027-01-15"); expect(H.e.frist).toBe("2027-01-15"); await T[r.zurueck.porte](r.zurueck.args, C); expect(H.e.frist).toBe("2026-12-20"); expect((await druck(T, "massnahme-frist", C, "2026-12-01")).getan).toEqual([]);
    const U = haus("Umgesetzt"), V = mnTueren(U); expect((await druck(V, "massnahme-ergebnis", C, "")).getan).toEqual([]); expect((await druck(V, "massnahme-ergebnis", C, "1.250,50")).text).toMatch(/^Wirkung bestätigt, /u); expect(U.e.erreicht).toBe(1250.5); expect(S.drole).toBe("statistiker");
  });
});
it("der Knopf ist überholt : die Antwort nennt den Stand, nicht das Recht", async () => {
  const { ausfuehren } = await import("../ausfuehren.js"), d = { id: `massnahme:${kurzHash("e-1")}`, name: "Maßnahme fällig · Ort · Umgesetzt" }, w = async (wer) => (await ausfuehren({ ursache: "defizit", loesung: "massnahme-annehmen", dinge: [d], wer })).text; expect(await w(C)).toMatch(/inzwischen geändert/u); expect(await w({ drole: "lohn", name: "Test" })).toMatch(/Dein Profil/u);
});
describe("Meldungen der Assistenten : der Fingerabdruck führt zur Sache", () => {
  const W = [{ tag: "21.-27.12.2026", monday: "2026-12-21", blocks: [{ titles: ["", "Testdorf BÜ"], days: [] }, { titles: ["Musterstadt Gbf"], days: [] }] }], H = { wochen: async () => W }, sache = async (u, d) => { await meldungLesen(u, [d], { H }); return gemeintVon(u, d).map((x) => [x.u, x.id]); };
  it("Nachweis, Baustelle ohne Nachweis, Besetzung, Unterkunft", async () => {
    const t = W[0].tag, A = "stoerungen:assistent:"; expect(await sache("anders", { id: `${A}ln_pruefscore:ln:${kurzHash(`${t}|1|3`)}` })).toEqual([["ln", "ln:2026-12-21:1-3"]]); expect(await sache("ln", { id: `${A}ln_postfach_radar:baustelle:${kurzHash(`${t}|0`)}` })).toEqual([["ln", "ln-woche:2026-12-21:0"]]);
    for (const k of [`${t}|0|1`, `schicht:${t}|0|1`]) { meldungVergessen(); expect(await sache("offen", { id: `${A}projektierung:schicht:${kurzHash(k)}` })).toEqual([["person", "schicht:2026-12-21:0-1"]]); }
    const u = { id: `${A}unterkunft:baustelle:${kurzHash("Testdorf BÜ")}`, name: "Unterkunft fehlt · Testdorf BÜ · 3 Personen" }; expect(await sache("bett", u)).toEqual([["bett", "zeile:Testdorf BÜ: 3 Personen ohne Unterkunft"]]); expect(knoepfeFuer("bett", [u], C).knoepfe[0].id).toBe("bett-buchen"); expect(await sache("ln", { id: `${A}ln_postfach_radar:baustelle:${kurzHash("weg")}` })).toEqual([]);
  });
});
