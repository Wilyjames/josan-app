// N6 · 24.12.2026 (Z3) — Ergebnis je Maßnahme, Tag des ersten Nachweis-Pakets, und die drei Kennzahlen, die davon leben.
import { beforeEach, describe, expect, it, vi } from "vitest";
const mem = vi.hoisted(() => ({ kv: {}, log: [], wer: { drole: "qm", name: "Person Eins" } }));
vi.mock("../../../lib/storage.js", async (orig) => { const O = await orig(); return { ...O, sGet: async (k, f) => (k in mem.kv ? structuredClone(mem.kv[k]) : f), sSet: async (k, v) => { mem.kv[k] = structuredClone(v); return true; } }; });
vi.mock("../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async (e) => { mem.log.push(e); }, verlaufAkteur: () => mem.wer }));
const { nichtkonformitaetenRepository: R, NK_KEY, nkErgebnis } = await import("../../../lib/audit/nichtkonformitaeten.js");
const { auditMappeRepository: M } = await import("../../../data/repositories/auditMappe.js");
const { kennzahlenQuellen, kennzahlZeile, paketLaeufeAus, parcoursKennzahlen } = await import("../parcours.js");
const { AKTION_LABEL } = await import("../../verlauf/aktionen.js");

const J = "2026-12-20T10:00:00Z", nk = (m = {}, n = {}) => ({ id: "NK-1", titel: "Absperrung", erfasstAm: "2026-12-10T08:00:00Z", massnahmen: [{ id: "NK-1-M01", art: "korrektur", text: "Zaun setzen", verantwortlich: "Person Zwei", frist: "2026-12-17", gemeldetAm: "2026-12-15T09:00:00Z", ...m }, { id: "NK-1-M02", art: "vorbeugung", text: "Liste", verantwortlich: "Person Zwei", frist: "2026-12-14", gemeldetAm: null }], ...n });
const eintragen = (x = {}) => R.ergebnisFesthalten({ id: "NK-1", massnahmeId: "NK-1-M01", ergebnis: "besser", beobachtetAm: "2026-12-18", nachweis: "Kontrolle", jetzt: J, ...x });
const zeile = (q, s) => kennzahlZeile(parcoursKennzahlen(q).messungen.find((m) => m.schluessel === s));
beforeEach(() => { mem.kv = { [NK_KEY]: [nk()] }; mem.log = []; mem.wer = { drole: "qm", name: "Person Eins" }; });

describe("Ergebnis je Maßnahme", () => {
  it("steht an der Maßnahme, mit Tag und Nachweis ; der Verlauf nennt alt und neu ; das Dossier schließt nicht", async () => {
    const r = await eintragen(); expect(r.refus).toBeUndefined(); expect(r.nichtkonformitaet.status).toBe("korrektur_gemeldet");
    expect(nkErgebnis(mem.kv[NK_KEY][0].massnahmen[0])).toMatchObject({ wert: "besser", beobachtetAm: "2026-12-18", nachweis: "Kontrolle" }); expect(mem.kv[NK_KEY][0].massnahmen[1].ergebnis).toBeUndefined();
    expect((await eintragen()).art).toBe("ergebnis"); expect(mem.log).toHaveLength(1);
    await eintragen({ ergebnis: "schlechter" }); expect(mem.log[1]).toMatchObject({ vorher: "Besser", nachher: "Schlechter" }); expect(AKTION_LABEL[mem.log[0].aktion]).toBeTruthy();
  });
  it("abgelehnt : ohne Wert, ohne Nachweis, morgen, vor der Meldung, noch offen, geschlossen, ohne Recht", async () => {
    const code = async (x) => (await eintragen(x)).refus.code;
    expect(await code({ ergebnis: "gut" })).toBe("ohne_ergebnis"); expect(await code({ nachweis: " " })).toBe("ohne_nachweis"); expect(await code({ beobachtetAm: "2026-12-21" })).toBe("ergebnis_zukunft");
    expect(await code({ beobachtetAm: "2026-12-14" })).toBe("ergebnis_zu_frueh"); expect(await code({ massnahmeId: "NK-1-M02" })).toBe("ergebnis_zu_frueh");
    mem.wer = { drole: "lohn", name: "Person Drei" }; expect(await code()).toBe("keine_berechtigung"); mem.wer = { drole: "qm", name: "Person Eins" };
    mem.kv[NK_KEY] = [nk({}, { abschluss: { am: J } })]; expect(await code()).toBe("schon_geschlossen"); expect(mem.log).toHaveLength(0);
  });
});
describe("die drei Kennzahlen", () => {
  it("Risiko : von der Erfassung bis zur frühesten Frist ; Ergebnis : wie viele der erledigten Maßnahmen eines haben", () => {
    const q = kennzahlenQuellen({ nks: [nk()] }); expect(q.risiken).toEqual([{ id: "NK-1", erkanntAm: "2026-12-10T08:00:00Z", faellig: "2026-12-14" }]);
    expect(zeile({ nks: [nk()] }, "vorlauf").wert).toContain("4 Tage"); expect(zeile({ nks: [nk()] }, "ergebnisse")).toEqual({ wert: "0", basis: "von 1 erledigten Maßnahmen · ohne Ergebnis 1" });
    expect(zeile({ nks: [nk({ ergebnis: { wert: "gleich", beobachtetAm: "2026-12-18", nachweis: "x" } })] }, "ergebnisse")).toEqual({ wert: "1", basis: "von 1 erledigten Maßnahmen · unverändert 1" });
    expect(zeile({ nks: [] }, "ergebnisse").wert).toBe("noch keine Maßnahme erledigt"); expect(zeile({ nks: null }, "ergebnisse").wert).toBe("nicht gelesen");
  });
  it("Paket : der erste Tag bleibt ; ohne Paket kein Ende ; nicht gelesen bleibt nicht gelesen", async () => {
    const { mappe } = await M.anlegen({ titel: "Probe", jetzt: "2026-12-16T10:00:00Z" });
    expect(zeile({ nks: [], mehr: { paketLaeufe: paketLaeufeAus(await M.liste()) } }, "paket_dauer").wert).toBe("kein gemessener Fall");
    await M.paketFertig({ id: mappe.id, vollstaendig: false, jetzt: J }); await M.paketFertig({ id: mappe.id, vollstaendig: true, jetzt: "2026-12-22T10:00:00Z" });
    const l = await M.liste(); expect(l[0].paket.fertigAm).toBe(J); expect(l[0].version).toBe(2); expect(zeile({ nks: [], mehr: { paketLaeufe: paketLaeufeAus(l) } }, "paket_dauer").wert).toContain("4 Tage");
    expect(paketLaeufeAus(null)).toBe(null); expect(paketLaeufeAus(l, { von: "2027-01-01" })).toEqual([]);
  });
});
