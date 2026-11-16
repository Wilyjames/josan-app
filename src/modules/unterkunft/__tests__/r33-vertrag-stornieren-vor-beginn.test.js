// ============================================================
//  R33 · UNTERKUNFT — « VERTRAG STORNIEREN » (Entscheid 27.10).
//
//  Ein Vertrag mit Beginn in der Zukunft liess sich nicht beenden
//  (« Vertragsende liegt vor dem Beginn ») und nicht löschen (Regel 13) :
//  sein Soll blieb. Neu : stornieren — nur vor Beginn, Status « Storniert »,
//  nie Soll, Pflicht-Grund, Verlauf-Eintrag, nichts wird gelöscht.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { heuteIso, berlinTagPlus } from "../../../lib/dates.js";
import { _resetDemo } from "../../notifications/repository.js";
import { unterkunftRepository, unterkunftVertragRepository, unterkunftZahlungRepository } from "../repository.js";
import { sollKostenMonat, vertragStornoFehler, vertragAktivAm } from "../logic.js";
import UnterkunftVertraege from "../components/UnterkunftVertraege.jsx";

const AKTEUR = "P-R33-STORNO";
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Unterkunft" });
});

const inTagen = (n) => berlinTagPlus(heuteIso(), n);
async function zukunftsVertrag() {
  const u = await unterkunftRepository.anlegen({ name: "R33-Storno-Haus", adresse: "Teststr. 9", plaetze: 2 }, AKTEUR);
  const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id, partner: "Vermieter X",
    von: inTagen(40), bis: "", betrag: 900, nebenkosten: 100 }, AKTEUR);
  return { u, v };
}

describe("R33 — stornieren vor Beginn", () => {
  it("beenden war unmöglich ; stornieren gelingt, mit Grund und Verlauf", async () => {
    const { u, v } = await zukunftsVertrag();
    await expect(unterkunftVertragRepository.beenden(v.id, heuteIso(), AKTEUR, "x")).rejects.toThrow(/vor dem Beginn/);
    await expect(unterkunftVertragRepository.stornieren(v.id, "  ", AKTEUR)).rejects.toThrow(/Pflicht/);
    const nv = await unterkunftVertragRepository.stornieren(v.id, "Baustelle abgesagt", AKTEUR);
    expect(nv.status).toBe("Storniert");
    const liste = await unterkunftVertragRepository.liste();
    expect(liste.find((x) => x.id === v.id), "nichts wird gelöscht").toBeTruthy();
    const monat = inTagen(45).slice(0, 7);
    expect(sollKostenMonat(u, liste, monat), "nie Soll").toBe(0);
    expect(vertragAktivAm(liste, u.id, inTagen(45))).toBe(null);
    const ev = (await verlaufListe("unterkunft")).find((e) => e.aktion === "vertrag_storniert" && e.ref === v.id);
    expect(ev && ev.grund).toBe("Baustelle abgesagt");
    await expect(unterkunftVertragRepository.beenden(v.id, inTagen(50), AKTEUR, "x")).rejects.toThrow(/storniert/);
    await expect(unterkunftZahlungRepository.planErzeugen(v.id, inTagen(90).slice(0, 7), AKTEUR)).rejects.toThrow(/storniert/);
  });

  it("ein laufender Vertrag wird nicht storniert (er wird beendet)", () => {
    expect(vertragStornoFehler({ id: "v", von: inTagen(-3), status: "Aktiv" }, heuteIso()))
      .toMatch(/nur vor Vertragsbeginn/);
    expect(vertragStornoFehler({ id: "v", von: heuteIso(), status: "Aktiv" }, heuteIso()))
      .toMatch(/nur vor Vertragsbeginn/);
    expect(vertragStornoFehler({ id: "v", von: inTagen(3), status: "Aktiv" }, heuteIso(),
      [{ vertragId: "v", betragIst: 200 }])).toMatch(/Zahlungen erfasst/);
    expect(vertragStornoFehler({ id: "v", von: inTagen(3), status: "Aktiv" }, heuteIso())).toBe(null);
  });

  it("die Karte zeigt « stornieren » nur vor Beginn, « beenden » sonst", () => {
    const html = (v) => renderToStaticMarkup(createElement(UnterkunftVertraege, {
      unterkuenfte: [{ id: "u1", name: "H" }], vertraege: [v], zahlungen: [], regeln: {},
      toast: () => {}, akteur: "x", drole: "unterkunft" }));
    const zukunft = html({ id: "v1", unterkunftId: "u1", von: inTagen(10), bis: "", betrag: 900, status: "Aktiv" });
    expect(zukunft).toContain('data-anker="unterkunft.vertrag.stornieren"');
    expect(zukunft).not.toContain("Vertrag beenden");
    const laufend = html({ id: "v1", unterkunftId: "u1", von: inTagen(-10), bis: "", betrag: 900, status: "Aktiv" });
    expect(laufend).not.toContain("unterkunft.vertrag.stornieren");
    expect(laufend).toContain("Vertrag beenden");
    const storniert = html({ id: "v1", unterkunftId: "u1", von: inTagen(10), bis: "", betrag: 900, status: "Storniert" });
    expect(storniert).not.toContain("stornieren");
    expect(storniert).not.toContain("wieder öffnen");
    expect(storniert).toContain("Storniert");
  });
});
