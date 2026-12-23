// A4 · 23.12.2026 — « GEMELDETE PROBLEME (0 offen) » au-dessus d'une lecture tombée : le titre dit « nicht gelesen ».
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const Z = vi.hoisted(() => ({ q: {}, fehler: null }));
vi.mock("@tanstack/react-query", async (o) => ({ ...(await o()), useQuery: () => ({ refetch() {}, ...Z.q }) }));
vi.mock("../../../lib/leseFehlerHook.js", async (o) => ({ ...(await o()), useLeseFehler: () => Z.fehler }));
const { default: UkProbleme } = await import("../components/UkProbleme.jsx");
const kopf = (q, fehler, p = {}) => { Z.q = q; Z.fehler = fehler; return /class="sec-t">([^<]*)</.exec(renderToStaticMarkup(<UkProbleme {...p} />))[1]; };
describe("UkProbleme : la tête", () => {
  it("lecture tombée ou pas finie → nicht gelesen ; lue et vide → 0 offen", () => {
    expect(kopf({ isError: true }, null)).toBe("GEMELDETE PROBLEME (nicht gelesen)");
    expect(kopf({ isSuccess: true, data: [] }, { typ: "netz" })).toBe("GEMELDETE PROBLEME (nicht gelesen)");
    expect(kopf({ isSuccess: true, data: [] }, null)).toBe("GEMELDETE PROBLEME (0 offen)");
    expect(kopf({ isSuccess: true, data: [{ id: "1", status: "offen", text: "x" }] }, { typ: "netz" })).toBe("GEMELDETE PROBLEME (1 offen)");
  });
});
