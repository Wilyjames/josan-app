import { describe, expect, it, vi } from "vitest";
const S = vi.hoisted(() => ({ an: true })); vi.mock("../../schalterKarte.js", () => ({ schalterAn: (k) => k === "audit:meldung_1226" && S.an }));
import { auditProbe } from "../probe.js"; import { auditMeldung, meldungMail, meldungTuer } from "../meldung1226.js"; import { AUDIT_PROBE_KETTE } from "../../ketten/auditProbe.js";

const probe = (quellen = null) => auditProbe({ ziel: { art: "akte", id: "A-9001", bezeichnung: "Musterstadt Bf" }, zeitraum: { von: "2026-12-21", bis: "2026-12-27" }, quellen, jetzt: "2026-12-26T13:30:00.000Z" });
describe("Meldung zur Audit-Probe", () => {
  it("ohne Probe kein Text ; nichts gelesen heißt « Noch nicht geprüft », nie « Belegt »", () => {
    expect(auditMeldung()).toBeNull(); const m = auditMeldung({ probe: probe() });
    expect(m.betreff).toBe("Nachweise zur Baustelle Musterstadt Bf, 21.12.2026 bis 27.12.2026"); expect(m.text).toContain("vom 21.12.2026 bis 27.12.2026 geprüft (Stand 26.12.2026, 14:30 Uhr)");
    expect(m.text).toContain("Noch nicht geprüft:"); expect(m.text).not.toContain("Belegt:"); expect(m.text).not.toMatch(/vollständig|undefined|null|NaN/u); expect(m.text.match(/^- /gmu)).toHaveLength(6);
  });
  it("jeder Punkt steht einmal, unter dem Wort der Probe", () => {
    const p = probe(), [a, b] = p.zeilen; Object.assign(a, { gedeckt: true, teile: [{ zahl: 5, text: "Schichten" }] }); Object.assign(b, { gedeckt: false, teile: [{ zahl: 2, text: "Schichten ohne Nachweis" }] });
    const t = auditMeldung({ probe: p }).text; expect(t).toContain("Belegt:\n- Erbrachte Leistungen: 5 Schichten\n"); expect(t).toContain("Noch offen:\n- LN-Deckung: 2 Schichten ohne Nachweis\n"); expect(t.match(/^- /gmu)).toHaveLength(6); expect(t).toContain("Die offenen Punkte klären wir");
    p.zeilen.forEach((z) => { z.gedeckt = true; }); expect(auditMeldung({ probe: p }).text).not.toContain("offenen Punkte");
  });
  it("das Paket zählt nur, wenn es nicht älter ist als die Probe", () => {
    const p = probe(), paket = { anzahl: 3, luecken: [{}], erstelltAm: "2026-12-26T13:30:01.000Z" };
    expect(auditMeldung({ probe: p, paket }).text).toContain("Das Nachweis-Paket enthält 3 Dokumente, 1 Lücke ist darin genannt."); expect(auditMeldung({ probe: p, paket: { ...paket, erstelltAm: "2026-12-26T13:29:00.000Z" } }).text).not.toContain("Nachweis-Paket");
  });
  it("im Brief stehen die Wörter ausgeschrieben, ein Satz beginnt neu", () => {
    const p = probe(), [a] = p.zeilen; Object.assign(a, { gedeckt: false, teile: [{ zahl: 1, text: "Schicht(en) festgestellt" }, { zahl: 25, text: "Nachweis(e) offen" }, { zahl: 0, text: "Schicht(en) gedeckt" }, { text: "Der Zeitbefund ist gelesen." }] });
    expect(auditMeldung({ probe: p }).text).toContain("1 Schicht festgestellt, 25 Nachweise offen, 0 Schichten gedeckt. Der Zeitbefund ist gelesen\n"); expect(auditMeldung({ probe: probe() }).text).not.toMatch(/\p{L}\(\p{L}/u);
  });
  it("E-Mail : Text ganz, kein Empfänger", () => { const u = meldungMail({ betreff: "A & B", text: "x\ny?z" }); expect(u).toBe("mailto:?subject=A%20%26%20B&body=x%0D%0Ay%3Fz"); });
  it("die Tür der vierten Stufe, nur mit dem Schlüssel", () => { const s = AUDIT_PROBE_KETTE.schritte; S.an = true; expect(s.filter(meldungTuer).map((x) => x.nr)).toEqual([4]); S.an = false; expect(s.filter(meldungTuer)).toEqual([]); S.an = true; });
});
