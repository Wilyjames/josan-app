// ============================================================
//  LÜCKE G18 (Audit 21 F2) · EIN ABGELEHNTES DOKUMENT IST KEINE SACKGASSE.
//
//  Das Modell (`DOKUMENT_UEBERGAENGE`, objekt.js) lässt aus „abgelehnt“ nur
//  „archiviert“ zu; die Korrektur ist eine NEUE, verkettete Version
//  (`versionAnlegen` prüft den Zustand nicht). Die Ansicht bot bei
//  „abgelehnt“ und „zurück erhalten“ trotzdem „Als gesendet markieren“
//  (Refus `kein_uebergang`) und keinen Knopf „Neue Version anlegen“.
//  Dieser Banc rendert die Ansicht je Zustand und liest die Knöpfe.
// ============================================================
import fs from "node:fs";
import path from "node:path";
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
});

// 21-F7 · die Versionsliste: welche Fassung gilt, Rettungsfassungen, Vorgänger per id.
describe("21-F7 · Versionsliste eindeutig", () => {
  const v = (id, version, extra) => O.normDokument({ ...dok(O.Z_ENTWURF), id, wurzel: "dok-f7", version, ...extra });
  const v1 = v("dok-f7", 1, { zustand: O.Z_UNTERSCHRIEBEN });
  const v2a = v("dok-f7-b", 2, { vorgaenger: "dok-f7", erstelltAm: "2026-10-27T08:00:00Z", zustand: O.Z_ARCHIVIERT });
  const v2b = v("dok-f7-c", 2, { vorgaenger: "dok-f7", erstelltAm: "2026-10-28T08:00:00Z" });
  const v4 = v("dok-f7-d", 4, { vorgaenger: "dok-f7", erstelltAm: "2026-10-29T08:00:00Z", zustand: O.Z_ABGELEHNT });
  const html = (kette, d) => renderToStaticMarkup(createElement(DokumentAnsicht, {
    dokument: d, kette, gabarit: gabaritFuerDokument(d), darfSchreiben: false, akteur: "x" }));
  it("doppelte Version: eindeutige testids, genau eine „gilt“, die andere „Rettungsfassung“", () => {
    const h = html([v1, v2a, v2b], v2b);
    expect(h).toContain('data-testid="dka-version-2-dok-f7-b"');
    expect(h).toContain('data-testid="dka-version-2-dok-f7-c"');
    expect(h.split('data-testid="dka-version-gilt"').length - 1).toBe(1);
    expect(h.split('data-testid="dka-version-rettung"').length - 1).toBe(1);
    const gilt = h.indexOf("dka-version-gilt");
    expect(h.lastIndexOf("dka-version-2-dok-f7-c", gilt)).toBeGreaterThan(h.lastIndexOf("dka-version-2-dok-f7-b", gilt));
  });
  it("„folgt auf Version“ liest den Vorgänger per id, nicht version − 1", () => {
    const h = html([v1, v4], v4);
    const t = h.replace(/<!-- -->/g, "");
    expect(t).toContain("folgt auf Version 1<");
    expect(t).not.toContain("folgt auf Version 3<");
  });
});

// 21-F12 · Archivieren-Dialog und Toast nach Vorlage.
describe("21-F12 · Archivieren sagt „Dokument“, wenn es kein LN ist", () => {
  const SRC = fs.readFileSync(path.resolve("src/modules/dateien/components/DokumentAnsicht.jsx"), "utf8");
  it("Titel und Toast hängen an istLnw", () => {
    expect(SRC).toContain('titel: istLnw ? tt("Leistungsnachweis archivieren?") : tt("Dokument archivieren?")');
    expect(SRC).toContain('toast(istLnw ? tt("Leistungsnachweis archiviert.") : tt("Dokument archiviert."))');
  });
});
