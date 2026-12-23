// ============================================================
//  11.11.2026 · audit maHeute (H5) — « Neu in Team · n ungelesen » = LA PASTILLE TEAM.
//  L'en-tête de NeuInTeamQuellen le promet ; mesuré : la carte ne demandait les non-lus que des
//  6 premiers fils NON archivés, la pastille de tous. 8 Baustellen avec 1 non-lu chacune :
//  pastille « 8 », carte « 6 ungelesen ». Et deux clés de cache différentes = deux lectures.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const FAEDEN = Array.from({ length: 8 }, (_, i) => ({ id: "k" + i, baustelle: "BS-0" + i, archiviert: i === 7 }));
const gefragt = [];
vi.mock("@tanstack/react-query", async () => ({ ...(await vi.importActual("@tanstack/react-query")), useQueries: ({ queries }) => queries.map(() => ({ data: [] })) }));
vi.mock("../../chat/hooks.js", () => ({
  useMaBaustellen: () => FAEDEN,
  useSchichtUnread: (ids) => { gefragt.push(ids.join(",")); return Object.fromEntries(ids.map((id) => [id, 1])); },
  useMeineAbteilungsFaeden: () => [{ konvId: "a1", ungelesen: 2 }],
}));
vi.mock("../../chat/repository.js", () => ({ chatRepository: { nachrichten: async () => [] }, chatQK: (id) => ["chat", id] }));

vi.mock("../../chat/privatFaeden.js", () => ({ usePrivatFaeden: () => ({ liste: [{ konvId: "d_1", partner: "Alba Testmann", ungelesen: 1 }], fertig: true }) }));   // A5 (23.12) : un message privé non lu compte aussi, dans les deux

const { default: NeuInTeamQuellen } = await import("../components/NeuInTeamQuellen.jsx");
const { TeamPastille } = await import("../components/TabBadges.jsx");

describe("H5 · la carte et la pastille disent le même nombre", () => {
  it("8 fils (dont 1 archivé) × 1 non-lu + 2 d'Abteilung + 1 privat + 1 Dispo : « 12 ungelesen », comme la pastille", () => {
    const me = { id: "ma-1" };
    const karte = renderToStaticMarkup(<NeuInTeamQuellen data={{}} name="Erika Muster" me={me} msgs={[]} dispoUngelesen={1} />);
    const pastille = renderToStaticMarkup(<TeamPastille data={{}} name="Erika Muster" me={me} dispo={1} />);
    expect(pastille).toContain(">12<");
    expect(karte).toContain("12 ungelesen");                       // avant : « 9 ungelesen »
    expect(new Set(gefragt).size).toBe(1);                         // une seule clé de cache pour les deux lectures
  });
});
