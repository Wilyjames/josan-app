// C4 (24.12.) — l'ouverture de l'app : la dérivation des LN rend la main pendant UNE Baustelle, et rend les mêmes pièces qu'avant. Données inventées.
import { afterEach, describe, expect, it, vi } from "vitest";
import { unpackWeek } from "../../lib/woche.js";
import { checklisteGrappen } from "../../lib/checkliste.js";
import { planAbleiten, planAbleitenSchritte, planFolgen } from "../../lib/dokument/planFolger.js";
import { lnwVorbereiten, lnwVorbereitenSchritte } from "../../lib/lnw.js";
import { lnwPlanFassung, lnwPlanFassungSchritte } from "../../lib/lnwPlanEingaben.js";
import { durchziehen } from "../../lib/inSchritten1223.js";

const LEUTE = ["Alba Testmann", "Bruno Probst", "Cleo Muster"], P = (f, n) => [`${f}`, n, "", "X", n.toLowerCase().replace(" ", "-"), ""];
const block = (ort, kunde, anr) => ({ a: `Straße ${ort}`, rn: "", t: Array(5).fill(ort).concat("", ""), d: Array.from({ length: 7 }, (_, i) => (i < 5 ? ["07:00-15:00", kunde, anr, "", "", "", "Erfolgreich", "", "Treffpunkt", "Bauleitung", `P-${anr}`, "", "", `x-${ort}-${i}`] : ["", "", "", "", "", "", "", "", "", "", "", "", "", ""])),
  p: [0, 1, 2].map((n) => Array.from({ length: 7 }, (_, i) => (i < 5 ? P(n ? "100 SI" : "150 SA", LEUTE[n]) : ["", "", "", "", "", ""]))), m: [[0, "Warnleuchte (Übung)", "6", "auf Baustelle", ort]] });
const weeks = Array.from({ length: 8 }, (_, k) => { const mo = new Date(Date.UTC(2030, 0, 6 + 7 * k, 23)), so = new Date(+mo + 6 * 864e5), z = (d) => String(d).padStart(2, "0"), a = new Date(+mo + 36e5), e = new Date(+so + 36e5);
  return unpackWeek({ tag: `${z(a.getUTCDate())}.${z(a.getUTCMonth() + 1)}-${z(e.getUTCDate())}.${z(e.getUTCMonth() + 1)}.30`, monday: mo.toISOString(), blocks: [block("Musterstadt Gbf", "Kunde Eins", "A-1"), block("Testdorf BÜ", "InfraGo", "A-2")] }); });
const data = { weeks, stammdaten: { mitarbeiter: LEUTE.map((n) => ({ id: n.toLowerCase().replace(" ", "-"), name: n })), kundenStammdaten: [{ name: "InfraGo", lnwTyp: "InfraGO", vorlageVersion: "2.1" }] } };
const zaehlen = (g) => { let n = 1, r = g.next(); while (!r.done) { n += 1; r = g.next(); } return [n, r.value]; };
afterEach(() => { vi.restoreAllMocks(); });

describe("la dérivation du plan en étapes", () => {
  const grappen = checklisteGrappen({ weeks });
  it("d'un bloc et en étapes : les mêmes pièces, avec des lignes, et au moins une étape par jour", () => {
    expect(grappen).toHaveLength(2);
    for (const g of grappen) {
      const ganz = planAbleiten(data, g), [n, teile] = zaehlen(planAbleitenSchritte(data, g));
      expect(teile).toEqual(ganz); expect(ganz.ln[0].zeilen.length).toBeGreaterThan(50); expect(n).toBeGreaterThan(40);
      expect(durchziehen(lnwPlanFassungSchritte(data, g))).toEqual(lnwPlanFassung(data, g));
    }
    expect(durchziehen(lnwVorbereitenSchritte())).toEqual(lnwVorbereiten()); expect(planAbleiten(data, null).ln).toEqual([]);
  });
  it("planFolgen range les mêmes brouillons, dans le même ordre, et rend la main pendant une Baustelle", async () => {
    let uhr = 1e9; vi.spyOn(performance, "now").mockImplementation(() => (uhr += 5));   // chaque regard sur l'heure « dure » 5 ms
    const pausen = vi.spyOn(globalThis, "MessageChannel"), auftraege = [];
    const ablage = { nachfuehren: async (a) => { auftraege.push(a); return { art: "angelegt", dokument: { id: `d${auftraege.length}` } }; } };
    const b = await planFolgen(data, { ablage, aufKommando: false, akteMitCheckliste: false, nachKommando: false, bueroProjekte: null });
    const soll = grappen.flatMap((g) => { const a = planAbleiten(data, g); return [...a.ln.map((v) => v.entwurf.tabellen), ...a.checklisten.map((e) => e.tabellen)]; });
    expect(auftraege.map((a) => a.tabellen)).toEqual(soll); expect(b.grappen).toBe(2); expect(pausen.mock.calls.length).toBeGreaterThan(20);
  });
});
