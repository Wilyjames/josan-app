// ============================================================
//  R34 · U4′ (Retest 3.4) — « Haus anlegen mit Vertrag von/bis + €/Monat →
//  KEINE Vertragszeile unter „Verträge & Zahlungen“ ». Exigé : EXACTEMENT une
//  ligne, aucun doublon au second enregistrement, aucune écriture à
//  l'ouverture ; un refus de la porte du bail se dit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { vertragAusFiche, vertragZurFiche, unterkunftMitVertragAnlegen } from "../anlegenMitVertrag.js";
import { unterkunftRepository, unterkunftVertragRepository, UNTERKUNFT_VERTRAG_KEY } from "../repository.js";
import UnterkunftHaeuser from "../components/UnterkunftHaeuser.jsx"; import { abschlussRepository } from "../../abschluss/repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
const FICHE = { name: "Haus ECRAN", adresse: "Ringstraße 1, 68159 Mannheim", plaetze: 3,
  kostenMonat: "650", vertragsBeginn: "2099-11-01", vertragsEnde: "2100-04-30", eigentuemer: "Herr Roth" };

describe("R34 · U4′ — une maison avec bail = une ligne de bail, une seule", () => {
  it("la fiche telle que l'écran la tient (date tapée « 01.11.2099 », montant « 650,50 ») décrit un bail", () => {
    expect(vertragAusFiche({ ...FICHE, vertragsBeginn: "01.11.2099", vertragsEnde: "30.04.2100", kostenMonat: "650,50" }))
      .toMatchObject({ von: "2099-11-01", bis: "2100-04-30", betrag: 650.5 });
  });

  it("anlegen → exactement une Vertragszeile ; enregistrer encore → toujours une", async () => {
    await unterkunftMitVertragAnlegen(FICHE, "banc");
    await unterkunftMitVertragAnlegen(FICHE, "banc");
    const v = await unterkunftVertragRepository.liste();
    expect(v.length).toBe(1);
    expect(v[0]).toMatchObject({ von: "2099-11-01", bis: "2100-04-30", betrag: 650, status: "Aktiv" });
  });

  it("la maison d'abord, le bail saisi ensuite sous « Ändern » → une ligne, une seule", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Haus B", adresse: "Weg 2", plaetze: 2 }, "banc");
    const fiche = { ...u, kostenMonat: 500, vertragsBeginn: "2099-12-01" };
    await vertragZurFiche(u, fiche, "banc");
    await vertragZurFiche(u, fiche, "banc", await unterkunftVertragRepository.liste());
    expect((await unterkunftVertragRepository.liste()).filter((x) => x.unterkunftId === u.id).length).toBe(1);
  });

  it("le refus de la porte du bail remonte, il ne se perd pas", async () => {   // P069-03 : la période inversée se refuse désormais AVANT la maison — le refus de la porte est ici le mois clos
    await abschlussRepository.schliessen({ monat: "2026-01", akteur: "banc", rolle: "master" }); const r = await unterkunftMitVertragAnlegen({ ...FICHE, name: "Haus C", vertragsBeginn: "2026-01-01", vertragsEnde: "2026-06-30" }, "banc");
    expect(r.unterkunft && r.unterkunft.id).toBeTruthy();
    expect(r.vertrag).toBeNull();
    expect(r.vertragFehler).toMatch(/Monat 2026-01 ist geschlossen — Vertrag anlegen nicht mehr möglich/);
    const src = fs.readFileSync(path.resolve("src/modules/unterkunft/components/UnterkunftHaeuser.jsx"), "utf8");
    expect(src).toContain("Vertrag NICHT angelegt:");
  });

  it("ouvrir l'écran n'écrit rien", () => {
    const vorher = JSON.stringify(MEM[UNTERKUNFT_VERTRAG_KEY] ?? null);
    renderToStaticMarkup(createElement(UnterkunftHaeuser, {
      unterkuenfte: [{ id: "u1", status: "Aktiv", belegungen: [], zahlungen: [], ...FICHE }],
      zuordnungen: [], zahlungen: [], vertraege: [], mitarbeiter: [], baustellen: [],
      toast: () => {}, akteur: "banc", drole: "unterkunft" }));
    expect(JSON.stringify(MEM[UNTERKUNFT_VERTRAG_KEY] ?? null)).toBe(vorher);
  });
});
