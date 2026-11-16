// A.l-p028 (11.11.2026) wagon 2 · R5 — dépôt de fichiers et fonctions edge.
// « Payload too large », « The object exceeded the maximum allowed size »,
// « mime type … is not supported » : phrase générale ou nu ; « Edge Function
// returned a non-2xx status code » : nu.
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
const still = (f) => { const w = console.warn; console.warn = () => {}; try { return f(); } finally { console.warn = w; } };
const k = (e) => still(() => fehlerKlartext(e));
const FR = /\b(est|une?|les?|pas|que|par|il|moi|ici|vide|illisible|absente?s?)\b|n.est|s.écrit|préfixe/i;
const TECH = /state:|app_state|[a-z]+_[a-z]+|PGRST|SQLSTATE|undefined|\bnull\b|Error\b|chunk|JSON|constraint|relation|schema/;

describe("R5 · fichiers et fonctions edge", () => {
  for (const roh of ["Payload too large", "The object exceeded the maximum allowed size", "HTTP 413", "Request Entity Too Large"])
    it(`« ${roh} » → zu groß`, () => { expect(k(roh)).toBe("Die Datei ist zu groß."); });
  for (const roh of ["mime type image/heic is not supported", "Unsupported Media Type", "status 415", "invalid_mime_type"])
    it(`« ${roh} » → Format`, () => { expect(k(roh)).toBe("Dieses Dateiformat wird nicht unterstützt."); });
  it("Edge Function non-2xx → Server", () => {
    expect(k("Edge Function returned a non-2xx status code")).toMatch(/^Der Server ist gerade nicht erreichbar/);
    expect(k("push_probe: FunctionsHttpError: Edge Function returned a non-2xx status code")).toMatch(/^Der Server ist gerade nicht erreichbar/);
  });
  it("Edge Function injoignable → Netz", () => {
    expect(k("FunctionsFetchError: Failed to send a request to the Edge Function")).toMatch(/^Keine Verbindung/);
  });
  it("avec Kopf : « Hochladen fehlgeschlagen: Payload too large »", () => {
    expect(k("Hochladen fehlgeschlagen: Payload too large")).toBe("Hochladen fehlgeschlagen — Die Datei ist zu groß.");
  });
  it("témoin : phrase allemande intacte", () => {
    for (const s of ["Die Datei ist größer als 10 MB", "413 Belege exportiert"]) expect(k(s)).toBe(s);
  });
});
