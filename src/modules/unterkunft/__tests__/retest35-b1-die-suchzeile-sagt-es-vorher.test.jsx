// ============================================================
//  RETEST 3.5 · B1, la moitié ÉCRAN — n'emploie que ce qui existait avant le
//  correctif (le panneau, le repository) : sans lui, l'assertion est rouge,
//  pas l'import. La ligne SUCHEN d'une tête déjà logée ces nuits-là le DIT
//  avant le geste (« schon untergebracht in … »), se marque « untergebracht »
//  et reste à l'écran ; le bouton devient « trotzdem zuordnen ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftRepository } from "../repository.js";
import { SucheAufgabenTafel } from "../components/UnterkunftSucheAufgaben.jsx";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const BELEGUNG = { maId: "p-vt2609-m06", name: "Andrei Popescu", von: "2026-11-02", bis: "2026-11-03" };
const aufgabe = { id: "a1", wer: "Andrei Popescu", ort: "ECRAN-TEST", naechte: 1,
  suche: { belegung: BELEGUNG, links: [], ziel: "Mannheim", fiche: "" } };

describe("RETEST 3.5 · B1 — la ligne SUCHEN le dit avant le geste", () => {
  it("déjà logé : « schon untergebracht in ECRAN-TEST Haus (…) », marquée, pas cachée", async () => {
    const alt = await unterkunftRepository.anlegen({ name: "ECRAN-TEST Haus", plaetze: 2 }, "banc");
    await unterkunftRepository.belegen(alt.id, { ...BELEGUNG, clientRequestId: "r-alt" }, "banc");
    await unterkunftRepository.anlegen({ name: "RETEST35 Haus", plaetze: 2 }, "banc");
    const html = renderToStaticMarkup(<SucheAufgabenTafel aufgaben={[aufgabe]} haeuser={await unterkunftRepository.liste()} drole="unterkunft" />);
    expect(html).toContain('data-anker="unterkunft.uebersicht.suche.eintrag"');
    expect(html).toContain('data-anker="unterkunft.uebersicht.suche.untergebracht"');
    expect(html).toContain('data-anker="unterkunft.uebersicht.suche.schon-untergebracht"');
    expect(html).toContain("schon untergebracht in ECRAN-TEST Haus (2026-11-02–2026-11-03)");
  });

  it("pas logé : ni marque ni avertissement", async () => {
    await unterkunftRepository.anlegen({ name: "RETEST35 Haus", plaetze: 2 }, "banc");
    const html = renderToStaticMarkup(<SucheAufgabenTafel aufgaben={[aufgabe]} haeuser={await unterkunftRepository.liste()} drole="unterkunft" />);
    expect(html).not.toContain("suche.untergebracht");
    expect(html).not.toContain("schon-untergebracht");
    expect(html).toContain("Haus zuordnen");
  });
});
