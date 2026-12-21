// T51 · W1 — la pastille et la facette : AUS = rien (aucune lecture), AN sans droit = rien, AN + droit = le rendu.
// Rendu superficiel (le dépôt n'a ni DOM ni @testing-library) : rev-projekte-1111-flach.js.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { QueryClientContext } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { flach, alle } from "../../modules/projekte/__tests__/rev-projekte-1111-flach.js";
import { NACHTRAG_TRACKER_SCHALTER } from "../../modules/projekte/einsatzProjekt.js";
import { WOCHENPLAN_PROJEKTE_QK } from "../../modules/projekte/wochenplanProjekte.js";
import { P1, kasten, woche } from "./_welt.js";

const ziel = vi.hoisted(() => ({ zuSchirm: vi.fn() }));
vi.mock("../../modules/suche/ziel.js", async (orig) => ({ ...(await orig()), zuSchirm: ziel.zuSchirm }));
const lesen = vi.hoisted(() => vi.fn(async () => []));
vi.mock("../../modules/projekte/repository.js", async (orig) => { const m = await orig(); return { ...m, projekteRepository: { ...m.projekteRepository, liste: lesen } }; });

const { default: EinsatzProjektChip } = await import("../../modules/projekte/components/EinsatzProjektChip.jsx");
const { default: ProjektFacette } = await import("../../modules/projekte/components/ProjektFacette.jsx");

const P2 = { id: "p2", titel: "Zweite", lose: [{ id: "z", projektNr: "9001", titel: "Los 020" }] };
const b = kasten([{ pnr: "9002", titel: "A" }, { pnr: "9001", titel: "A" }, { pnr: "", titel: "X" }, { pnr: "9001", titel: "A" }]);
const ktx = new Map([[QueryClientContext, queryClient]]);
/** Rend jusqu'au DOM : la couche extérieure (interrupteur, droit) puis l'intérieure. */
const tief = (Comp, props) => { const a = flach(Comp, props, { kontexte: ktx }); return a && typeof a.type === "function" ? flach(a.type, a.props, { kontexte: ktx }) : a; };

beforeEach(() => { queryClient.clear(); ziel.zuSchirm.mockClear(); lesen.mockClear(); });
afterEach(() => { _readFromFuerBank(null); queryClient.clear(); });

describe("pastille du Kasten", () => {
  it("AUS (défaut) : rien, et la liste des projets n'est PAS lue", () => {
    _readFromFuerBank({});
    expect(flach(EinsatzProjektChip, { block: b, d: 0, drole: "master" }, { kontexte: ktx })).toBe(null);
    expect(lesen).not.toHaveBeenCalled();
  });
  it("AN sans le droit `projekte` : rien", () => {
    _readFromFuerBank({ [NACHTRAG_TRACKER_SCHALTER]: "an" });
    expect(flach(EinsatzProjektChip, { block: b, d: 0, drole: "mitarbeiter" }, { kontexte: ktx })).toBe(null);
  });
  it("AN + droit : « Projekt · Los », cliquable → zuSchirm(projekte, projekt:<id>, extra.oeffnen=nachtraege)", () => {
    _readFromFuerBank({ [NACHTRAG_TRACKER_SCHALTER]: "an" });
    queryClient.setQueryData(WOCHENPLAN_PROJEKTE_QK, [P1]);
    const el = tief(EinsatzProjektChip, { block: b, d: 0, drole: "master" });
    expect(el.type).toBe("button"); expect(el.props["data-art"]).toBe("los"); expect(el.props.children).toBe("📁 Strecke Erfunden · Los Los 011");
    el.props.onClick();
    expect(ziel.zuSchirm).toHaveBeenCalledWith("projekte", "projekt:p1", { extra: { oeffnen: "nachtraege", losId: "los_9002" } });
  });
  it("AN + droit, E3 : « mehrdeutig » avec les Lose possibles, SANS clic", () => {
    _readFromFuerBank({ [NACHTRAG_TRACKER_SCHALTER]: "an" });
    queryClient.setQueryData(WOCHENPLAN_PROJEKTE_QK, [P1, P2]);
    const el = tief(EinsatzProjektChip, { block: b, d: 1, drole: "master" });
    expect(el.type).toBe("span"); expect(el.props["data-art"]).toBe("mehrdeutig"); expect(el.props.onClick).toBeUndefined();
    expect(el.props.children).toContain("Strecke Erfunden · Los Los 010"); expect(el.props.children).toContain("Zweite · Los Los 020");
  });
  it("AN + droit, sans projet, ou liste pas encore lue : rien", () => {
    _readFromFuerBank({ [NACHTRAG_TRACKER_SCHALTER]: "an" });
    expect(tief(EinsatzProjektChip, { block: b, d: 0, drole: "master" })).toBe(null);   // pas encore lue
    queryClient.setQueryData(WOCHENPLAN_PROJEKTE_QK, [P1]);
    expect(tief(EinsatzProjektChip, { block: b, d: 2, drole: "master" })).toBe(null);
  });
});

describe("facette « Projekt / Los »", () => {
  const filters = { status: "", kunde: "", ma: "", funktion: "", auto: false };
  it("AUS (défaut) : rien, aucune lecture", () => {
    _readFromFuerBank({});
    expect(flach(ProjektFacette, { week: woche(b), filters, setFilters: () => {}, drole: "master" }, { kontexte: ktx })).toBe(null);
    expect(lesen).not.toHaveBeenCalled();
  });
  it("AN sans droit : rien", () => {
    _readFromFuerBank({ [NACHTRAG_TRACKER_SCHALTER]: "an" });
    expect(flach(ProjektFacette, { week: woche(b), filters, setFilters: () => {}, drole: "mitarbeiter" }, { kontexte: ktx })).toBe(null);
  });
  it("AN + droit : « Projekt: alle » puis les options ; un choix pose filters.projekt, « alle » le retire", () => {
    _readFromFuerBank({ [NACHTRAG_TRACKER_SCHALTER]: "an" });
    queryClient.setQueryData(WOCHENPLAN_PROJEKTE_QK, [P1]);
    const setFilters = vi.fn();
    const el = tief(ProjektFacette, { week: woche(b), filters, setFilters, drole: "master" });
    const opt = alle(el, (n) => n.type === "option").map((n) => n.props.value);
    expect(opt).toEqual(["", "p:p1", "l:p1:los_9002", "l:p1:los_9001", "k:"]);
    el.props.onChange({ target: { value: "l:p1:los_9002" } });
    const f = setFilters.mock.calls[0][0];
    expect(f.projekt.schluessel).toBe("l:p1:los_9002"); expect(f.projekt.passt(b, 0)).toBe(true); expect(f.projekt.passt(b, 1)).toBe(false);
    el.props.onChange({ target: { value: "" } });
    expect("projekt" in setFilters.mock.calls[1][0]).toBe(false);
  });
});
