// ============================================================
//  T51 · W5 — banc de l'ÉCRAN TrackerAntrag (M1.ba-01, 12.11.2026). On tape sur les éléments rendus.
//  Plan : docs/T51-W5-PLAN.md §4 ; §8-1 ; E10, E11 du propriétaire (M1 10:58Z).
//  Rouge sans W5 : TrackerAntrag.jsx n'existe pas. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const erfassen = vi.fn(async (args) => ({ id: "nt_neu", nr: "N-010", status: "erfasst", ...args }));
vi.mock("../repository.js", () => ({ projekteRepository: { nachtragErfassen: (...a) => erfassen(...a) } }));
const pdfBauen = vi.fn(async () => ({ titel: "Nachtrags-Antrag" }));
vi.mock("../export.js", () => ({ ntAntragPdf: (...a) => pdfBauen(...a) }));
const gedruckt = vi.fn(async () => {});
vi.mock("../../../lib/export/pdf.js", () => ({ erzeugePremiumPdf: (...a) => gedruckt(...a) }));
// JosanWahl (gemeinsam, banc à part) a besoin du DOM pour sa feuille : ici, un témoin qui garde son contrat (value, onChange, options).
vi.mock("../../gemeinsam/JosanWahl.jsx", () => ({ default: (p) => ({ type: "jw-temoin", props: p }) }));
const R = await import("react");
const { default: TrackerAntrag } = await import("../components/TrackerAntrag.jsx");

const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); await vi.dynamicImportSettled(); for (let k = 0; k < 20; k++) await Promise.resolve(); };
const pos = (n) => Array.from({ length: n }, (_, i) => ({ nr: `01.${String(i + 1).padStart(3, "0")}`, kurztext: `Leistung ${i + 1}`, einheit: "St", preis: 10 }));
const losT = (n, vorschlag) => ({ positionen: pos(n).map((p, i) => ({ nr: p.nr, kurztext: p.kurztext, preis: 10, gesamt: 100, mengeBezahlt: 90, rest: 10, restAnteil: 0.1,
  status: i === 0 ? "Alarm – NT beantragen" : "OK", ntVorschlag: i === 0 ? vorschlag : 0, ntBedarf: 0 })), kpi: { budget: 1000, restNetto: 100, restAnteil: 0.1, statusKurz: "Alarm" } });
const LOSE = [
  { los: { id: "los_A", projektNr: "L-A", titel: "Los A", positionen: pos(17) }, losT: losT(17, 40) },
  { los: { id: "los_B", projektNr: "L-B", titel: "Los B", positionen: pos(3) }, losT: losT(3, 5) },
];
const PROJEKT = { id: "p1", pnr: "P-1", vertrag: { auftraggeber: "AG Beispiel" } };
let NT = [];
const el = (extra = {}) => <TrackerAntrag projekt={PROJEKT} lose={LOSE} losId="los_A" param={{ mwst: 0.19 }} nachtraege={NT} akteur="GF (erfunden)" darf toast={() => {}} {...extra} />;
const zeilen = (b) => finden(b, "data-testid", "nt-antrag-zeile");
const eingabe = (b, i) => finden(b, "data-testid", "nt-antrag-eingabe")[i];

beforeEach(() => { zuruecksetzen(); erfassen.mockClear(); pdfBauen.mockClear(); gedruckt.mockClear(); NT = []; });

