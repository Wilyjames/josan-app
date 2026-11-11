// ============================================================
//  11.11.2026 · AUDIT einsatzsteuerung — F8, F9, F10, F11 (distances, mesure).
//  F8  un kilométrage illisible (NaN — OSRM répond une route sans `distance`)
//      se rangeait « geschrieben » dans une case vide NON définitive : la file
//      la redemandait sans fin, un appel toutes les 1,1 s.
//  F9  une case ABANDONNÉE (endgueltig) s'affichait « wird berechnet », le
//      motif qui promet « ça se résoudra tout seul » — elle ne sera jamais
//      redemandée.
//  F10 deux chantiers à la même adresse (casse, espaces) demandaient un trajet
//      A → A au service public.
//  F11 la médiane d'écart s'affichait « 10.350000000000001 % ».
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { geoTakt, GEO_ERGEBNIS, fehlendeStrecken, planungsDistanz, distanzAnzeige, DISTANZ_GRUND,
  MATRIX_ART, matrixSchreiben, systematischeFehler, systematikText } from "../logic.js";
import { holenMitQuelle } from "../strecke-holen.js";

afterEach(() => { vi.unstubAllGlobals(); });
const S = { art: MATRIX_ART.MA_BAU, von: "Hafenweg 1, Mainz", nach: "Bahnhofstr. 1, Alzey" };

describe("F8 — un kilométrage illisible ne fait plus tourner la file sans fin", () => {
  it("NaN est une panne : rien n'est écrit, l'essai est compté, puis la case est abandonnée", async () => {
    let matrix = {}, versuche = {}; const ergebnisse = [];
    for (let i = 0; i < 6; i++) {
      const strecken = fehlendeStrecken(matrix, { mitarbeiter: [{ id: "m1", start: S.von }], baustellen: [S.nach] });
      if (!strecken.length) break;
      const r = await geoTakt({ matrix, strecken, versuche, holen: async () => ({ km: NaN, quelle: "route" }), jetzt: (i + 1) * 5000, letzterAufruf: i * 5000 });
      ergebnisse.push(r.ergebnis); matrix = r.matrix; versuche = r.versuche;
    }
    expect(ergebnisse).toEqual([GEO_ERGEBNIS.NETZ, GEO_ERGEBNIS.NETZ, GEO_ERGEBNIS.NETZ, GEO_ERGEBNIS.AUFGEGEBEN]);
    expect(fehlendeStrecken(matrix, { mitarbeiter: [{ id: "m1", start: S.von }], baustellen: [S.nach] })).toHaveLength(0);
  });
  it("la source : une route OSRM sans distance retombe sur la Luftlinie, jamais sur NaN", async () => {
    vi.stubGlobal("fetch", async (url) => ({ ok: true, status: 200, json: async () => (String(url).includes("router.project-osrm.org")
      ? { routes: [{}] } : [{ lat: String(url).includes("Mainz") ? "50.0" : "49.7", lon: "8.2", display_name: "x" }]) }));
    const r = await holenMitQuelle(S);
    if (!r.fehler) expect(Number.isFinite(r.km), JSON.stringify(r)).toBe(true);
  });
});

describe("F9 — une case abandonnée ne promet plus « wird berechnet »", () => {
  it("endgueltig → un motif qui ne se résout pas tout seul", () => {
    const m = matrixSchreiben({}, S, { km: null, endgueltig: true, grund: "Zieladresse nicht gefunden" });
    const d = planungsDistanz(m, S);
    expect(d.km).toBeNull();
    expect(d.grund).not.toBe(DISTANZ_GRUND.NICHT_BERECHNET);
    expect(distanzAnzeige(d).text).not.toBe("wird berechnet");
  });
  it("une case simplement absente reste « wird berechnet » (témoin)", () => {
    expect(distanzAnzeige(planungsDistanz({}, S)).text).toBe("wird berechnet");
  });
});

describe("F10 — pas de trajet d'une adresse vers elle-même", () => {
  it("deux Baustellen à la même adresse ne demandent rien", () => {
    expect(fehlendeStrecken({}, { mitarbeiter: [], baustellen: ["Bahnhofstr. 1, Mainz", "bahnhofstr. 1,  mainz"] })).toHaveLength(0);
    expect(fehlendeStrecken({}, { mitarbeiter: [], baustellen: ["Bahnhofstr. 1, Mainz", "Hafenweg 1, Mainz"] })).toHaveLength(1);
  });
});

describe("F11 — la médiane d'écart se lit à une décimale", () => {
  it("six écarts de 10,1 à 10,6 % → 10,4 %, pas 10.350000000000001", () => {
    const zeilen = [10.1, 10.2, 10.3, 10.4, 10.5, 10.6].map((p, i) => ({ ref: { baustelle: "Nordstrecke", i }, achsen: { stunden: { vergleichbar: true, prozent: p } } }));
    const b = systematischeFehler(zeilen);
    const mit = b.filter((x) => x.medianProzent != null);
    expect(mit.length).toBeGreaterThan(0);
    for (const x of mit) {
      expect(String(x.medianProzent)).toMatch(/^-?\d+(\.\d)?$/);
      expect(systematikText(x)).not.toMatch(/\d\.\d{3,}/);
    }
  });
});
