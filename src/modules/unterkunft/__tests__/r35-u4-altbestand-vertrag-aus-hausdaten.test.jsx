// ============================================================
//  R35 · U4-Altbestand (Retest Staging S2) — une maison créée AVANT U4′, bail
//  dans la fiche, n'a aucune ligne de contrat ; « Speichern ohne Änderung »
//  dit « Nichts geändert » (0 écriture). Exigé : PAS de rattrapage
//  automatique ; sous « Verträge & Zahlungen » une ligne DÉDUITE « aus
//  Hausdaten (kein Vertrag angelegt) » et le geste « Als Vertrag übernehmen »
//  qui pose EXACTEMENT une ligne (clef uk-anlage:<hausId>). Rien à l'ouverture.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { vertraegeAusHausdaten, vertragZurFiche } from "../anlegenMitVertrag.js";
import { unterkunftRepository, unterkunftVertragRepository, UNTERKUNFT_VERTRAG_KEY } from "../repository.js";
import UnterkunftVertraege from "../components/UnterkunftVertraege.jsx";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });
const ALT = { id: "uk-alt", name: "Haus Altbestand", status: "Aktiv", plaetze: 3, belegungen: [],
  kostenMonat: 650, vertragsBeginn: "2099-11-01", vertragsEnde: "2100-04-30", eigentuemer: "Herr Roth" };
const OHNE = { id: "uk-ohne", name: "Haus ohne Miete", status: "Aktiv", plaetze: 2, belegungen: [] };
const rendre = (vertraege = []) => renderToStaticMarkup(createElement(UnterkunftVertraege, {
  unterkuenfte: [ALT, OHNE], vertraege, zahlungen: [], regeln: {}, toast: () => {}, akteur: "banc", drole: "unterkunft" }));

describe("R35 · U4-Altbestand — le bail de la fiche se montre, et ne se pose que par le geste", () => {
  it("l'écran montre la ligne déduite et le bouton — et n'écrit rien", () => {
    const vorher = JSON.stringify(MEM[UNTERKUNFT_VERTRAG_KEY] ?? null);
    const html = rendre();
    expect(html).toContain("aus Hausdaten (kein Vertrag angelegt)");
    expect(html).toContain("Als Vertrag übernehmen");
    expect(html).toContain('data-id="uk-alt"');
    expect(html, "une maison sans bail dans sa fiche n'a pas de ligne déduite").not.toContain('data-id="uk-ohne"');
    expect(JSON.stringify(MEM[UNTERKUNFT_VERTRAG_KEY] ?? null)).toBe(vorher);
  });

  // La maison d'avant U4′ : posée dans le magasin AVEC son bail en fiche, sans contrat.
  const altbestand = async () => { const { id: _id, ...f } = ALT; return unterkunftRepository.anlegen(f, "banc"); };

  it("« Als Vertrag übernehmen » pose UNE ligne, clef uk-anlage:<hausId> ; deux clics, toujours une", async () => {
    const u = await altbestand();
    expect(await unterkunftVertragRepository.liste(), "l'Altbestand n'a aucun contrat").toEqual([]);
    await vertragZurFiche(u, u, "banc", []);
    await vertragZurFiche(u, u, "banc", []);
    const v = (await unterkunftVertragRepository.liste()).filter((x) => x.unterkunftId === u.id);
    expect(v.length).toBe(1);
    expect(v[0]).toMatchObject({ von: "2099-11-01", bis: "2100-04-30", betrag: 650 });
    expect(JSON.stringify(v[0])).toContain("uk-anlage:" + u.id);
  });

  it("une fois le contrat là, la ligne déduite disparaît", async () => {
    const u = await altbestand();
    expect(vertraegeAusHausdaten([u, OHNE], [])).toHaveLength(1);
    await vertragZurFiche(u, u, "banc", []);
    const vertraege = await unterkunftVertragRepository.liste();
    expect(vertraegeAusHausdaten([u, OHNE], vertraege)).toEqual([]);
  });
});
