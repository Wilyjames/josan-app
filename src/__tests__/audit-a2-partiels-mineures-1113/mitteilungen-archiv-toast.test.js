// FAUTE-A2-partiels-36 (audit 13.11, mineure) — « Unterhaltung archiviert » seulement quand c'est vrai. Monde inventé.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { archivToast } from "../../modules/mitteilungen/archivWort.js";

describe("FAUTE-A2-partiels-36 · toast d'archivage", () => {
  it("{ fehler: keinFaden } → échec, en erreur", () => {
    expect(archivToast({ fehler: "keinFaden" })).toEqual({ text: "Archivieren fehlgeschlagen", art: "err" });
  });
  it("{ schon: true } → « war schon archiviert »", () => {
    expect(archivToast({ schon: true, archiviertAm: "2026-11-01" }).text).toBe("Unterhaltung war schon archiviert");
  });
  it("témoin : { archiviertAm } → « Unterhaltung archiviert »", () => {
    expect(archivToast({ archiviertAm: "2026-11-13" }).text).toBe("Unterhaltung archiviert");
  });
  it("l'écran lit la réponse de la porte", () => {
    const d = fs.readFileSync(path.resolve(process.cwd(), "src/modules/mitteilungen/components/MitteilungenZentrale.jsx"), "utf8");
    expect(d).toContain("const r = await chatRepository.archivieren(z.faden.konvId");
    expect(d).toContain("const w = archivToast(r); toast(tt(w.text), w.art);");
  });
});
