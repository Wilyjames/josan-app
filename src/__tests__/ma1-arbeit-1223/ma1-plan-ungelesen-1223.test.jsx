// MA-1 · 23.12.2026 — une semaine pas lue n'est pas une semaine libre : Heute, Plan, Team, Stunden, Zwilling. Signal de MA-3 (lib/planUngelesen.js). DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { heldOhneEinsatz, heldPlanFehlt } from "../../modules/maTeamB1/heldImmer.js";
import { letzterPlanMerken, letzterPlanText } from "../../modules/ma-design/letzterPlan.js";
import { maKette, NICHT_BEKANNT } from "../../modules/maHeute/maKette.js";
import { freiUngewiss, planZeitraumUngelesen, wocheUngelesenMelden, wocheGelesen, _planUngelesenVergessen } from "../../lib/planUngelesen.js";
const lies = (p) => readFileSync(new URL("../../modules/" + p, import.meta.url), "utf8");
const TAG = "21.12-27.12.26", heute = new Date("2026-12-23T08:00:00Z");
afterEach(() => _planUngelesenVergessen());

describe("plan pas lu", () => {
  it("le signal suit la semaine : ce jour, puis plus rien dès qu'elle est lue", () => {
    expect(freiUngewiss([], heute)).toBe(false); wocheUngelesenMelden(TAG);
    expect(freiUngewiss([], heute)).toBe(true); expect(planZeitraumUngelesen([], new Date(2026, 11, 1), new Date(2026, 11, 31))).toBe(true);
    expect(planZeitraumUngelesen([], new Date(2026, 10, 1), new Date(2026, 10, 30))).toBe(false);
    wocheGelesen(TAG); expect(freiUngewiss([], heute)).toBe(false);
  });
  it("Team : « Plan nicht geladen » à la place de « Heute kein Einsatz », sans prochain Einsatz ; lu : comme avant", () => {
    const h = { ...heldOhneEinsatz(null, heute), ...heldPlanFehlt() }; expect(h.titel).toBe("Plan nicht geladen"); expect(h.ort).toContain("Du kannst trotzdem eine Schicht haben"); expect(h.ort).not.toContain("Kein Einsatz");
    expect(heldOhneEinsatz(null, heute).titel).toBe("Heute kein Einsatz");
  });
  it("Zwilling : « noch nicht bekannt », jamais « Keine Schicht geplant »", () => {
    expect(maKette({ schicht: undefined }).glieder[0].wert).toBe(NICHT_BEKANNT); expect(lies("maHeute/components/DeinStand.jsx")).toContain(": ungewiss ? undefined : null;");
  });
  it("chaque écran pose la question avant de dire « frei », « keine Einsätze », « 0:00 h » ou « alles erfasst »", () => {
    expect(lies("ma-design/MaHeute.jsx")).toMatch(/ungewiss && !V\.heute \? <PlanFehlt meId=.* : <HeldFrei/);
    const plan = lies("maDesign2/plan/Plan.jsx"); expect(plan).toContain("{fehlt || <Leer"); expect(plan).toContain("const kurz = fehlt || <LeerKw.Provider"); expect(plan).toContain('ungewiss ? "–" : tt("frei")');
    const std = lies("maDesign2/stunden/Stunden.jsx"); expect(std).toContain('{monFehlt ? "–" : fmtH(mNet)}'); expect(std).toContain("planFehlt && !miss.length ? <span>{NG}</span>"); expect(std).toContain("uFehlt.buero || planFehlt");
  });
  it("le dernier plan connu, avec son heure : même compte, sept jours au plus, rien du passé ; la nuit d'hier reste jusqu'à midi", () => {
    const m = new Map(), speicher = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }, am = new Date("2026-12-23T05:12:00Z");
    const s = (start, uhrzeit) => ({ start: new Date(start), uhrzeit, baustelle: "Baustelle Nord · Los 1" });
    letzterPlanMerken({ konto: "a", jetzt: am, speicher, schichten: [s("2026-12-22T21:00:00Z", "22:00-06:00"), s("2026-12-23T06:00:00Z", "07:00-15:00"), s("2026-12-24T06:00:00Z", "07:00-15:00")] });
    const t = (j, k = "a") => letzterPlanText(k, new Date(j), speicher);
    expect(t("2026-12-23T12:00:00Z")).toBe("Zuletzt gelesen heute 06:12: Mi., 23.12. · 07:00 – 15:00 · Baustelle Nord ; Do., 24.12. · 07:00 – 15:00 · Baustelle Nord. Das kann sich geändert haben.");
    expect(t("2026-12-23T05:20:00Z")).toContain("22:00 – 06:00"); expect(t("2026-12-24T08:00:00Z")).toMatch(/^Zuletzt gelesen Mi., 23\.12\. 06:12: Do\./);
    expect(t("2026-12-23T12:00:00Z", "b")).toBe(""); expect(t("2026-12-26T08:00:00Z")).toBe(""); expect(t("2026-12-31T08:00:00Z")).toBe("");
  });
});
