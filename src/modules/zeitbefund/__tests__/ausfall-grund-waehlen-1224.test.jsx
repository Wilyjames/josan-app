// « nicht durchgeführt » était refusé d'office : la porte veut un motif, et la liste des motifs ne s'ouvrait qu'APRÈS l'écriture.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => { const m = miniReact(await orig()); const memo = (f) => f;
  return { ...m, memo, default: { ...m.default, memo } }; });
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: () => ({ data: undefined, isLoading: false, isError: false }),
  useQueryClient: () => ({ invalidateQueries: async () => {}, setQueryData: () => {} }) }));
vi.mock("../../gemeinsam/JosanWahl.jsx", () => ({ default: (p) => <div {...p} /> }));   // la liste nue : ses props, sans son volet
const R = await import("react");
const { setDemo, setGlobalDemo } = await import("../../../lib/storage.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { leererZeitbefund } = await import("../logic.js");
const { zeitbefundRepository } = await import("../repository.js");
const { AUSFALL_GRUENDE } = await import("../../durchfuehrung/logic.js");
const { default: Zeiterfassung } = await import("../components/Zeiterfassung.jsx");

const zb = (status = "offen", grundId = null) => {
  const z = leererZeitbefund({ sid: "S-1224", tag: "2026-12-07", person: { name: "Testperson Erfunden" }, ort: { weekTag: "07.12-13.12.26", bi: 0, d: 0, pi: 1 } });
  z.plan = { von: "07:00", bis: "15:00", netto: 450, funktion: "150 SA", baustelle: "PRÜFSTAND", kunde: null, status: null };
  z.durchfuehrung = { ...z.durchfuehrung, status, grundId }; return z;
};
const zeichne = (z = zb()) => rendern(<Zeiterfassung zeitbefunde={[z]} sicht="durchfuehrung" drole="einsatzleiter" klaerungen={[]}
  anwesen={{}} ist={{}} durchfuehrung={{}} antraege={[]} conf={{}} onKlaerung={null} />, R);
const eins = (b, a) => finden(b, "data-anker", a)[0];
const waehle = (b, a, value) => eins(b, a).props.onChange({ target: { value } });
let setzen;
beforeEach(() => { zuruecksetzen(); setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); vi.restoreAllMocks();
  setzen = vi.spyOn(zeitbefundRepository, "durchfuehrungSetzen").mockResolvedValue({ ok: true }); });

describe("« nicht durchgeführt » : d'abord le motif, puis l'écriture", () => {
  it("le choix ouvre les motifs sans écrire ; le motif écrit une fois, avec les deux", async () => {
    let b = await zeichne(); expect(eins(b, "ze-durch-grund")).toBeUndefined();
    waehle(b, "ze-durch-wahl", "nicht_durchgefuehrt"); b = await zeichne();
    expect(setzen).not.toHaveBeenCalled(); expect(eins(b, "ze-durch-wahl").props.value).toBe("nicht_durchgefuehrt");
    waehle(b, "ze-durch-grund", ""); expect(setzen).not.toHaveBeenCalled();
    waehle(b, "ze-durch-grund", AUSFALL_GRUENDE[0].id); await Promise.resolve();
    await vi.waitFor(() => expect(setzen).toHaveBeenCalledTimes(1));
    expect(setzen.mock.calls[0][0]).toMatchObject({ status: "nicht_durchgefuehrt", grundId: AUSFALL_GRUENDE[0].id });
  });
  it("revenir à un autre choix ferme les motifs", async () => {
    let b = await zeichne(); waehle(b, "ze-durch-wahl", "nicht_durchgefuehrt"); b = await zeichne();
    waehle(b, "ze-durch-wahl", "offen"); b = await zeichne();
    expect(eins(b, "ze-durch-grund")).toBeUndefined(); expect(setzen).not.toHaveBeenCalled();
  });
  it("« durchgeführt » s'écrit tout de suite, comme avant", async () => {
    const b = await zeichne(); waehle(b, "ze-durch-wahl", "durchgefuehrt");
    await vi.waitFor(() => expect(setzen).toHaveBeenCalledTimes(1));
  });
});
