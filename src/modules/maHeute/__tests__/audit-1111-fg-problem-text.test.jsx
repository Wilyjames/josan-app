// ============================================================
//  11.11.2026 · audit maHeute.
//  H4 — « ⚠ Problem » d'une Fahrgemeinschaft sans Baustelle : la Disposition lisait
//       « Erika Muster (undefined 2026-11-10): … ».
// ============================================================
import { describe, it, expect, vi } from "vitest";

const FG = [{ id: "f1", status: "Bestätigt", datum: "2026-11-10", fahrer: { maId: "ma-2", name: "Max Probe" }, mitfahrer: [{ maId: "ma-1", name: "Erika Muster" }] }];
vi.mock("@tanstack/react-query", async (importOriginal) => ({ ...(await importOriginal()), useQuery: () => ({ data: FG }) }));   // zéro rouge 11.11 : mock PARTIEL — la chaîne d'import charge src/data/queryClient.js (new QueryClient), seul useQuery est remplacé
vi.mock("../../../lib/frage.js", () => ({ frage: vi.fn(async () => ({ ok: true, text: "Reifen platt" })) }));
const melden = vi.fn(async () => ({}));
vi.mock("../../fahrgemeinschaft/repository.js", () => ({ fahrgemeinschaftenRepository: { liste: async () => FG }, fgProblemRepository: { melden: (...a) => melden(...a) } }));

const { default: SchichtFahrgemeinschaft } = await import("../components/SchichtFahrgemeinschaft.jsx");

const ME = { id: "ma-1", name: "Erika Muster" };
const knoepfe = (el, out = []) => { if (!el || typeof el !== "object") return out; if (Array.isArray(el)) { el.forEach((x) => knoepfe(x, out)); return out; }
  if (el.props && el.props["data-anker"]) out.push(el); if (el.props) knoepfe(el.props.children, out); return out; };

describe("H4 · le texte du « Problem » ne dit jamais « undefined »", () => {
  it("Fahrgemeinschaft sans Baustelle : « Erika Muster (2026-11-10): Reifen platt »", async () => {
    const baum = SchichtFahrgemeinschaft({ me: ME, name: ME.name, datum: "2026-11-10", baustelle: "BS-014", toast: () => {} });
    const knopf = knoepfe(baum).find((k) => k.props["data-anker"] === "ma-plan-fg-problem");
    await knopf.props.onClick();
    expect(melden).toHaveBeenCalledTimes(1);
    expect(melden.mock.calls[0][0]).toMatchObject({ fgId: "f1", typ: "sonstiges", text: "Erika Muster (2026-11-10): Reifen platt" });
  });
  it("avec Baustelle : le mot d'avant, inchangé", async () => {
    melden.mockClear(); FG[0].baustelle = "BS-014";
    const baum = SchichtFahrgemeinschaft({ me: ME, name: ME.name, datum: "2026-11-10", baustelle: "BS-014", toast: () => {} });
    await knoepfe(baum).find((k) => k.props["data-anker"] === "ma-plan-fg-problem").props.onClick();
    expect(melden.mock.calls[0][0].text).toBe("Erika Muster (BS-014 2026-11-10): Reifen platt");
  });
});
