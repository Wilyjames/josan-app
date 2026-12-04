// ============================================================
//  04.12.2026 · M10-B3 — LE FORMULAIRE NT-ANTRAG GARDAIT UN SEUL clientRequestId POUR TOUS LES LOSE.
//  TrackerAntrag.jsx : `const [crid] = useState(...)` ; changer de Los vidait la saisie (D4) mais gardait l'identifiant.
//  Enregistrer le Los A, choisir le Los B, enregistrer : nachtragErfassen retrouvait le Nachtrag de A par son
//  clientRequestId (repository.js, « Schon im Register ») → AUCUN Nachtrag pour B. Banc sur le modèle de t51-w5-schirm.
//  ROUGE sur ecb654f141, VERT après. DONNÉES INVENTÉES.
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

describe("B3 · un Los = un geste = un clientRequestId", () => {
  it("Los A enregistré, puis Los B dans le même formulaire → deux identifiants différents (avant : le même)", async () => {
    let b = await rendern(el(), R);
    finden(b, "data-testid", "nt-antrag-register")[0].props.onClick(); await ruhe();
    b = await rendern(el(), R);
    finden(b, "data-testid", "nt-antrag-los")[0].props.onChange({ target: { value: "los_B" } });
    b = await rendern(el(), R);
    finden(b, "data-testid", "nt-antrag-register")[0].props.onClick(); await ruhe();
    const ids = erfassen.mock.calls.map(([a]) => [a.ref, a.clientRequestId]);
    expect(ids.map((x) => x[0])).toEqual(["lv:los_A", "lv:los_B"]);
    expect(ids[1][1]).toMatch(/^ntantrag-/);
    expect(ids[1][1]).not.toBe(ids[0][1]);
  });
  it("double clic sur le même Los : un seul identifiant reste (la garde du geste ne change pas)", async () => {
    const b = await rendern(el(), R);
    const knopf = finden(b, "data-testid", "nt-antrag-register")[0];
    knopf.props.onClick(); knopf.props.onClick(); await ruhe();
    expect(new Set(erfassen.mock.calls.map(([a]) => a.clientRequestId)).size).toBe(1);
  });
});
