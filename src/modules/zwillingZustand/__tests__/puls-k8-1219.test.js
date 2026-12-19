// ============================================================
//  K-R8 (compte 3, 19.12.2026) — le pouls du Kompass (zustand.js) sous concept:v2_ueberwachung_server_1219.
//   AUS (absente, « aus », « AUS », "", « true ») : une mesure inchangée n'est JAMAIS republiée, même après 30 min (comme hier) ;
//   AN : une mesure inchangée est republiée une fois 30 min passées depuis la dernière publication, jamais avant ; la mesure
//   envoyée est la même (aucun fait ajouté, aucune donnée de plus). Contre-épreuve : la même suite AUS ne publie pas.
//  DONNÉES INVENTÉES ; aucun réseau (porte injectée).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = { werte: {} };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.werte[k] === "an" };
});
import { zustandBeobachten, zustandTorSetzen, _zustandZuruecksetzen, PULS_MS, UEBERWACHUNG_SERVER_SCHALTER } from "../zustand.js";

const M = { gemessen: ["kraftstoff_offen"], fakten: [{ id: "a", titel: "t", frist: null, schwere: "info", daten: { anzahl: 3 } }] };

async function lauf(wert) {
  _zustandZuruecksetzen();
  KARTE.werte = wert === undefined ? {} : { [UEBERWACHUNG_SERVER_SCHALTER]: wert };
  const tor = vi.fn(async () => ({ bestaetigt: 1 }));
  zustandTorSetzen(tor);
  const geplant = [];
  const planen = (f, ms) => geplant.push([f, ms]);
  expect(zustandBeobachten(M, { planen })).toBe(true);
  await geplant[0][0]();   // 1ʳᵉ publication
  const t0 = Date.now();
  const nachher = [];
  for (const dt of [60e3, PULS_MS - 1000, PULS_MS + 1000]) {
    const r = zustandBeobachten(M, { planen, jetzt: t0 + dt });
    nachher.push(r);
    if (r) await geplant[geplant.length - 1][0]();
  }
  return { nachher, tor };
}

beforeEach(() => { KARTE.werte = {}; _zustandZuruecksetzen(); });

describe("pouls K-R8", () => {
  it("PULS_MS = 30 min ; nom de clé", () => {
    expect(PULS_MS).toBe(30 * 60 * 1000);
    expect(UEBERWACHUNG_SERVER_SCHALTER).toBe("concept:v2_ueberwachung_server_1219");
  });
  it("AUS (chaque valeur non « an ») : une mesure inchangée n'est jamais republiée", async () => {
    for (const w of [undefined, "aus", "AUS", "", "true", "AN"]) {
      const { nachher, tor } = await lauf(w);
      expect(nachher, String(w)).toEqual([false, false, false]);
      expect(tor).toHaveBeenCalledTimes(1);
    }
  });
  it("AN : republiée après 30 min seulement, avec la même mesure ; contre-épreuve de la suite AUS", async () => {
    const { nachher, tor } = await lauf("an");
    expect(nachher).toEqual([false, false, true]);
    expect(tor).toHaveBeenCalledTimes(2);
    expect(tor.mock.calls[1]).toEqual(tor.mock.calls[0]);
    expect(tor.mock.calls[1][1]).toEqual({ p_quelle: "kompass", p_herkunft: M.gemessen, p_fakten: M.fakten });
  });
});
