// JUMEAU-2 (25.12.2026, Concept 1 n° 3) : jedes Problem trägt seine Lösung und zwei andere Wege. Erfundene Daten.
import { afterEach, describe, expect, it } from "vitest";
import { knoepfeFuer, loesungMit } from "../register.js"; import { dossierSetzen } from "../beweis-lauf.js"; import { URSACHEN } from "../vertrag.js"; import { meldungLesen, meldungVergessen } from "../meldung.js"; import { zielTueren } from "../u-ziel-tueren.js";
const wer = (drole) => ({ drole, name: "Test Büro", schreibRechte: null, jetzt: new Date("2026-12-25T10:00:00+01:00") }), k = (u, id, drole, mehr = {}) => knoepfeFuer(u, [{ id, name: "Probe", ...mehr }], wer(drole)).knoepfe;
const PROFILE = ["chefin", "master", "einsatzleiter", "verwaltung", "lohn", "lnb", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "teamleiter", "qm"], INFO = ["kenntnis", "bau", "todo"];
afterEach(() => { dossierSetzen(null); meldungVergessen(); });
describe("eine Lösung und zwei andere Wege", () => {
  it("mit Dossier : keine Ursache und kein Profil unter drei Wegen, auch für ein Ding ohne eigene Tür", () => {
    dossierSetzen(true); const unter = []; for (const u of Object.keys(URSACHEN)) if (!INFO.includes(u)) for (const p of PROFILE) { const n = k(u, "probe:x", p); if (n.length < 3) unter.push(`${u} ${p}: ${n.map((x) => x.knopf).join(" | ")}`); if (new Set(n.map((x) => x.knopf)).size !== n.length) unter.push(`${u} ${p}: doppelt`); } expect(unter).toEqual([]);
  });
  it("ohne Schlüssel bleibt alles wie vorher ; wo drei eigene Wege stehen, kommt nichts dazu ; eine Kenntnis ist kein Problem", () => {
    dossierSetzen(false); expect(k("person", "probe:x", "chefin").filter((x) => /^weiter-/.test(x.id))).toEqual([]); dossierSetzen(true); expect(k("kenntnis", "probe:x", "chefin").filter((x) => /^weiter-/.test(x.id))).toEqual([]);
    const n = k("nachweis", "dokument:d1", "verwaltung", { grund: "Abgelaufen" }); if (n.filter((x) => !/^weiter-/.test(x.id)).length >= 3) expect(n.some((x) => /^weiter-/.test(x.id))).toBe(false);
  });
  it("die Abteilung wird gewählt ; ein Hinweis statt einer Aufgabe beim Qualitätsmanagement ; das Wort danach nennt sie", () => {
    dossierSetzen(true); const l = loesungMit("weiter-andere-person", "person", [{ id: "schicht:1-1", name: "Probe" }], wer("chefin")).loesung; expect(l.args([{ id: "schicht:1-1", name: "Probe" }], { eingabe: "qm" })).toMatchObject({ an: "qm", ursache: "person" });
    expect(l.eingabe.wahl().map((x) => x[0])).not.toContain("einsatzleiter"); expect(l.danach({ id: "x" }, { eingabe: "qm", wer: wer("chefin") })).toBe("An das Qualitätsmanagement übergeben"); expect(loesungMit("weiter-andere-person", "person", [{ id: "x" }], wer("qm")).loesung.porte).toBe("hinweisGeben");
  });
  it("ein Ziel ist keine Schicht : erreicht, melden, erinnern ; die Tür fragt, wer es gesetzt hat, und nimmt zurück", async () => {
    dossierSetzen(true); const n = k("durch", "ziel:z1", "chefin"); expect(n.map((x) => x.id)).toEqual(expect.arrayContaining(["ziel-erreicht", "ziel-erinnern"])); expect(n.map((x) => x.wirkung).join(" ")).not.toContain("Durchführung");
    const tat = [], H = { koord: async () => ({ uebersicht: async () => ({ ziele: [{ id: "z1", titel: "Probe", rolle: "lnb", status: "offen", gesetztVon: "chefin", datum: "2026-12-27" }] }), zielStatus: async (x) => { tat.push(x.status); } }), logik: () => import("../../../../modules/koordination/logic.js"), glocke: async () => ({ sende: async (x) => tat.push(x.an), zurueckziehen: async () => tat.push("weg") }) }, T = zielTueren(H);
    const r = await T.zielErreicht({ dinge: ["ziel:z1"] }, wer("chefin")); expect(r.text).toContain("1 Ziel erreicht"); await T.zielZurueck(r.zurueck.args, wer("chefin")); expect(tat).toEqual(["erreicht", "offen"]);
    expect(await T.zielUrteilKann({ dinge: ["ziel:z1", "ziel:weg"] }, wer("chefin"))).toEqual(["ziel:z1"]); expect(await T.zielMeldenKann({ dinge: ["ziel:z1"] }, wer("lnb"))).toEqual(["ziel:z1"]); expect(await T.zielErinnernKann({ dinge: ["ziel:z1"] }, wer("lnb"))).toEqual([]);
    const e = await T.zielErinnern({ dinge: ["ziel:z1"] }, wer("chefin")); expect(tat.at(-1)).toBe("dispo:lnb"); await T.zielZurueck(e.zurueck.args, wer("chefin")); expect(tat.at(-1)).toBe("weg");
  });
  it("« Jemand ist doppelt eingeplant » führt zu genau den Schichten, deren Zeiten sich treffen", async () => {
    const { emptyBlock } = await import("../../../woche.js"), block = (ort, zeit, name) => { const b = emptyBlock(); b.titles[5] = ort; b.days[5] = { ...b.days[5], uhrzeit: zeit }; b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 5 ? { gemeldet: name, funktion: "100 SI" } : null)) }]; return b; };
    const w = { tag: "21.12-27.12.26", monday: "2026-12-21T12:00:00+01:00", blocks: [block("Probe Nord", "07:00-15:00", "Test Eins"), block("Probe Süd", "14:00-20:00", "Test Eins"), block("Probe West", "15:00-22:00", "Test Zwei")] }, d = { id: "bilanz:2026-12-21", name: "Wochenbilanz", grund: "Jemand ist an einem Tag doppelt eingeplant." };
    expect(await meldungLesen("doppelt", [d], { H: { wochen: async () => [w] } })).toBe(true); const { gemeintVon } = await import("../meldung.js"); expect(gemeintVon("doppelt", d).map((x) => x.id)).toEqual(["schicht:2026-12-21:0-5", "schicht:2026-12-21:1-5"]);
  });
});
