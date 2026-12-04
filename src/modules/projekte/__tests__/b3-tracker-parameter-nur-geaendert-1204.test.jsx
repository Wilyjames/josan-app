// ============================================================
//  04.12.2026 · M10-B3 — « PARAMETER SPEICHERN » RÉÉCRIVAIT TOUS LES CHAMPS DEPUIS L'OUVERTURE DE L'ONGLET.
//  TrackerParameter capture le projet au montage (useState(startWerte)) puis envoie TOUS les champs (vide = delete).
//  A ouvre l'onglet (budget vide) ; B pose budget 5000, NT manuel 300, Bestell-Nr. 4711 sur le Los 1 ; A ne change QUE
//  l'Alarm-Schwelle et enregistre → le budget, le NT manuel et la Bestell-Nr. de B étaient effacés. Règle de la maison
//  (F5, feldWert.nurGeaendert) : seuls les champs changés partent. Banc d'écran (miniHooks, comme t51-w5-schirm).
//  ROUGE sur ecb654f141, VERT après. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { miniReact, rendern, finden, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
vi.mock("../../gemeinsam/JosanWahl.jsx", () => ({ default: (p) => ({ type: "jw-temoin", props: p }) }));
vi.mock("../../../components/DatumFeld.jsx", () => ({ default: (p) => ({ type: "datum-temoin", props: p }) }));
const R = await import("react");
const { default: TrackerParameter } = await import("../components/TrackerParameter.jsx");

const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
const offen = { id: "p-b3", tracker: {}, vertrag: { auftraggeber: "B3-AG" }, lose: [{ id: "los_1", projektNr: "B3-1", positionen: [] }] };
let patches = [];
const el = () => <TrackerParameter projekt={offen} darf onSpeichern={async (p) => { patches.push(p); }} />;
beforeEach(() => { zuruecksetzen(); patches = []; });

describe("B3 · Parameter : seuls les champs changés partent", () => {
  it("A change l'Alarm-Schwelle ; B a posé entre-temps budget, NT manuel, Bestell-Nr. → ils restent (avant : effacés)", async () => {
    let b = await rendern(el(), R);
    finden(b, "data-testid", "tp-alarm")[0].props.onChange({ target: { value: "30" } });
    b = await rendern(el(), R);
    finden(b, "data-testid", "tp-speichern")[0].props.onClick(); await ruhe();
    expect(patches).toHaveLength(1);
    const frisch = { ...offen, vertrag: { auftraggeber: "B3-AG", vergabeNr: "B3-V-9" }, lose: [{ id: "los_1", projektNr: "B3-1", positionen: [], budgetNetto: 5000, ntManuellNetto: 300, bestellNr: "4711" }] };
    const neu = patches[0](frisch);
    expect(neu.tracker.alarm).toBe(0.3);
    expect(neu.lose[0]).toMatchObject({ budgetNetto: 5000, ntManuellNetto: 300, bestellNr: "4711" });
    expect(neu.vertrag).toMatchObject({ auftraggeber: "B3-AG", vergabeNr: "B3-V-9" });
  });
  it("vider un champ qu'on a soi-même vu rempli l'efface encore (le geste voulu reste possible)", async () => {
    const proj = { ...offen, lose: [{ id: "los_1", projektNr: "B3-1", positionen: [], bestellNr: "4711" }] };
    const e = () => <TrackerParameter projekt={proj} darf onSpeichern={async (p) => { patches.push(p); }} />;
    let b = await rendern(e(), R);
    const feld = finden(b, "data-testid", "tp-bestell").length ? "tp-bestell" : null;
    const inputs = feld ? finden(b, "data-testid", feld) : finden(b, "value", "4711");
    inputs[0].props.onChange({ target: { value: "" } });
    b = await rendern(e(), R);
    finden(b, "data-testid", "tp-speichern")[0].props.onClick(); await ruhe();
    expect(patches[0](proj).lose[0].bestellNr).toBeUndefined();
  });
});