describe("T51 W5 · TrackerAntrag — la saisie", () => {
  it("le Los présélectionné : ses 17 lignes ; « ▶ » sur la seule ligne proposée ; sommes affichées", async () => {
    const b = await rendern(el(), R);
    expect(zeilen(b)).toHaveLength(17);
    expect(zeilen(b).filter((z) => z.props["data-beantragt"] === "1").map((z) => z.props["data-nr"])).toEqual(["01.001"]);
    expect(text(finden(b, "data-testid", "nt-antrag-summen")[0])).toMatch(/NACHTRAG NETTO 400,00 €/);
  });
  it("K = 0 → « Menge 0 – kein Nachtrag », plus de « ▶ », « Ins Register übernehmen » grisé", async () => {
    let b = await rendern(el(), R);
    eingabe(b, 0).props.onChange({ target: { value: "0" } });
    b = await rendern(el(), R);
    expect(text(finden(b, "data-testid", "nt-antrag-refus")[0])).toBe("Menge 0 – kein Nachtrag");
    expect(zeilen(b).filter((z) => z.props["data-beantragt"] === "1")).toHaveLength(0);
    expect(finden(b, "data-testid", "nt-antrag-register")[0].props.disabled).toBe(true);
  });
  it("D4 : changer de Los VIDE la saisie", async () => {
    let b = await rendern(el(), R);
    eingabe(b, 0).props.onChange({ target: { value: "7" } });
    b = await rendern(el(), R);
    expect(eingabe(b, 0).props.value).toBe("7");
    const wahl = finden(b, "data-testid", "nt-antrag-los")[0];
    expect(text(wahl)).toContain("L-B · Los B");                                // les deux Lose sont proposés…
    wahl.props.onChange({ target: { value: "los_B" } });                       // …choisir le Los B
    b = await rendern(el(), R);
    expect(zeilen(b)).toHaveLength(3);
    expect(eingabe(b, 0).props.value).toBe("");
  });
});

describe("T51 W5 · TrackerAntrag — « Ins Register übernehmen » et « PDF »", () => {
  it("un nachtragErfassen : erfasst, ref lv:<losId>, typ budget, betrag = netto, positions L > 0, nrKunde, clientRequestId", async () => {
    let b = await rendern(el(), R);
    finden(b, "data-testid", "nt-antrag-nrkunde")[0].props.onChange({ target: { value: "AG-12" } });
    b = await rendern(el(), R);
    finden(b, "data-testid", "nt-antrag-register")[0].props.onClick(); await ruhe();
    expect(erfassen).toHaveBeenCalledTimes(1);
    const [args, wer] = erfassen.mock.calls[0];
    expect(args).toMatchObject({ projektId: "p1", ref: "lv:los_A", typ: "budget", betrag: 400, nrKunde: "AG-12",
      positionen: [{ nr: "01.001", kurztext: "Leistung 1", einheit: "St", preis: 10, menge: 40 }] });
    expect(args.clientRequestId).toMatch(/^ntantrag-/);
    expect(wer).toBe("GF (erfunden)");
  });
  it("sans le droit : pas de bouton « Ins Register übernehmen » ; le PDF reste", async () => {
    const b = await rendern(el({ darf: false }), R);
    expect(finden(b, "data-testid", "nt-antrag-register")).toHaveLength(0);
    expect(finden(b, "data-testid", "nt-antrag-pdf")).toHaveLength(1);
  });
  it("PDF d'un brouillon : ntAntragPdf sans Nachtrag, puis le rendu ; après l'enregistrement, AVEC le Nachtrag (E11)", async () => {
    let b = await rendern(el(), R);
    finden(b, "data-testid", "nt-antrag-pdf")[0].props.onClick(); await ruhe();
    expect(pdfBauen).toHaveBeenCalledTimes(1);
    expect(pdfBauen.mock.calls[0][0]).toMatchObject({ nachtrag: null, eingaben: {} });
    expect(gedruckt).toHaveBeenCalledTimes(1);
    b = await rendern(el(), R);
    finden(b, "data-testid", "nt-antrag-register")[0].props.onClick(); await ruhe();
    NT = [{ id: "nt_neu", nr: "N-010", status: "erfasst" }];
    b = await rendern(el(), R);
    finden(b, "data-testid", "nt-antrag-pdf")[0].props.onClick(); await ruhe();
    expect(pdfBauen.mock.calls[1][0].nachtrag).toMatchObject({ id: "nt_neu", nr: "N-010" });
    expect(pdfBauen.mock.calls[1][1]).toEqual({ akteur: "GF (erfunden)" });
  });
  it("peint à vide sans contrat (audit-schirm-rendu) : aucun plantage, un message", async () => {
    const b = await rendern(<TrackerAntrag />, R);
    expect(finden(b, "data-testid", "nt-antrag")).toHaveLength(1);
    expect(finden(b, "data-testid", "nt-antrag-tabelle")).toHaveLength(0);
  });
});
