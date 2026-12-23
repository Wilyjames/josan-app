// ============================================================
//  P4-LN-AUTO (23.12.2026) — L'ÉCRAN DU LN BÜRO MONTRE LE BON PREMIER GESTE, PUIS LE SUIVANT.
//  Aucune Sakra au plan : rien ne manque, signer est ouvert, libérer dit pourquoi il attend ;
//  une fois signé par le bureau, libérer s'ouvre. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
_readFromFuerBank({ "ln:projekt_buero_1203": "an", "ln:freigabe_buero_lnprojekt_1204": "an" });
const { normDokument } = await import("../../../lib/dokument/objekt.js");
await import("../../../lib/dokument/pdf.js");
const { lnwGabarit } = await import("../../../lib/lnwVordruck.js");
const { lnwGabaritVariante } = await import("../../../lib/lnwInfragoBuero.js");
const { LNW_INFRAGO } = await import("../../../lib/kunden.js");
const GABARIT = lnwGabaritVariante(lnwGabarit(LNW_INFRAGO, { blaetter: [] }).gabarit, "infrago_buero");
const DokumentAnsicht = (await import("../components/DokumentAnsicht.jsx")).default;

const dok = (extra = {}) => normDokument({
  id: "dok-p4", wurzel: "dok-p4", version: 1, vorlage: "LNW-INFRAGO", vorlageVersion: "1", zustand: "zu ergänzen", lnProjekt: "p-of1",
  felder: {}, zeitraum: { von: "2026-11-02", bis: "2026-11-02" }, erstelltAm: "2026-11-02T08:00:00Z",
  zuErgaenzen: [{ feld: "sakra", label: "Sakra", pflicht: true, grund: "keine Sakra" }], ...extra,
});
const knopf = (html, id) => (html.match(new RegExp(`<button[^>]*${id}[^>]*>`)) || [""])[0];
const rendern = (d, extra = {}) => {
  const html = renderToStaticMarkup(createElement(DokumentAnsicht, {
    dokument: d, kette: [d], gabarit: GABARIT, darfSchreiben: true, akteur: "Frida Muster",
    einsaetze: [{ name: "P-Arbeiter", funktion: "130 SIPO", datum: "2026-11-02" }], empfaenger: [],
    onUnterschreiben: () => {}, onFreigeben: () => {}, ...extra }));
  const out = { sign: knopf(html, 'data-anker="dokument.pdf-ansicht.unterschreiben"'), frei: knopf(html, 'data-testid="dka-freigeben"') };
  expect(out.sign && out.frei, "les deux boutons sont à l'écran").toBeTruthy();
  return { ...out, html };
};

describe("LN Büro, sans Sakra", () => {
  it("avant la signature : signer est ouvert et mis en avant ; libérer est gris et dit pourquoi", () => {
    const { sign, frei } = rendern(dok());
    expect(sign).toContain("btn-prim");
    expect(sign).not.toContain('disabled=""');
    expect(frei).toContain('disabled=""');
    expect(frei).toContain("Freigabe erst nach der Unterschrift des LN-Managements");
  });
  it("après la signature du bureau : libérer est ouvert et mis en avant", () => {
    const { frei } = rendern(dok({ variante: "infrago_buero", unterschriften: [{ zone: "ln_management", name: "Frida Muster", zeit: "2026-11-03T08:00:00Z", bild: "data:image/png;base64,iVBORw0KGgo=" }] }));
    expect(frei).toContain("btn-prim");
    expect(frei).not.toContain('disabled=""');
  });
  it("projet qui lève l'obligation de signer : libérer est ouvert tout de suite", () => {
    const { frei } = rendern(dok(), { bueroProjekt: { id: "p-of1", ln_modus: "infrago_buero", unterschrift_vor_freigabe: false } });
    expect(frei).not.toContain('disabled=""');
  });
  it("« Sakra » n'est écrit nulle part comme manquant", () => {
    const { html } = rendern(dok());
    expect(html).not.toContain("keine Sakra");
    expect(html).toMatch(/data-testid="dka-zustand">Entwurf</);
  });
  it("un vrai trou : signer est gris et le nomme ; chaque trou a son bouton de confirmation", () => {
    const d = dok({ zuErgaenzen: [{ feld: "sakra", label: "Sakra", pflicht: true, grund: "x" }, { feld: "bestellnummer", label: "Bestellnummer", pflicht: true, grund: "fehlt" }] });
    const { sign, html } = rendern(d, { onPflichtQuittieren: () => {} });
    expect(sign).toContain('disabled=""');
    expect(sign).toContain("Bestellnummer");
    expect(html.match(/data-testid="dka-quittieren"/g)).toHaveLength(1);
  });
});
