// ============================================================
//  11.11.2026 · revue maHeute (rev-maheute 1).
//  « ✓ Ich komme » dans la Schicht, double tap : le magasin lit la liste AVANT d'écrire,
//  donc deux taps coup sur coup passaient tous deux sa garde « déjà confirmé » —
//  deux écritures, deux traces, deux cloches au Fahrer, deux toasts. Après : un seul envoi
//  tant que le premier court ; le verrou se rend ensuite (réussite OU échec).
// ============================================================
import { describe, it, expect, vi } from "vitest";

const FG = [{ id: "f1", status: "Bestätigt", datum: "2026-11-10", baustelle: "BS-014", fahrer: { maId: "ma-2", name: "Max Probe" }, mitfahrer: [{ maId: "ma-1", name: "Erika Muster" }] }];
vi.mock("@tanstack/react-query", async (importOriginal) => ({ ...(await importOriginal()), useQuery: () => ({ data: FG }) }));   // zéro rouge 11.11 : mock PARTIEL — la chaîne d'import charge src/data/queryClient.js (new QueryClient), seul useQuery est remplacé
vi.mock("../../../lib/frage.js", () => ({ frage: vi.fn(async () => ({ ok: false })) }));
const empfang = vi.fn();
vi.mock("../../fahrgemeinschaft/repository.js", () => ({ fahrgemeinschaftenRepository: { liste: async () => FG, empfangBestaetigen: (...a) => empfang(...a) }, fgProblemRepository: { melden: async () => ({}) } }));

const { default: SchichtFahrgemeinschaft } = await import("../components/SchichtFahrgemeinschaft.jsx");

const ME = { id: "ma-1", name: "Erika Muster" };
const knoepfe = (el, out = []) => { if (!el || typeof el !== "object") return out; if (Array.isArray(el)) { el.forEach((x) => knoepfe(x, out)); return out; }
  if (el.props && el.props["data-anker"]) out.push(el); if (el.props) knoepfe(el.props.children, out); return out; };
const komme = (props = {}) => knoepfe(SchichtFahrgemeinschaft({ me: ME, name: ME.name, datum: "2026-11-10", baustelle: "BS-014", ...props })).find((k) => k.props["data-anker"] === "ma-plan-fg-komme");

describe("rev-maheute 1 · « Ich komme » : un double tap n'envoie qu'une fois", () => {
  it("deux taps pendant l'envoi : UN empfangBestaetigen, UN toast", async () => {
    empfang.mockReset(); let fertig; empfang.mockImplementation(() => new Promise((r) => { fertig = r; }));
    const toast = vi.fn();
    const a = komme({ toast }).props.onClick();
    const b = komme({ toast }).props.onClick();      // second rendu, second tap : même Fahrt
    fertig({}); await Promise.all([a, b]);
    expect(empfang).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0][0]).toContain("Bestätigt");
  });
  it("après un échec (hors ligne), un nouveau tap repart", async () => {
    empfang.mockReset(); empfang.mockRejectedValueOnce(new Error("Keine Verbindung")).mockResolvedValue({});
    const toast = vi.fn();
    await komme({ toast }).props.onClick();
    await komme({ toast }).props.onClick();
    expect(empfang).toHaveBeenCalledTimes(2);
    expect(toast.mock.calls.map((c) => c[1])).toEqual(["err", undefined]);
  });
  it("en lecture seule : rien n'est envoyé (garde d'avant inchangée)", async () => {
    empfang.mockReset(); const toast = vi.fn();
    await komme({ toast, nurLesen: true }).props.onClick();
    expect(empfang).not.toHaveBeenCalled();
    expect(toast.mock.calls[0][1]).toBe("warn");
  });
});
