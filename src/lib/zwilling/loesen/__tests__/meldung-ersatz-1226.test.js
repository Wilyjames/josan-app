// ZWILLING-SMART-3 (26.12.2026) · « Heute nicht da », « Team und Schicht: Abwesend » und « Anderer Grund » : der Ersatz an der Schicht, die Aufgabe an den richtigen Dienst.
import { afterEach, describe, expect, it } from "vitest";
import { knoepfeFuer } from "../register.js";
import { gemeintVon, meldungLesen, meldungVergessen } from "../meldung.js";
import { heuteAbwesend } from "../../../../modules/zwillingFolgen/ersatzLoesen.js";
import { emptyBlock } from "../../../woche.js";
afterEach(() => meldungVergessen());
const WEG = { id: "stoerungen:schirm:heute_weg", name: "Heute nicht da: 2 Personen", grund: "Im Wochenplan als abwesend eingetragen.", dran: "Einsatzleitung" }, jetzt = new Date("2026-12-21T10:00:00+01:00");
const kasten = (ort, uhrzeit, ...namen) => { const b = { ...emptyBlock(), titles: Array(7).fill(ort) }; b.days = b.days.map((d) => ({ ...d, uhrzeit })); b.pers = namen.map((n) => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "100 SI", gemeldet: n, maId: `id-${n}` })) })); return b; };
const W = [{ tag: "21.12-27.12.26", monday: new Date(2026, 11, 21).toISOString(), blocks: [kasten("Nord", "22:00-06:00", "Anna Test", "Bernd Test"), kasten("Süd", "13:00-21:00", "Carla Test"), kasten("West", "04:00-09:00", "Anna Test"), kasten("Ost", "08:00-16:00", "Anna Test")] }];
const leser = async () => ({ name }) => name === "Anna Test", H = { wochen: async () => W, weg: async () => (w, j) => heuteAbwesend(w, j, { leser }) };
const wege = (u, d, drole) => knoepfeFuer(u, [d], { drole }).knoepfe;

describe("Der Zwilling löst · wer heute fehlt, braucht einen Ersatz", () => {
  it("nur die Schichten von heute mit einer abwesenden Person ; was vorbei ist, zählt nicht, was läuft, schon", async () => {
    expect((await heuteAbwesend(W, jetzt, { leser })).map((x) => [x.id, x.name])).toEqual([["schicht:2026-12-21:0-0", "Nord"], ["schicht:2026-12-21:3-0", "Ost"]]);
  });
  it("„Heute nicht da“ : die Einsatzleitung setzt den Ersatz ein, die anderen geben die Aufgabe dorthin", async () => {
    expect(wege("kenntnis", WEG, "einsatzleiter").some((k) => k.id === "absage-beste-loesung")).toBe(false);
    expect(await meldungLesen("kenntnis", [WEG], { H, jetzt })).toBe(true); expect(gemeintVon("kenntnis", WEG).map((x) => x.id)).toHaveLength(2);
    const e = wege("kenntnis", WEG, "einsatzleiter"); expect(e[0]).toMatchObject({ id: "absage-beste-loesung", haupt: true, dinge: [WEG.id] });
    const l = wege("kenntnis", WEG, "lohn"); expect(l[0].id).toBe("aufgabe-absage"); expect(l[0].knopf).toBe("Aufgabe an die Einsatzleitung"); expect(l[0].wirkung).toContain("Ersatz einteilen");
  });
  it("nicht gelesen oder niemand im Plan : nichts wird behauptet, die Aufgabe bleibt", async () => {
    expect(await meldungLesen("kenntnis", [WEG], { H: { ...H, wochen: async () => null }, jetzt })).toBe(false);
    expect(await meldungLesen("kenntnis", [WEG], { H: { ...H, weg: async () => async () => [] }, jetzt })).toBe(true); const l = wege("kenntnis", WEG, "einsatzleiter"); expect(l.length).toBeGreaterThan(0); expect(l.some((k) => /ersatz|loesung/.test(k.id))).toBe(false);
  });
  it("eine Sakra, in deren Team jemand fehlt : der Ersatz an genau dieser Schicht ; ohne Abwesenheit bleibt es, wie es war", () => {
    const d = { id: "sakra:2026-12-21:2-1-0", name: "Linus Test", grund: "Team und Schicht: Abwesend: Anna Test.", dran: "Einsatzleitung" }; expect(gemeintVon("anders", d).map((x) => [x.u, x.id])).toEqual([["absage", "schicht:2026-12-21:2-1"]]);
    expect(wege("anders", d, "einsatzleiter")[0].id).toBe("absage-beste-loesung"); expect(gemeintVon("anders", { ...d, grund: "Team und Schicht: Uhrzeit fehlt." })).toEqual([]);
  });
  it("„Anderer Grund“ mit bekannter Sache : die Aufgabe geht an deren Dienst", () => {
    const d = { id: "stoerungen:kompass:nk_bewertung_offen:nk-1", name: "Eine Abweichung ist noch nicht bewertet", grund: "Den Inhalt kennt das Qualitätsmanagement." };
    expect(wege("anders", d, "lohn")[0].knopf).toBe("Aufgabe an das Qualitätsmanagement"); expect(wege("anders", { id: "stoerungen:kompass:gibt_es_nicht:1", name: "x" }, "lohn")[0].knopf).toBe("Aufgabe an die Geschäftsführung");
  });
});
