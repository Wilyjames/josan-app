// ============================================================
//  LÜCKE G18 (Audit 21 F2) · EIN ABGELEHNTES DOKUMENT IST KEINE SACKGASSE.
//
//  Das Modell (`DOKUMENT_UEBERGAENGE`, objekt.js) lässt aus „abgelehnt“ nur
//  „archiviert“ zu; die Korrektur ist eine NEUE, verkettete Version
//  (`versionAnlegen` prüft den Zustand nicht). Die Ansicht bot bei
//  „abgelehnt“ und „zurück erhalten“ trotzdem „Als gesendet markieren“
//  (Refus `kein_uebergang`) und keinen Knopf „Neue Version anlegen“.
//  Dieser Banc rendert die Ansicht je Zustand und liest die Knöpfe.
//  09.11.2026 (Audit-Business) : übernommen aus fix/luecken-dokumente (947fa07492, nie im Train),
//  nur der G18-Teil ; 21-F7/21-F12 (mittel) bleiben offen.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), modusFuer: () => "kv" }));

await import("../../../lib/dokument/pdf.js");
const O = await import("../../../lib/dokument/objekt.js");
const { gabaritFuerDokument } = await import("../../../lib/dokument/gabarite.js");
const DokumentAnsicht = (await import("../components/DokumentAnsicht.jsx")).default;

const dok = (zustand) => O.normDokument({ id: "dok-g18-" + zustand.replace(/\W/g, ""), wurzel: "dok-g18", version: 1,
  vorlage: "baustellen-checkliste", vorlageVersion: "3", zustand, felder: {},
  zeitraum: { von: "2026-10-26", bis: "2026-10-26" }, erstelltAm: "2026-10-26T08:00:00Z" });
const knoepfe = (zustand) => {
  const d = dok(zustand);
  const html = renderToStaticMarkup(createElement(DokumentAnsicht, {
    dokument: d, kette: [d], gabarit: gabaritFuerDokument(d), darfSchreiben: true, akteur: "Frida Muster",
    onZustand: async () => ({}), onNeueVersion: async () => ({}),
  }));
  return { senden: html.includes('data-testid="dka-senden"'), neu: html.includes('data-testid="dka-neue-version"') };
};

describe("G18 · abgelehnt → neue Version, nie „Als gesendet markieren“", () => {
  it("abgelehnt: kein „Als gesendet markieren“, aber „Neue Version anlegen“", () => {
    expect(O.uebergangPruefen(O.Z_ABGELEHNT, O.Z_GESENDET)).not.toBeNull();
    expect(knoepfe(O.Z_ABGELEHNT)).toEqual({ senden: false, neu: true });
  });

  it("zurück erhalten: „Als gesendet markieren“ verbietet das Modell, also kein Knopf", () => {
    expect(O.uebergangPruefen(O.Z_ZURUECK, O.Z_GESENDET)).not.toBeNull();
    expect(knoepfe(O.Z_ZURUECK).senden).toBe(false);
  });

  it("jeder Zustand: der Knopf „Als gesendet markieren“ erscheint genau dann, wenn das Modell den Übergang erlaubt", () => {
    for (const z of O.DOKUMENT_ZUSTAENDE) {
      expect(knoepfe(z).senden, z).toBe(O.uebergangPruefen(z, O.Z_GESENDET) === null);
    }
  });

  it("unverändert: Entwurf ohne neue Version, unterschrieben mit neuer Version", () => {
    expect(knoepfe(O.Z_ENTWURF)).toEqual({ senden: true, neu: false });
    expect(knoepfe(O.Z_UNTERSCHRIEBEN)).toEqual({ senden: false, neu: true });
  });

  it("abgelehnt: der Hinweis nennt den Weg (neue, verkettete Version)", () => {
    const d = dok(O.Z_ABGELEHNT);
    const html = renderToStaticMarkup(createElement(DokumentAnsicht, { dokument: d, kette: [d], gabarit: gabaritFuerDokument(d), darfSchreiben: true, akteur: "x" }));
    expect(html).toContain('data-testid="dka-hinweis-version"');
    expect(html).toContain("Dieses Dokument wurde abgelehnt.");
  });
});
