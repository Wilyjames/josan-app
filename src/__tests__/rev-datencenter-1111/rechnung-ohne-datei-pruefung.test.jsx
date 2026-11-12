// ============================================================
//  REV-DATENCENTER 1111 · R2 — TRANCHÉ selon la recommandation (délégation
//  de le propriétaire du 10.11) : une Rechnung confirmée par son NUMÉRO seul
//  (Ausgangstabelle, Vorschlag 1:1 — `rechnungRepository.bestaetigen` ne
//  demande pas de fichier) n'est plus « nicht verwendbar — die Datei lässt
//  sich nicht lesen » dans la Prüfung : il n'y a pas de fichier à lire, et
//  le panneau ne reproche pas ce qu'il n'a pas mesuré (§12.1). Une pièce
//  qui DEVRAIT avoir un fichier reste reprochée.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return reactDoppel(await orig());
});
const { krochenNeu, rendern, knopfMit, textVon } = await import("../mod-datencenter-1111/_werkbank.js");
const { default: DokumentPruefung } = await import("../../modules/datencenter/components/DokumentPruefung.jsx");
const { sammleDokumente, wendeOverlayAn } = await import("../../modules/datencenter/logic.js");

beforeEach(() => krochenNeu());
const zeilen = (q) => wendeOverlayAn(sammleDokumente(q), {});
const RZ = { "2026-11-02|0": { nr: "R-2026-117", betrag: 1250.5, ts: "2026-11-05T09:00:00Z", von: "Banc Chefin" } };

describe("R2 · la Rechnung confirmée sans fichier", () => {
  it("le monde du banc : une Rechnung, sans fichier, avec son numéro", () => {
    const z = zeilen({ rechnungZuordnung: RZ });
    expect(z.map((d) => [d.kategorie, d.dateiId, d.belegNr])).toEqual([["rechnung", null, "R-2026-117"]]);
  });

  it("seule, elle ne fait pas de panneau rouge", () => {
    expect(rendern(DokumentPruefung, { dokumente: zeilen({ rechnungZuordnung: RZ }), baustellen: [] })).toHaveLength(0);
  });

  it("à côté d'un scan sans fichier : seul le scan est reproché", () => {
    const dokumente = [...zeilen({ rechnungZuordnung: RZ }), { id: "md:rev-scan", dateiId: null, name: "Scan.pdf", kategorie: "ma_dokument", bezug: "X", bearbStatus: "neu" }];
    const k = rendern(DokumentPruefung, { dokumente, baustellen: [] });
    const reiter = knopfMit(k, "Qualität");
    expect(textVon(reiter.el)).toMatch(/^⚠ 1 /);
    reiter.el.props.onClick();
    const t = rendern(DokumentPruefung, { dokumente, baustellen: [] }).map((n) => (n.tag === "b" ? textVon(n.el) : "")).join("|");
    expect(t).toContain("Scan.pdf");
    expect(t).not.toContain("Rechnung R-2026-117");
  });
});
