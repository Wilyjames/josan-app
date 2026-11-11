// ============================================================
//  R34 · U3 / U4 (Écran-Test, 27.10).
//   U3 — 600 €/Monat enregistrés (visibles sous « Ändern ») et absents de la
//        carte : la carte lisait le loyer du jour, nul avant le début du bail.
//   U4 — une maison créée avec Vertrag von/bis et €/Monat ne posait aucun
//        contrat : pas de Soll, rien en Statistik. Le geste pose le bail.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { mieteAnzeige, sollKostenMonat } from "../logic.js";
import { vertragAusFiche, unterkunftMitVertragAnlegen } from "../anlegenMitVertrag.js";
import { unterkunftVertragRepository } from "../repository.js";
import { kostenAusUnterkunft } from "../../statistik/sammler.js";
import UnterkunftHaeuser from "../components/UnterkunftHaeuser.jsx";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const FICHE = { name: "Pension Rhein", adresse: "Rheinstraße 3, 68159 Mannheim", plaetze: 4, kostenMonat: 600,
  vertragsBeginn: "2099-11-01", vertragsEnde: "2100-01-31", eigentuemer: "Frau Weber", baustelle: "ECRAN-TEST" };

describe("R34 · U3 — le loyer convenu se lit sur la carte", () => {
  it("bail futur : le montant et sa date de début ; bail courant : le montant seul", () => {
    const u = { id: "u1", ...FICHE };
    expect(mieteAnzeige(u, [], "2099-10-27")).toEqual({ betrag: 600, ab: "2099-11-01" });
    expect(mieteAnzeige(u, [], "2099-12-15")).toEqual({ betrag: 600, ab: null });
    const v = [{ id: "v1", unterkunftId: "u1", von: "2099-11-01", bis: "", betrag: 550, nebenkosten: 50, status: "Aktiv" }];
    expect(mieteAnzeige({ id: "u1", name: "x" }, v, "2099-10-27")).toEqual({ betrag: 600, ab: "2099-11-01" });
    expect(mieteAnzeige({ id: "u1", name: "x" }, [], "2099-10-27")).toBeNull();
  });

  it("la carte rendue porte « 600,00 €/Monat · ab 01.11.2099 » (P029-5 : date allemande)", () => {
    const html = renderToStaticMarkup(createElement(UnterkunftHaeuser, {
      unterkuenfte: [{ id: "u1", status: "Aktiv", belegungen: [], zahlungen: [], ...FICHE }],
      zuordnungen: [], zahlungen: [], vertraege: [], mitarbeiter: [], baustellen: [],
      toast: () => {}, akteur: "banc", drole: "unterkunft" }));
    const chip = html.match(/data-anker="unterkunft\.haeuser\.karte\.miete"[^>]*>([^<]*(?:<[^>]+>[^<]*)*?)<\/span>/);
    expect(chip, "pas de pastille de loyer sur la carte").toBeTruthy();
    expect(chip[1].replace(/<!-- -->/g, "")).toMatch(/600,00\s*€\/Monat · ab 01\.11\.2099/);
  });
});

describe("R34 · U4 — créer la maison pose son bail", () => {
  it("la fiche décrit un bail (montant + début) → un contrat ; sinon rien d'inventé", () => {
    expect(vertragAusFiche(FICHE)).toEqual({ partner: "Frau Weber", von: "2099-11-01", bis: "2100-01-31", betrag: 600, zyklus: "monatlich" });
    expect(vertragAusFiche({ ...FICHE, vertragsBeginn: "" })).toBeNull();
    expect(vertragAusFiche({ ...FICHE, kostenMonat: 0 })).toBeNull();
  });

  it("le geste crée une ligne sous « Verträge », le Soll de chaque mois et la Statistik", async () => {
    const { unterkunft: u, vertrag } = await unterkunftMitVertragAnlegen(FICHE, "banc");
    expect(vertrag).toBeTruthy();
    const alle = await unterkunftVertragRepository.liste();
    expect(alle.filter((v) => v.unterkunftId === u.id)).toHaveLength(1);
    expect(alle[0]).toMatchObject({ von: "2099-11-01", bis: "2100-01-31", betrag: 600, status: "Aktiv" });
    for (const m of ["2099-11", "2099-12", "2100-01"]) expect(sollKostenMonat(u, alle, m), m).toBe(600);
    expect(sollKostenMonat(u, alle, "2100-02")).toBe(0);
    const pos = kostenAusUnterkunft({ unterkuenfte: [u] }, { bisMonat: "2100-01", unterkunftVertraege: alle });
    const summe = (Array.isArray(pos) ? pos : (pos.positionen || [])).filter((p) => p.kategorie === "unterkunft")
      .reduce((s, p) => s + (+p.betrag || +p.betragEuro || 0), 0);
    expect(summe).toBe(1800);
  });

  it("rejouer le même geste ne double pas le bail", async () => {
    // R34 · U4′ : le bail porte la clef de la MAISON (`uk-anlage:<id>`), et la
    // maison jumelle est rendue — le second enregistrement rend le même bail.
    const a = await unterkunftMitVertragAnlegen(FICHE, "banc");
    const b = await unterkunftMitVertragAnlegen(FICHE, "banc");
    expect(b.unterkunft.id).toBe(a.unterkunft.id);
    expect(b.vertrag.id).toBe(a.vertrag.id);
    expect((await unterkunftVertragRepository.liste()).length).toBe(1);
  });
});
