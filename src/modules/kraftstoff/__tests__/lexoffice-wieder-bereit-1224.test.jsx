// A4 (24.12.2026) — abandonné pendant le contrôle (20261224013600) : « Wieder bereit machen » remet la ligne à la Freigabe, rien ne part. Données inventées.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const karte = { "kraftstoff:lexoffice_status_1201": "an" };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
let zeilen = [];
const from = vi.fn(() => ({ select: () => ({ order: () => ({ limit: async () => ({ data: zeilen, error: null }) }) }) }));
const rpc = vi.fn(async () => ({ data: { status: "wartet_freigabe" }, error: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { from: (...x) => from(...x), rpc: (...x) => rpc(...x) } }));
const L = await import("../lexofficeStatus.js");
const { default: LexofficeStatus } = await import("../components/LexofficeStatus.jsx");
const Z = (x) => ({ id: 1, beleg_id: "b-1", teil_id: null, status: "aufgegeben", letzter_fehler: "suche:umfang", beleg_datum: "2026-12-02", betrag_gesendet: "15.00", betrag_aktuell: "15.00", datei_ids: ["d"], ...x });
const bild = async (x, drole = "kraftstoff") => { zeilen = [Z(x)]; L.lexofficeCacheLeeren(); await L.lexofficeZeilenLaden(); return renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole={drole} />); };
const KNOPF = "kraftstoff.lexoffice-wieder-bereit";
beforeEach(() => { rpc.mockClear(); });

describe("lexoffice · wieder bereit", () => {
  it("le bouton seulement là où aucun autre ne reprend la ligne", async () => {
    for (const f of ["suche:umfang", "suche:antwort", "suche:400:x"]) { const h = await bild({ letzter_fehler: f }); expect(h, f).toContain(KNOPF); expect(h, f).not.toContain("Erneut an Lexoffice"); }
    for (const x of [{ letzter_fehler: "suche:500:" }, { letzter_fehler: "suche:401:" }, { letzter_fehler: "suche:mehrdeutig" }, { letzter_fehler: "voucher:409:" }, { lexoffice_voucher_id: "v" }, { status: "fehler" }, { status: "gesendet" }, { zurueckgezogen_am: "2026-12-03" }, { lease_bis: "2099-01-01" }])
      expect(await bild(x), JSON.stringify(x)).not.toContain(KNOPF);
    expect(await bild({}, "lohn")).not.toContain(KNOPF);   // lecture seule
  });
  it("le geste : une seule porte, jamais une Freigabe ; la ligne attend ensuite « An Lexoffice freigeben »", async () => {
    await bild({});
    await L.lexofficeWiederBereit("b-1", null);
    expect(rpc.mock.calls).toEqual([["kraftstoff_lexoffice_wieder_bereit", { p_beleg_id: "b-1", p_teil_id: null }]]);
    const h = renderToStaticMarkup(<LexofficeStatus belegId="b-1" drole="kraftstoff" />);
    expect(h).toContain("An Lexoffice freigeben"); expect(h).not.toContain(KNOPF);
  });
  it("un refus du serveur se dit", async () => {
    await bild({}); rpc.mockResolvedValueOnce({ data: null, error: { message: "Nur ein bei der Prüfung abgebrochener Beleg wird wieder bereit" } });
    await expect(L.lexofficeWiederBereit("b-1")).rejects.toThrow("Nur ein bei der Prüfung");
  });
});
