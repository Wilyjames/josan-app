// ============================================================
//  MOD-DATENCENTER 1111 · ④ — UN LOHN-EXPORT N'EST PAS « NICHT VERWENDBAR ».
//
//  Décision 28 (05.09.2026, logic.js § 13) : la pièce d'un fichier de paie
//  sorti N'A PAS de fichier, exprès — le DATEV part sur le disque de celui
//  qui clique, le centre n'en garde que la pièce et l'empreinte ; « un export
//  n'est pas une tâche ». Le panneau PRÜFUNG, lui, jugeait toute entrée sans
//  `dateiId` « unlesbar » : chaque export de chaque mois sortait donc en
//  rouge, « nicht verwendbar — die Datei lässt sich nicht lesen », pour la
//  paie, la Chefin et le Master. Une alarme permanente sur un état voulu.
//
//  Ce qui reste reproché : toute AUTRE entrée sans fichier (la règle d'avant).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("./_werkbank.js");
  return reactDoppel(await orig());
});

const { krochen, krochenNeu, rendern, knopfMit, textVon } = await import("./_werkbank.js");
const { default: DokumentPruefung } = await import("../../modules/datencenter/components/DokumentPruefung.jsx");
const { sammleDokumente, wendeOverlayAn } = await import("../../modules/datencenter/logic.js");

beforeEach(() => krochenNeu());

const zeilen = (quellen) => wendeOverlayAn(sammleDokumente(quellen), {});
const EXPORTE = [
  { id: "x-2026-09", typ: "DATEV", monat: "2026-09", datei: "DATEV-2026-09.csv", ts: "2026-10-02T08:00:00Z", akteur: "Banc Lohn", status: "aktuell" },
  { id: "x-2026-10", typ: "DATEV", monat: "2026-10", datei: "DATEV-2026-10.csv", ts: "2026-11-02T08:00:00Z", akteur: "Banc Lohn", status: "aktuell" },
];
// Une entrée qui DEVRAIT avoir son fichier et ne l'a pas : la règle d'avant.
// 11.11 rev-datencenter (R2, TRANCHÉ) : la Rechnung confirmée par son seul numéro a un fichier
// FACULTATIF — elle ne sert plus d'exemple ; une pièce de Personalakte nommée « scan » dont le
// fichier manque, si (même exigence : une seule reprochée, et c'est elle).
const OHNE_DATEI = { id: "md:banc-scan-1", dateiId: null, name: "Scan R-77.pdf", kategorie: "ma_dokument", bezug: "Banc-Person", bearbStatus: "bearbeitet" };

describe("PRÜFUNG · Qualität", () => {
  it("les pièces de la décision 28 n'ont pas de fichier (le monde du banc est bien celui de la faute)", () => {
    const z = zeilen({ lohnExporte: EXPORTE });
    expect(z).toHaveLength(2);
    expect(z.every((d) => d.id.startsWith("lohnexport:") && !d.dateiId)).toBe(true);
  });

  it("deux Lohn-Exporte seuls : le panneau n'a rien à reprocher, il ne s'affiche pas", () => {
    const k = rendern(DokumentPruefung, { dokumente: zeilen({ lohnExporte: EXPORTE }), baustellen: [] });
    expect(k, "aucun panneau").toHaveLength(0);
  });

  it("une autre entrée sans fichier reste reprochée — et elle seule est comptée", () => {
    const dokumente = [...zeilen({ lohnExporte: EXPORTE }), OHNE_DATEI];
    let k = rendern(DokumentPruefung, { dokumente, baustellen: [] });
    const reiter = knopfMit(k, "Qualität");
    expect(reiter, "l'onglet Qualität").toBeTruthy();
    expect(textVon(reiter.el)).toMatch(/^⚠ 1 /);
    reiter.el.props.onClick();
    k = rendern(DokumentPruefung, { dokumente, baustellen: [] });
    const text = k.map((n) => (n.tag === "b" ? textVon(n.el) : "")).join("|");
    expect(text).toContain("Scan R-77.pdf");
    expect(text).not.toContain("DATEV-2026-09.csv");
    expect(krochen.zustaende[0]).toBe("qualitaet");
  });
});
