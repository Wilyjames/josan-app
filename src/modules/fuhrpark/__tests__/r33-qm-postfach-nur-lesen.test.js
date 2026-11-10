// ============================================================
//  R33 · FUHRPARK — QM SIEHT DAS FAHRZEUGPOSTFACH, SCHREIBT ES NICHT.
//
//  Koordinator, 27.10 : « fzpostfach für QM : LASSEN » (Inhaber : QM sieht
//  alle Menüs nur lesend) — « prüfe nur, dass QM dort nichts schreiben kann ».
//  Die Tabelle (030300) öffnet QM das Menü ; geprüft wird beides : das Tor
//  verweigert jede Schreib-Geste des Postfachs, und der Schirm ist für QM ein
//  `<fieldset disabled>`, in dem nur Lese-Gesten (LeseKnopf) laufen.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { darfFuhrparkSchreiben, ansichtenVon } from "../../../lib/roles.js";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { fuhrparkRepository } from "../repository.js";

const QM = { name: "QM-Probe", rolle: "Qualitätsmanagement", drole: "qm" };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); setVerlaufAkteur(QM); });
afterAll(() => { setRechteZeilen([]); setVerlaufAkteur(null); });

describe("R33 — QM im Fahrzeugpostfach : lesen ja, schreiben nein", () => {
  it("die Tabelle öffnet QM das Postfach (030300), die Matrix gibt ihm kein Schreibrecht", () => {
    expect(setRechteZeilen([
      { rolle: "qualitaetsmanagement", permission: "ansicht.fzpostfach" },
      { rolle: "qualitaetsmanagement", permission: "fuhrpark.select" },
    ])).toBe(true);
    expect(ansichtenVon("qm")).toContain("fzpostfach");
    setRechteZeilen([]);
    expect(darfFuhrparkSchreiben("qm")).toBe(false);
  });

  it("das Tor verweigert jede Schreib-Geste des Postfachs", async () => {
    const nein = /Keine Berechtigung: Rolle „Qualitätsmanagement“ darf im Bereich „Fuhrpark“ nicht schreiben/;
    await expect(fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "f1", art: "sonstiges", titel: "x", dateiId: "d1", dateiName: "x.pdf", wer: "QM" })).rejects.toThrow(nein);
    await expect(fuhrparkRepository.fahrzeugDokumentLoeschen({ id: "doc1", grund: "Test" })).rejects.toThrow(nein);
    await expect(fuhrparkRepository.protokollWiderrufen("p1", "Test", "QM", { rolle: "qm" })).rejects.toThrow(nein);
  });

  it("der Schirm : fzpostfach liegt im fieldset disabled, die Schreib-Gesten sind echte Knöpfe", () => {
    const src = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
    expect(src).toContain("const nurLesen = !darfFuhrparkSchreiben(drole, schreibRechte);");
    expect(src).toMatch(/case "fzpostfach": +return <div className="jt-tor" data-anker="fzpostfach"><PostfachTab/);
    expect(src).toMatch(/<fieldset disabled[^>]*>\s*\{inhalt\}/);
    expect(src).not.toMatch(/createPortal/);   // die Postfach-Box bleibt im fieldset
    const box = src.slice(src.indexOf("function FahrzeugPostfach("), src.indexOf("function PostfachTab("));
    expect(box).toMatch(/<button className="btn-prim fp-einst-btn" data-anker="fuhrpark-postfach-hochladen"/);
    expect(box).toMatch(/<button className="linkbtn no-print" data-anker="fuhrpark-postfach-loeschen"/);
    // audit 10.11 (écrans M3) : l'impression du QR (ProtokollTab, dans cette tranche) n'écrit rien — elle est permise aussi
    for (const m of box.matchAll(/<LeseKnopf[^>]*onClick=\{([^}]*)\}/g)) expect(m[1]).toMatch(/onClose|oeffnen|druckeQrEtiketten/);
  });
});
