// C2-JAHRESWECHSEL (23.12.2026) · Los 3 — die Nachtschicht 31.12. → 01.01. (nur gelesen, kein Lohn geändert). Zahlen erfunden.
import { describe, it, expect, afterEach } from "vitest";
import { zuschlaegeFuer, normSd, netMinutes, deutscheFeiertage, feiertageFuerJahr } from "../../lib/lohn.js";
import { feiertagStundengenauSetzen } from "../../lib/lnOptimierung.js";
import { arbzgMessung } from "../../lib/arbzg.js";
import { wochenNachbarn } from "../../lib/arbzgSchreiben.js";
import { vorwocheVon } from "../../lib/wochenplanZeilen.js";
import { emptyBlock } from "../../lib/woche.js";
import { revDate, weekTagFor, montagVonWeekTag, isoWeek, isoJahr } from "../../lib/dates.js";

const sd = normSd({ mitarbeiter: [], zuschlaege: { feiertage: ["2026-12-25", "2026-12-26"], regeln: [
  { name: "Nacht", typ: "nacht", von: "23:00", bis: "06:00", proz: 25, aktiv: true, gueltigAb: "2026-01-01" },
  { name: "Feiertag", typ: "feiertag", von: "", bis: "", proz: 100, aktiv: true, gueltigAb: "2026-01-01" }] } });
const std = (von, bis, tag) => { const net = netMinutes(von, bis, tag); return { net, ...Object.fromEntries(zuschlaegeFuer(sd, { von, bis, net, baustelle: "Muster" }, revDate(tag), 20).list.map((x) => [x.name, x.h ?? x.std ?? x.stunden])) }; };

describe("Neujahr in KW 53", () => {
  it("der Kalender 2027 kennt Neujahr, auch wenn die Hausliste 2026 endet", () => {
    expect(deutscheFeiertage(2027, sd).map((x) => x.datum || x)).toContain("2027-01-01");
    expect([...feiertageFuerJahr(sd.zuschlaege.feiertage, 2027, sd)]).toContain("2027-01-01");
  });
  it("stundengenau (wie in der Produktion) : die Stunden nach Mitternacht sind Feiertag, die davor nicht", () => {
    feiertagStundengenauSetzen(true);
    expect(std("22:00", "06:00", "2026-12-31")).toEqual({ net: 450, Nacht: 6.5, Feiertag: 5.5 });
    expect(std("08:00", "16:00", "2027-01-01")).toEqual({ net: 450, Feiertag: 7.5 });
    expect(std("22:00", "06:00", "2027-01-01").Feiertag, "die Pause liegt nach Mitternacht").toBe(2);
    expect(std("08:00", "16:00", "2027-01-02")).toEqual({ net: 450 });
  });
  it("der Wochenschlüssel geht hin und zurück", () => {
    for (const [t, tag, kw, j] of [["2026-12-21", "21.12-27.12.26", 52, 2026], ["2026-12-28", "28.12-03.01.27", 53, 2026], ["2027-01-04", "04.01-10.01.27", 1, 2027]]) {
      const m = new Date(t + "T00:00:00");
      expect([weekTagFor(m), isoWeek(m), isoJahr(m)]).toEqual([tag, kw, j]);
      expect(montagVonWeekTag(tag).getTime()).toBe(m.getTime());
    }
  });
  it("die Ruhe zwischen So. 03.01. (KW 53) und Mo. 04.01. (KW 1) wird gemessen", () => {
    const woche = (t, tag, zeit) => { const b = emptyBlock(), z = { perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }, m = new Date(t + "T00:00:00"); b.titles[tag] = "Muster"; b.days[tag].uhrzeit = zeit; z.perDay[tag] = { funktion: "100", gemeldet: "Muster A", abgerechnet: "", auto: "" }; b.pers.push(z); return { tag: weekTagFor(m), monday: m.toISOString(), blocks: [b] }; };
    const w53 = woche("2026-12-28", 6, "14:00-22:00"), w1 = woche("2027-01-04", 0, "06:00-14:00"), alle = [w53, w1];
    expect(vorwocheVon(alle, w1)).toBe(w53);
    expect(wochenNachbarn(alle, w53).nachwoche).toBe(w1);
    expect(arbzgMessung(w1, "Muster A", w53).ruheLuecken.map((l) => l.minuten ?? l.min ?? l)).toEqual([480]);
  });
});
afterEach(() => feiertagStundengenauSetzen(null));
