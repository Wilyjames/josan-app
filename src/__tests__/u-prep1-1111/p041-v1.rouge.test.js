// P041-V1 (PATCHS-APPJSX/P041-V1.md) — Wochen-Übersicht : « ＋ KW » n'est offert qu'à qui peut écrire le plan.
// Rouge sur App.jsx:5732 d'aujourd'hui (la Verwaltung reçoit `anlegen`), vert après le remplacement.
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";
import { darfSchreiben } from "../../lib/roles.js";

async function anlegenFuer(drole, mitAddWeek = true) {
  const rufe = [];
  const el = await jsxAusfuehren(jsxElement("QuartalView", "anlegen="), { darfSchreiben, drole, data: { weeks: [], stammdaten: {} },
    props: mitAddWeek ? { addWeek: (m) => rufe.push(["addWeek", m]) } : {}, go: (v) => rufe.push(["go", v]), setWi: () => {} });
  return { anlegen: el.props.anlegen, rufe };
}
describe("A.u-prep1 · P041-V1 — « ＋ KW » sans le droit d'écrire le plan", () => {
  it("témoin : la Verwaltung n'écrit pas le plan, l'Einsatzleitung oui", () => {
    expect(darfSchreiben("plan", "verwaltung", null)).toBe(false);
    expect(darfSchreiben("plan", "einsatzleiter", null)).toBe(true);
  });
  it("Verwaltung : pas de geste « Woche anlegen »", async () => {
    expect((await anlegenFuer("verwaltung")).anlegen).toBeNull();
  });
  it("Einsatzleitung : le geste reste, il crée la semaine et ouvre le plan", async () => {
    const r = await anlegenFuer("einsatzleiter");
    expect(typeof r.anlegen).toBe("function");
    r.anlegen("2026-11-16");
    expect(r.rufe).toEqual([["addWeek", "2026-11-16"], ["go", "plan"]]);
  });
  it("sans `addWeek` : rien n'est offert (inchangé)", async () => {
    expect((await anlegenFuer("einsatzleiter", false)).anlegen).toBeFalsy();
  });
});
