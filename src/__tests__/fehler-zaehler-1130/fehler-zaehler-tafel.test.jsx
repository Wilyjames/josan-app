// ============================================================
//  CLIENT-FEHLER-ZÄHLER (M3, 30.11.2026) — la carte de la Diagnose.
//   ① au montage : AUCUNE requête (lecture seulement sur « Laden ») ;
//   ② uebersichtLaden : rpc client_fehler_uebersicht(p_tage 7), une erreur remonte ;
//   ③ DiagnoseView monte la carte à côté de la Warteschlange.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const rpc = vi.fn(async () => ({ data: [], error: null }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
const { default: ClientFehlerTafel } = await import("../../modules/diagnose/components/ClientFehlerTafel.jsx");
const { uebersichtLaden, UEBERSICHT_TAGE } = await import("../../modules/diagnose/clientFehler.js");

describe("carte Diagnose « Fehler · SQLSTATE »", () => {
  it("① le rendu ne lit rien", () => {
    const html = renderToStaticMarkup(<ClientFehlerTafel />);
    expect(html).toContain("SQLSTATE");
    expect(html).toContain("Laden");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("② uebersichtLaden lit client_fehler_uebersicht sur 7 jours ; l'erreur remonte", async () => {
    const z = [{ tag: "2026-11-30", ziel: "rpc:lohn_freigeben", sqlstate: "42501", n: 3 }];
    const client = { rpc: vi.fn(async () => ({ data: z, error: null })) };
    expect(await uebersichtLaden(client)).toEqual(z);
    expect(client.rpc).toHaveBeenCalledWith("client_fehler_uebersicht", { p_tage: UEBERSICHT_TAGE });
    const refus = { code: "42501", message: "nur Administration" };
    await expect(uebersichtLaden({ rpc: async () => ({ data: null, error: refus }) })).rejects.toBe(refus);
    expect(await uebersichtLaden({ rpc: async () => ({ data: null, error: null }) })).toEqual([]);
  });
  it("③ DiagnoseView monte la carte", () => {
    const s = readFileSync("src/modules/diagnose/components/DiagnoseView.jsx", "utf8");
    expect(s).toContain('import ClientFehlerTafel from "./ClientFehlerTafel.jsx";');
    expect(s).toMatch(/<WarteschlangeTafel( nurLesen=\{nl\})? \/><ClientFehlerTafel( darf=\{[^}]+\)\})? \/>/);   // AUDIT-FIX modB 08.12 (B05) : la carte reçoit le miroir de config.write ; fix-gros2 9ad1e3aad1 : la Warteschlange reçoit nurLesen={nl}
  });
});
