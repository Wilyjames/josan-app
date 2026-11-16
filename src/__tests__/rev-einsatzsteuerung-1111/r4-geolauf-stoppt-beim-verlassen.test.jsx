// ============================================================
//  REVUE einsatzsteuerung 11.11 · R4 — LA COURSE DE LA MATRICE S'ARRÊTE
//  QUAND L'ÉCRAN PART, ET UN DOUBLE TAP N'EN LANCE PAS DEUX.
//
//  GeoLauf n'avait aucun effet de démontage : quitter l'écran (ou la bascule
//  téléphone/bureau qui remonte DispoFalte) laissait la boucle Nominatim/OSRM
//  tourner sans bouton Stopp, et le nouvel écran en relançait une seconde —
//  deux appels par seconde, contre la règle du service public. Et deux taps
//  sur « Matrix füllen » avant le re-rendu lançaient deux boucles.
//  Crochets remplacés, vrai gestionnaire. Monde inventé.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const effekte = [];
let refs = [], ri = 0;
vi.mock("react", async (orig) => {
  const vrai = await orig();
  return { ...vrai,
    useState: (a) => [typeof a === "function" ? a() : a, () => {}],
    useRef: (v) => { if (!refs[ri]) refs[ri] = { current: v }; return refs[ri++]; },
    useEffect: (f) => { effekte.push(f); } };
});
let takte = 0, parallel = 0, maxParallel = 0;
vi.mock("../../modules/einsatzsteuerung/logic.js", async (orig) => {
  const vrai = await orig();
  return { ...vrai, GEO_PAUSE_MS: 0,
    fehlendeStrecken: () => [{ schluessel: "k", art: "ma", von: "A", nach: "B" }],
    geoFortschritt: () => ({ gesamt: 1, offen: 1, alle: 1, fertig: 0, restSekunden: 1, ohneStart: [] }),
    geoTakt: async ({ matrix }) => { takte++; parallel++; maxParallel = Math.max(maxParallel, parallel); await new Promise((r) => setTimeout(r, 1)); parallel--; return { matrix, versuche: {}, ergebnis: vrai.GEO_ERGEBNIS.AUFGEGEBEN }; } };
});
vi.mock("../../modules/einsatzsteuerung/repository.js", () => ({ distanzRepository: { setzenViele: async () => {} } }));

const { default: GeoLauf } = await import("../../modules/einsatzsteuerung/components/GeoLauf.jsx");

function finden(el, pred) {
  if (Array.isArray(el)) { for (const k of el) { const r = finden(k, pred); if (r) return r; } return null; }
  if (!el || typeof el !== "object" || !el.props) return null;
  if (pred(el)) return el;
  return finden(el.props.children, pred);
}
const rendern = () => { ri = 0; return GeoLauf({ matrix: {}, mitarbeiter: [], baustellen: [], tt: (x) => x, toast: () => {} }); };
const knopf = (t) => finden(rendern(), (e) => e.type === "button" && [].concat(e.props.children).includes(t));

beforeEach(() => { effekte.length = 0; refs = []; takte = 0; parallel = 0; maxParallel = 0; });

describe("R4 · GeoLauf", () => {
  it("démonter l'écran arrête la boucle", async () => {
    const lauf = knopf("Matrix füllen").props.onClick();
    await new Promise((r) => setTimeout(r, 20));
    const vorher = takte;
    expect(vorher).toBeGreaterThan(0);
    expect(effekte.length).toBeGreaterThan(0);
    for (const f of effekte) { const c = f(); if (typeof c === "function") c(); }
    await lauf;
    expect(takte - vorher).toBeLessThanOrEqual(1);
  });
  it("deux taps avant le re-rendu : une seule course", async () => {
    const b = knopf("Matrix füllen");
    const l1 = b.props.onClick(); const l2 = b.props.onClick();
    await new Promise((r) => setTimeout(r, 20));
    for (const r of refs) if (r && r.current === true) r.current = false;
    await Promise.all([l1, l2]);
    expect(takte).toBeGreaterThan(0);
    expect(maxParallel).toBe(1);
  });
});
