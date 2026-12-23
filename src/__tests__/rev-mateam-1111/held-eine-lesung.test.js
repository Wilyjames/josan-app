// rev-mateam : à l'ouverture de Team, team_fuer_dich_lesen partait DEUX fois (la carte verte ET Für dich) ; depuis mod-mateam 4
// la carte prend le chiffre de Für dich : Team passe eigeneLesung:false, la carte ne lit plus. Ailleurs (défaut) : une lecture.
import { describe, it, expect, vi } from "vitest";

const rufe = [];
vi.mock("react", async (orig) => { const R = await orig(); return { ...R, useEffect: (f) => { f(); }, useState: (i) => [i, () => {}], useCallback: (f) => f, useMemo: (f) => f(), useSyncExternalStore: (_a, lesen) => lesen() }; });
vi.mock("../../modules/maTeamB1/teamLeser.js", () => ({ teamLeser: () => ({ fuerDich: () => { rufe.push("fuerDich"); return Promise.resolve(null); } }) }));
vi.mock("../../modules/chat/hooks.js", () => ({ useMaSchichten: () => [], useMaBaustellen: () => [], useSchichtUnread: () => ({}), useMeineAbteilungsFaeden: () => [] }));
vi.mock("../../modules/antraege/hooks.js", () => ({ useSonstigeAntraege: () => ({ checkins: [] }) }));
vi.mock("../../modules/maTeamB1/paletteLaden.js", () => ({ usePaletteTeam: () => null, paletteLaden: async () => null }));
const { useTeamMaHeld } = await import("../../modules/maTeamB1/useTeamMaChats.js");

describe("rev-mateam · une seule lecture de Für dich", () => {
  it("Team (eigeneLesung:false) : la carte ne lit pas", () => {
    rufe.length = 0;
    useTeamMaHeld({ data: {}, name: "x", me: { id: "m1" }, eigeneLesung: false });
    expect(rufe).toEqual([]);
  });
  it("défaut : une lecture (inchangé pour un autre appelant)", () => {
    rufe.length = 0;
    useTeamMaHeld({ data: {}, name: "x", me: { id: "m1" } });
    expect(rufe).toEqual(["fuerDich"]);
  });
});
