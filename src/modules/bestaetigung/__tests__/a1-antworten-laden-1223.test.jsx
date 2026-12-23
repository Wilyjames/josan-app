// A1-WOCHENPLAN · 23.12.2026 — « WER HAT NICHT BESTÄTIGT » ET LA PASTILLE « PLAN » PENDANT LA LECTURE, données inventées (démo).
//  Tant que les réponses n'étaient pas lues, l'écran listait TOUTE l'équipe comme non confirmée et « Alle erinnern (n) » était actif.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
const Z = { laedt: true };
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: undefined, isLoading: Z.laedt }), useQueryClient: () => ({ invalidateQueries: () => {} }) }));
const { renderToStaticMarkup } = await import("react-dom/server");
const { demoData } = await import("../../../lib/demoData.js");
const { weekEinsaetze, geplanteSchicht, setBestaetigungsTor } = await import("../../../lib/woche.js");
const { default: UnbestaetigtBoard } = await import("../components/UnbestaetigtBoard.jsx");
const { PlanPastille } = await import("../../maHeute/components/TabBadges.jsx");

let W;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T05:00:00+01:00"));
  const d = demoData(); const week = { ...JSON.parse(JSON.stringify(d.weeks[0])), tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString() };
  setBestaetigungsTor({ conf: {}, conf2: {} });
  W = { week, data: { ...d, weeks: [week] }, name: weekEinsaetze(week).find(geplanteSchicht).name };
});
afterAll(() => { setBestaetigungsTor(null); vi.useRealTimers(); });
const board = (laedt) => { Z.laedt = laedt; return renderToStaticMarkup(<UnbestaetigtBoard week={W.week} data={W.data} sd={W.data.stammdaten} waState={{}} toast={() => {}} drole="chefin" antraege={[]} msgs={[]} />); };
const pastille = (laedt) => { Z.laedt = laedt; return renderToStaticMarkup(<PlanPastille data={W.data} name={W.name} freigegeben={() => true} />); };

describe("les réponses pas encore lues ne sont pas des réponses manquantes", () => {
  it("le bureau : lu, il nomme ceux qui manquent ; pendant la lecture, il le dit et ne propose aucune relance", () => {
    expect(board(false)).toMatch(/WER HAT NICHT BESTÄTIGT \([1-9]\d*\)/);
    const h = board(true); expect(h).toContain("WER HAT NICHT BESTÄTIGT (…)"); expect(h).toContain('data-anker="bestaetigung.laedt"');
    expect(h).not.toContain("Alle erinnern"); expect(h).not.toContain("haben ihre Woche bestätigt");
  });
  it("le téléphone : pas de nombre rouge sur « Plan » avant la lecture", () => {
    expect(pastille(false)).toMatch(/\d/); expect(pastille(true)).not.toMatch(/>\d+</);
  });
});
