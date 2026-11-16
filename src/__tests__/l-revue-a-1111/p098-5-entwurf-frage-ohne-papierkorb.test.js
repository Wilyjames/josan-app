// ============================================================
//  P098-5 (part lib 2) — entwurfWache.vorDemSchliessen.
//  La question « Erfassung nicht gespeichert » dit elle-même que RIEN n'est
//  perdu (« Sie bleiben als Entwurf in diesem Tab »). FrageHost rend le
//  danger par défaut (corbeille, bouton rouge) dès que `gefahr` n'est pas
//  `false` : la corbeille contredisait la phrase. La question porte donc
//  `gefahr: false`, en clair.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../lib/frage.js", () => ({ frage: vi.fn(async () => true) }));

import { frage } from "../../lib/frage.js";
import { entwurfSchreiben, entwurfLoeschen, vorDemSchliessen } from "../../lib/entwurfWache.js";

describe("P098-5 · fermer avec un brouillon ouvert : une question, pas une suppression", () => {
  beforeEach(() => { frage.mockClear(); entwurfLoeschen("kontrolle:1"); });

  it("rien en cours : pas de question", async () => {
    expect(await vorDemSchliessen()).toBe(true);
    expect(frage).not.toHaveBeenCalled();
  });

  it("un brouillon ouvert : la question n'est pas marquée comme un danger", async () => {
    entwurfSchreiben("kontrolle:1", { note: "x" });
    await vorDemSchliessen();
    expect(frage).toHaveBeenCalledTimes(1);
    const f = frage.mock.calls[0][0];
    expect(f.gefahr).toBe(false);
    expect(f.titel).toBe("Erfassung nicht gespeichert");
    expect(f.okLabel).toBe("Trotzdem schließen");
    expect(f.abbrechenLabel).toBe("Weiter erfassen");
  });
});
