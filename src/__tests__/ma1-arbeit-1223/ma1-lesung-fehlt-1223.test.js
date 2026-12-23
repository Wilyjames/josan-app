// MA-1 · 23.12.2026 — MA-RECETTE D21 à D23 : une lecture tombée ne change pas l'état. D20 : ma1-feierabend-netz-1223.test.jsx.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("D21 à D23 : une lecture tombée", () => {
  const t = (p) => readFileSync(new URL("../../modules/" + p, import.meta.url), "utf8");
  it("Plan ne s'ouvre pas sur la plus ancienne semaine ; une réponse pas lue n'est pas « offen » ; un mois pas lu n'est pas « abgeschlossen »", () => {
    const plan = t("maDesign2/plan/Plan.jsx"); expect(plan).toMatch(/faellig = best\.laedt \|\| antwortFehlt \? 0/); expect(plan).toContain("(antwortFehlt ? [] : andere).map("); expect(plan).toContain("week && !selbst && !schichtZiel && planTagUngelesen(data.weeks)"); expect(plan).toContain('{ st: "ungelesen", sperre: "ungelesen" }'); expect(plan).toContain('["p", "p", "Antwort nicht geladen"]');
    expect(t("maHeute/components/TabBadges.jsx")).toContain("(c1 || c2) && antwortenUngelesen()) return null"); expect(t("maDesign2/stunden/Stunden.jsx")).toContain("zu = abschlussFehlt ? KEIN_MONAT : zuRoh"); expect(t("ma-design/MaHeute.jsx")).toContain("antwortFehlt ? <>{heldKern}<AntwortenFehlen />{stand}</> : v2TerrainHeld(");
  });
});

describe("la présence pas lue (téléphone neuf, panne)", () => {
  it("après le début : relire d'abord ; avant le début, ou présence connue, ou lecture réussie : « Ich bin vor Ort » reste offert", async () => {
    const { leseFehlerMelden, leseFehlerFrei } = await import("../../lib/leseFehler.js"), { praesenzUnklar, praesenzUngelesen } = await import("../../modules/maHeute/praesenzUngelesen.js");
    const start = "2026-12-23T06:00:00.000Z", um = (x) => new Date(`2026-12-23T${x}:00.000Z`);
    expect(praesenzUnklar({}, start, um("09:00"))).toBe(false);
    leseFehlerMelden("state:anwesen", { status: 503 });
    expect(praesenzUnklar({}, start, um("09:00"))).toBe(true); expect(praesenzUnklar({}, start, um("05:30"))).toBe(false); expect(praesenzUnklar({}, null, um("09:00"))).toBe(false); expect(praesenzUnklar({ a: { st: "vorort" } }, start, um("09:00"))).toBe(false);
    leseFehlerFrei("state:anwesen"); expect(praesenzUngelesen({})).toBe(false);
  });
});
