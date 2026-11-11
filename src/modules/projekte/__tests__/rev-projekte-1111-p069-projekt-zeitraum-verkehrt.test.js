// P069 (repris par la revue projekte 11.11, VERT) — était ROUGE : « ➕ Neues Projekt » avec VON 31.12.2026 et BIS 01.01.2026 crée le projet sans un mot — à verdir par la correction dans src/modules/projekte/repository.js (anlegen)
//
// Parcours 069 (Geschäftsführung · Projekte › Projekte & Nachträge), joué en
// local à 390 px : Titel, Kunde, Projekt-Nr., VON 31.12.2026, BIS 01.01.2026,
// Budget « 5,5 » → « Anlegen » → « Projekt angelegt ✓ » ; le magasin porte
// zeitraum { von: "2026-12-31", bis: "2026-01-01" }. Le Soll/Ist « KW für KW »
// et les Nachtrags-Kandidaten se calculent ensuite sur une période vide.
// Même geste au Fuhrpark/Unterkunft : la fin avant le début est refusée
// (« Vertragsende liegt vor dem Beginn ») — ici elle passe.
// (Les A-Nummern « A1, A1, ,A2 » sont aussi gardées en double : ["A1","A1","A2"].)
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository } from "../repository.js";
import { PROJEKTE_KEY } from "../logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo();
  setVerlaufAkteur({ drole: "chefin", name: "GF (erfunden)" }); });
afterEach(() => setVerlaufAkteur(null));

const FELDER = { titel: "P069 Gleiserneuerung", kunde: "P069 Kunde", pnr: "P-069", budget: 5.5 };

describe("Parcours 069 · Projekte — Zeitraum bis vor von", () => {
  it("l'anlage refuse une période dont la fin précède le début, et n'écrit rien", async () => {
    let fehler = null;
    try { await projekteRepository.anlegen({ ...FELDER, von: "2099-12-31", bis: "2099-01-01" }, "GF (erfunden)"); } catch (e) { fehler = e; }
    expect(fehler, "le projet a été créé avec bis < von").toBeTruthy();
    expect(String(fehler && fehler.message)).toMatch(/bis|Ende/i);
    expect((await sGet(PROJEKTE_KEY, [])).length).toBe(0);
  });

  it("les A-Nummern en double ne se gardent qu'une fois", async () => {
    const p = await projekteRepository.anlegen({ ...FELDER, anrs: ["A1", "A1", " ", "A2"] }, "GF (erfunden)");
    expect(p.anrs).toEqual(["A1", "A2"]);
  });

  it("témoin vert : une période juste passe", async () => {
    const p = await projekteRepository.anlegen({ ...FELDER, titel: "P069 juste", von: "2099-01-01", bis: "2099-12-31" }, "GF (erfunden)");
    expect(p.zeitraum).toEqual({ von: "2099-01-01", bis: "2099-12-31" });
  });
});
