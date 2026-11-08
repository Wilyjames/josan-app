// ============================================================
//  R34 · UMLAUTE IM ARCHIV (Auftrag 27.10.2026, Nachweis-Paket/ZIP).
//
//  zip.js setzt das UTF-8-Flag ausdrücklich, „sonst öffnet sich ein
//  Übergabeprotokoll.pdf unter Windows in Mojibake“ — aber `archivName`
//  ersetzte vorher jedes Nicht-ASCII-Zeichen durch „-“:
//  „Übergabeprotokoll Müller.pdf“ wurde „001_-bergabeprotokoll M-ller.pdf“,
//  das Postfach „Mühlheim Süd“ wurde „…_M-hlheim-S-d_….zip“.
// ============================================================
import { describe, it, expect } from "vitest";
import { archivName } from "../logic.js";
import { zipStore } from "../zip.js";

describe("R34 · Dateinamen im Archiv behalten Umlaute", () => {
  it("archivName lässt Buchstaben mit Umlaut und ß stehen", () => {
    expect(archivName("Übergabeprotokoll Müller.pdf", 1, new Set())).toBe("001_Übergabeprotokoll Müller.pdf");
    expect(archivName("Straße_Gößweinstein.jpg", 2, new Set())).toBe("002_Straße_Gößweinstein.jpg");
  });
  it("gefährliche Zeichen werden weiter ersetzt", () => {
    expect(archivName("a/b:c*.pdf", 2, new Set())).toBe("002_a-b-c-.pdf");
    expect(archivName("..\\..\\böse.pdf", 3, new Set())).toBe("003_..-..-böse.pdf");
  });
  it("der Name steht als UTF-8 im ZIP", () => {
    const name = archivName("Übergabeprotokoll.pdf", 1, new Set());
    const z = zipStore({ [name]: new Uint8Array([1, 2, 3]) });
    const text = new TextDecoder().decode(z);
    expect(text).toContain("001_Übergabeprotokoll.pdf");
  });
});

describe("R34 · das Postfach-ZIP heißt wie die Baustelle", () => {
  it("„Mühlheim Süd“ bleibt lesbar im Dateinamen, die Datei „Übergabe Müller.jpg“ im ZIP", async () => {
    const { MEM, setDemo, sSet } = await import("../../../lib/storage.js");
    const { _resetDemo } = await import("../../notifications/repository.js");
    const { dokumentationRepository } = await import("../repository.js");
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); _resetDemo();
    await sSet("file:f-u", { name: "Übergabe Müller.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AA==" });
    const r = await dokumentationRepository.postfachArchiv({ art: "baustelle", titel: "Mühlheim Süd",
      akteur: "Nina", drole: "einsatzleiter", stuecke: [{ dateiId: "f-u", art: "Foto" }] });
    expect(r.name).toMatch(/^Josan_Postfach_Baustelle_Mühlheim-Süd_\d{4}-\d{2}-\d{2}\.zip$/);
    const { unzipSync } = await import("fflate");
    expect(Object.keys(unzipSync(r.daten))).toContain("001_Übergabe Müller.jpg");
  });
});
