// ============================================================
//  Nuit 21.11 · M8.personal (M6 n°71) — hors monde palette, `paletteLaden` n'importe rien ; dans le monde
//  palette, le seed Team est là et le chat le montre. Et `paletteGefragt` dit la même chose que `paletteAktiv`.
//  Le banc be-2309 (chat/__tests__) est le rouge → vert de ce lot ; il n'est pas modifié.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { paletteGefragt } from "../paletteGefragt.js";
import { paletteAktiv } from "../../ma-design/seedPalette.js";

const geladen = vi.hoisted(() => ({ n: 0 }));
vi.mock("../paletteTeam.js", async (orig) => { geladen.n += 1; return { ...(await orig()) }; });

const welt = (suche) => vi.stubGlobal("location", { search: suche, href: "http://localhost/" + suche, pathname: "/", hash: "" });
beforeEach(() => { vi.resetModules(); geladen.n = 0; });
afterEach(() => { vi.unstubAllGlobals(); });

describe("paletteGefragt · la même règle que paletteAktiv, sans import", () => {
  it("cas par cas, DEV et production", () => {
    for (const suche of ["", "?dev=ma", "?welt=palette", "?dev=ma&welt=palette", "?demo=ma&welt=palette", "?dev=dispo&welt=palette", "?dev=ma&welt=komm", "?dev=ma&welt=Palette", "%%%"])
      for (const dev of [true, false]) expect(paletteGefragt(suche, dev), `${suche} dev=${dev}`).toBe(paletteAktiv(suche, dev));
    expect(paletteGefragt("?dev=ma&welt=palette", true)).toBe(true);
    expect(paletteGefragt("?dev=ma&welt=palette", false)).toBe(false);
  });
});

describe("paletteLaden · le module n'est chargé que si le monde palette est demandé", () => {
  it("hors monde palette : null, et paletteTeam.js n'est PAS importé — ni par paletteLaden, ni par une lecture du chat", async () => {
    welt("");
    const { paletteLaden } = await import("../paletteLaden.js");
    expect(await paletteLaden()).toBe(null);
    const { setDemo } = await import("../../../lib/storage.js"); setDemo(true);
    const { chatRepository } = await import("../../chat/repository.js");
    expect(await chatRepository.nachrichten("bs014")).toEqual([]);
    setDemo(false);
    expect(geladen.n).toBe(0);
  });

  it("monde palette (?dev=ma&welt=palette) : le module arrive, le seed Team est là, et le fil bs014 montre ses messages", async () => {
    welt("?dev=ma&welt=palette");
    const { paletteLaden } = await import("../paletteLaden.js");
    const pm = await paletteLaden();
    expect(geladen.n).toBe(1);
    const seed = pm.paletteTeam();
    expect(seed && seed.faeden && Array.isArray(seed.faeden.bs014) && seed.faeden.bs014.length).toBeGreaterThan(0);
    const { setDemo } = await import("../../../lib/storage.js"); setDemo(true);
    const { chatRepository } = await import("../../chat/repository.js");
    const l = await chatRepository.nachrichten("bs014");
    setDemo(false);
    expect(l.map((m) => m.text)).toEqual(seed.faeden.bs014.map((m) => m.text));
    expect(l.every((m) => m.demo === true)).toBe(true);
  });
});
