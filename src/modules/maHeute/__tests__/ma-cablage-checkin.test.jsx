// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — relecture C.rel-k4 (L2 rejeté) : LA CLÉ DU CHECK-IN EST GARDÉE.
//  ① une seule fabrique (checkinRef), appelée par l'onglet Anträge ET par Heute ;
//     la clé de Heute = celle de l'onglet Anträge pour la même Schicht ; ordre épinglé ;
//  ② HeuteCheckin rendu avec un checkinBuchen ESPION : la clé passée, puis
//     statusMelden("vorort") ; ③ rien en lecture seule ni hors du jour ;
//  ④ statusMelden en échec : l'homme le lit (toast « warn »).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const SA = { checkins: [], laedt: false, checkinBuchen: vi.fn(async () => ({})) };
vi.mock("../../antraege/hooks.js", () => ({ useSonstigeAntraege: () => SA }));
const statusMeldenSpion = vi.fn(async () => ({ ok: true, zeile: {} }));
vi.mock("../../antraege/checkinStatus.js", async () => ({ ...(await vi.importActual("../../antraege/checkinStatus.js")), statusMelden: (...a) => statusMeldenSpion(...a) }));

const { checkinRef } = await import("../../antraege/logic.js");
const { weekEinsaetze } = await import("../../../lib/woche.js");
const { heuteSchichten } = await import("../logic.js");
const { checkinAusfuehren } = await import("../checkin.js");
const { HeuteCheckin } = await import("../components/HeuteHeld.jsx");

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const MO = "2026-11-09";
const zelle = (name) => ({ perDay: [{}, { gemeldet: name, funktion: "150" }, {}, {}, {}, {}, {}] });
const WEEK = { tag: "KW46", monday: MO, blocks: [{ titles: [], days: [] }, { titles: ["", "BS-014"], days: [{}, { uhrzeit: "07:00-16:00" }], pers: [zelle("Erika Muster")] }] };
const DATA = { stammdaten: { mitarbeiter: [] }, weeks: [WEEK] };
const DIENSTAG = new Date("2026-11-10T06:30:00");
const ME = { id: "ma-1", name: "Erika Muster" };

beforeEach(() => { SA.checkinBuchen.mockClear(); SA.checkins = []; statusMeldenSpion.mockClear(); statusMeldenSpion.mockImplementation(async () => ({ ok: true, zeile: {} })); });

describe("① une seule clé", () => {
  it("ordre épinglé : <KW>:<block>:<tag>:<maId>", () => {
    expect(checkinRef({ tag: "KW46" }, { block: 2, tag: 5 }, "ma-1")).toBe("KW46:2:5:ma-1");
  });
  it("la clé de Heute = celle de l'onglet Anträge pour la même Schicht", () => {
    const e = weekEinsaetze(WEEK).find((x) => x.name === "Erika Muster");
    const [s] = heuteSchichten(DATA, ME.name, ME.id, DIENSTAG);
    expect(s.ref).toBe(checkinRef(WEEK, e, ME.id));
    expect(s.ref).toBe("KW46:1:1:ma-1");
  });
  it("plus aucune clé construite à la main", () => {
    const anr = lies("../../antraege/components/MaSonstigeAntraege.jsx");
    expect(anr).toContain("ref: checkinRef(week, e, me.id),");
    expect(lies("../logic.js")).toContain("ref: checkinRef(week, e, maId),");
    for (const t of [anr, lies("../logic.js")]) expect(t).not.toMatch(/`\$\{week\.tag\}:\$\{e\.block\}/);
  });
});

describe("② ③ ④ le geste, avec des espions", () => {
  const schicht = () => heuteSchichten(DATA, ME.name, ME.id, DIENSTAG)[0];
  it("② le bouton de Heute réserve la MÊME clé, puis statusMelden(\"vorort\")", async () => {
    const el = HeuteCheckin({ me: ME, schicht: { ...schicht(), dd: new Date() }, nurLesen: false, toast: () => {} });
    expect(el.props["data-anker"]).toBe("heute.checkin");
    await el.props.onClick();
    expect(SA.checkinBuchen).toHaveBeenCalledTimes(1);
    expect(SA.checkinBuchen.mock.calls[0][0]).toMatchObject({ zuweisungRef: "KW46:1:1:ma-1", mitarbeiterId: "ma-1", baustelle: "BS-014" });
    expect(statusMeldenSpion).toHaveBeenCalledTimes(1);
    expect(statusMeldenSpion.mock.calls[0][0]).toMatchObject({ ref: "KW46:1:1:ma-1", status: "vorort" });
  });
  it("③ lecture seule : AUCUN bouton (absent, pas grisé — A 16:11Z, FIX-HEUTE) et AUCUN appel", async () => {
    const el = HeuteCheckin({ me: ME, schicht: { ...schicht(), dd: new Date() }, nurLesen: true, toast: () => {} });
    expect(el).toBeNull();
    expect(SA.checkinBuchen).not.toHaveBeenCalled();
    expect(statusMeldenSpion).not.toHaveBeenCalled();
    // le geste lui-même refuse aussi la lecture seule (deuxième garde, checkin.js)
    const r = await checkinAusfuehren({ sa: SA, me: ME, schicht: schicht(), nurLesen: true, statusMelden: statusMeldenSpion });
    expect(r.ok).toBe(false);
    expect(SA.checkinBuchen).not.toHaveBeenCalled();
  });
  it("③ hors du jour de la Schicht : aucun appel", async () => {
    const r = await checkinAusfuehren({ sa: SA, me: ME, schicht: schicht(), tagFehler: "nur heute", statusMelden: statusMeldenSpion });
    expect(r.ok).toBe(false);
    expect(SA.checkinBuchen).not.toHaveBeenCalled();
  });
  it("④ statusMelden en échec : l'homme le lit", async () => {
    statusMeldenSpion.mockImplementation(async () => ({ ok: false, fehler: "Status nicht gespeichert" }));
    const toast = vi.fn();
    const r = await checkinAusfuehren({ sa: SA, me: ME, schicht: schicht(), toast, statusMelden: statusMeldenSpion });
    expect(r).toEqual({ ok: true, status: false });
    expect(toast).toHaveBeenLastCalledWith("Status nicht gespeichert", "warn");
  });
  it("déjà eingecheckt : « Vor Ort seit … » et plus de bouton", () => {
    SA.checkins = [{ zuweisungRef: "KW46:1:1:ma-1", am: "2026-11-10T05:52:00Z", stufe: "puenktlich" }];
    const html = renderToStaticMarkup(HeuteCheckin({ me: ME, schicht: schicht(), toast: () => {} }));
    expect(html).toContain("heute.checkin.ok");
    expect(html).toContain("Vor Ort seit");
  });
});
