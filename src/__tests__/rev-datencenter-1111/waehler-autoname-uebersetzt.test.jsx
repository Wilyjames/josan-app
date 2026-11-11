// ============================================================
//  REV-DATENCENTER 1111 · R4 — LA BOÎTE « AUS DEM DATENCENTER WÄHLEN »
//  DEMANDE LE TRADUCTEUR POUR LE NOM QUE LE CENTRE POSE LUI-MÊME.
//
//  La vue principale passe « Anhang Anfrage » (AUTO_NAME, logic.js) par
//  `tt()` ; la boîte de choix le peignait cru. Aujourd'hui `tt` est
//  l'identité (la maison ne parle qu'allemand, 26.10) : la différence ne se
//  voit qu'avec un traducteur — le banc en pose un qui marque ce qu'on lui
//  demande. Le nom d'un FICHIER, lui, ne passe jamais au traducteur.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const welt = vi.hoisted(() => ({ dz: {} }));
vi.mock("react", async (orig) => {
  const { reactDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return reactDoppel(await orig());
});
vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => (s === "Anhang Anfrage" ? "«übersetzt»" : s) }));
vi.mock("../../modules/datencenter/hooks.js", async () => {
  const { dzDoppel } = await import("../mod-datencenter-1111/_werkbank.js");
  return { useDatencenter: () => dzDoppel(welt.dz), QUELLEN_QK: ["datencenter", "quellen"] };
});

const { krochenNeu, rendern, textVon } = await import("../mod-datencenter-1111/_werkbank.js");
const { default: DokumentWaehler } = await import("../../modules/datencenter/components/DokumentWaehler.jsx");

const AUTO = { id: "fuel:rev-1", name: "Anhang Anfrage", kategorie: "fahrzeug", bezug: "X-REV", datum: "2026-10-01T08:00:00.000Z", dateiId: "f-1" };
const DATEI = { id: "fuel:rev-2", name: "Anhang Anfrage.pdf", kategorie: "fahrzeug", bezug: "X-REV", datum: "2026-10-02T08:00:00.000Z", dateiId: "f-2" };

describe("R4 · le nom automatique passe au traducteur, le nom d'un fichier non", () => {
  it("dans la boîte de choix", () => {
    krochenNeu();
    welt.dz = { sichtbar: [AUTO, DATEI], alleSichtbar: [AUTO, DATEI] };
    const k = rendern(DokumentWaehler, { weeks: [], titel: "Wählen", drole: "verwaltung", onWaehlen: () => {}, onSchliessen: () => {} });
    const zellen = k.filter((n) => n.tag === "td" && n.el.props["data-l"] === "Dokument").map((n) => textVon(n.el));
    expect(zellen).toContain("«übersetzt»");
    expect(zellen).toContain("Anhang Anfrage.pdf");
  });
});
