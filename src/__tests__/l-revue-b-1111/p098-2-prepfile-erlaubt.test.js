// l-revue-b (11.11.2026) : banc repris de a/parcours-098-1111 (P098-2, part lib) — verdi par le 3e argument { erlaubt } de prepFile (src/lib/files.js). L appelant App.jsx:13857 est a A.u-app2.
//
// Parcours 098 (Administrator · Lohn & Gehalt › Lohnabrechnungen), au navigateur : MITARBEITER
// Bertil Bornemann, fichier « x.exe » → « Hochladen » → liste « Abgelegte Abrechnungen (1) … x.exe
// 👁 ansehen · Herunterladen ». Le sous-titre de la carte promet « PDF oder Foto » ; seul l'attribut
// `accept` du champ le dit — il ne lie pas (sélecteur « Alle Dateien », glisser-déposer).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prepFile } from "../../lib/files.js";

const ERLAUBT = ["application/pdf", "image/"];
const datei = (name, type, inhalt = "x") => new File([inhalt], name, { type });

// Node n'a pas de FileReader : un lecteur minimal suffit au chemin non-image de prepFile.
let alt;
beforeAll(() => {
  alt = globalThis.FileReader;
  globalThis.FileReader = class { readAsDataURL(f) { f.arrayBuffer().then((b) => { this.result = `data:${f.type};base64,${btoa(String.fromCharCode(...new Uint8Array(b)))}`; this.onload && this.onload(); }); } };
});
afterAll(() => { globalThis.FileReader = alt; });

describe("parcours 098 · une Lohnabrechnung est un PDF ou une photo, rien d'autre", () => {
  it("un .exe est refusé avec une raison lisible", async () => {
    await expect(prepFile(datei("x.exe", "application/x-msdownload", "MZ"), 1600, { erlaubt: ERLAUBT })).rejects.toThrow(/PDF|Foto/);
  });
  it("un fichier sans type est refusé", async () => {
    await expect(prepFile(datei("ohne-typ", ""), 1600, { erlaubt: ERLAUBT })).rejects.toThrow(/PDF|Foto/);
  });
  it("un PDF passe comme avant", async () => {
    const r = await prepFile(datei("lohn.pdf", "application/pdf", "%PDF-1.4"), 1600, { erlaubt: ERLAUBT });
    expect(r.name).toBe("lohn.pdf");
    expect(r.type).toBe("application/pdf");
    expect(r.data.startsWith("data:application/pdf")).toBe(true);
  });
  it("sans `erlaubt`, prepFile garde son comportement d'aujourd'hui (les 43 autres appelants)", async () => {
    const r = await prepFile(datei("notiz.txt", "text/plain", "hallo"), 1600);
    expect(r.type).toBe("text/plain");
  });
});
