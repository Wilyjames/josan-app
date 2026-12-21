// ============================================================
//  M10-B2 (04.12) · CIRCUIT LN — UNE RÉCLAMATION RELANCÉE VERS D'AUTRES
//  DESTINATAIRES NE LAISSE PAS DE CLOCHE ORPHELINE AUX PREMIERS.
//
//  Box sans Sakra : la réclamation part à toute l'équipe (m1, m2, m3, « das
//  ganze Team ist zuständig »). Un Sakra est planifié ensuite ; « Erneut
//  erinnern » part à lui seul (m9). `anfordern` remplaçait `empfaenger` par la
//  nouvelle liste : les cloches `ln-anfrage:<id>:m1…m3` n'étaient plus connues
//  de personne. À la clôture (`erledigen` → lnAnfrageGlockenAus), seule celle
//  de m9 tombait ; m1…m3 gardaient « bitte den Leistungsnachweis hochladen »
//  pour un LN arrivé.
//  Wortlaut §11.1 : la notification disparaît quand le problème est RÉSOLU.
//  Sous l'interrupteur de ce retrait (ln:anfrage_ma_erfuellt_1121, AN en
//  prod) ; AUS : aucun retrait, comme hier. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { lnAnfrageRepository } from "../anfrageRepository.js";

const TEAM = [{ id: "m1", name: "Anna Weber" }, { id: "m2", name: "Ben Kurz" }, { id: "m3", name: "Cem Lang" }];
const SAKRA = { id: "m9", name: "Dora Fein" };
const BOX = "19.10-25.10.26|0";
const SCHALTER = "ln:anfrage_ma_erfuellt_1121";
const warte = (ms = 15) => new Promise((r) => setTimeout(r, ms));
const fordern = (empfaenger, ganzesTeam, ruf) => lnAnfrageRepository.anfordern({
  key: BOX, tag: "19.10-25.10.26", bi: 0, titel: "Mainz", anr: "A-1",
  von: "2026-10-19", bis: "2026-10-23", empfaenger, ganzesTeam, wer: "LN-Management", clientRequestId: ruf,
});
const offen = async (id) => (await notificationsRepository.list({ art: "ma", id })).filter((n) => n.typ === "ln_angefordert");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe("B2 · LN · réclamation relancée vers d'autres destinataires", () => {
  it("équipe → Sakra : à la relance, les cloches de l'équipe tombent ; à la clôture, aucune ne reste", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    await fordern(TEAM, true, "a");
    await warte();
    for (const m of TEAM) expect(await offen(m.id)).toHaveLength(1);
    await fordern([SAKRA], false, "b");
    await warte();
    for (const m of TEAM) expect(await offen(m.id), `${m.id} n'est plus destinataire`).toHaveLength(0);
    expect(await offen(SAKRA.id)).toHaveLength(1);
    await lnAnfrageRepository.erledigen({ key: BOX, grund: "hochgeladen" });
    await warte();
    for (const m of [...TEAM, SAKRA]) expect(await offen(m.id), `${m.id} après clôture`).toHaveLength(0);
  });

  it("témoin · relance aux mêmes destinataires : la cloche est remplacée, pas retirée", async () => {
    _readFromFuerBank({ [SCHALTER]: "an" });
    await fordern([SAKRA], false, "a");
    await warte();
    await fordern([SAKRA], false, "b");
    await warte();
    const g = await offen(SAKRA.id);
    expect(g).toHaveLength(1);
    expect(g[0].titel).toBe("Leistungsnachweis — Erinnerung");
  });

  it("témoin AUS : la relance ne retire rien (comme hier)", async () => {
    await fordern(TEAM, true, "a");
    await warte();
    await fordern([SAKRA], false, "b");
    await warte();
    for (const m of TEAM) expect(await offen(m.id)).toHaveLength(1);
  });
});
