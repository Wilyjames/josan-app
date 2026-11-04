// ============================================================
//  04.11.2026 · AUD-D08-412 (Business-Audit) — « Als gesendet markieren » et
//  « In der App unterschreiben » étaient actifs avec des Pflichtangaben
//  ouvertes, et refusaient après le clic. Règle S38 : le bouton dit pourquoi
//  AVANT le clic. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: () => false, modusFuer: () => "kv" }));
const { normDokument } = await import("../../lib/dokument/objekt.js");
await import("../../lib/dokument/pdf.js");
const { lnwGabarit } = await import("../../lib/lnwVordruck.js");
const { LNW_FWD } = await import("../../lib/kunden.js");
const DokumentAnsicht = (await import("../../modules/dateien/components/DokumentAnsicht.jsx")).default;

const dok = (extra = {}) => normDokument({
  id: "dok-412", wurzel: "dok-412", version: 1, vorlage: "LNW-FWD", vorlageVersion: "1", zustand: "zu ergänzen",
  felder: {}, zeitraum: { von: "2026-11-02", bis: "2026-11-02" }, erstelltAm: "2026-11-02T08:00:00Z",
  zuErgaenzen: [{ feld: "sakra", label: "Sakra", pflicht: true, grund: "keine Sakra" }], ...extra,
});
const knopf = (html, id) => (html.match(new RegExp(`<button[^>]*${id}[^>]*>`)) || [""])[0];
const rendern = (d) => renderToStaticMarkup(createElement(DokumentAnsicht, {
  dokument: d, kette: [d], gabarit: lnwGabarit(LNW_FWD, { blaetter: [] }).gabarit, darfSchreiben: true, akteur: "Frida Muster",
  onUnterschreiben: () => {},
}));

describe("AUD-D08-412 · grisés avec leur motif avant le clic", () => {
  it("Pflichtangabe ouverte : « Als gesendet markieren » et « In der App unterschreiben » sont grisés et disent pourquoi", () => {
    const html = rendern(dok());
    const senden = knopf(html, 'data-testid="dka-senden"');
    expect(senden).toContain('disabled=""');
    expect(senden).toContain("Solange Pflichtangaben fehlen");
    const sign = knopf(html, 'data-anker="dokument.pdf-ansicht.unterschreiben"');
    expect(sign).toContain('disabled=""');
    expect(sign).toContain("Solange Pflichtangaben fehlen, wird nicht unterschrieben.");
  });
  it("rien d'ouvert : les deux boutons sont actifs", () => {
    const html = rendern(dok({ zuErgaenzen: [], zustand: "Entwurf" }));
    expect(html).toContain('data-testid="dka-senden"');
    expect(knopf(html, 'data-testid="dka-senden"')).not.toContain('disabled=""');
    expect(knopf(html, 'data-anker="dokument.pdf-ansicht.unterschreiben"')).not.toContain('disabled=""');
  });
});

// 04.11.2026 · AUD-D08-413 — « Unterschriften · 0 / 2 » au-dessus de 7 zones sans distinction visible.
describe("AUD-D08-413 · le compteur des signatures dit ce qu'il compte", () => {
  it("le titre nomme le total digital, puis les zones papier ; chaque zone porte sa nature", () => {
    const html = rendern(dok({ zuErgaenzen: [], zustand: "Entwurf" }));
    const h4 = (html.match(/<h4>Unterschriften[^<]*<\/h4>/) || [""])[0];
    expect(h4).toMatch(/Unterschriften · digital 0 \/ \d+/);
    expect(h4).toMatch(/Papier: \d+/);
    expect(html).toContain('class="wchip slate">Papier<');
    expect(html).toContain('class="wchip slate">digital<');
  });
});
