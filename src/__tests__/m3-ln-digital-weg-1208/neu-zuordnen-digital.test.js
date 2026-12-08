// ============================================================
//  08.12.2026 · M3 (revue indépendante, décision 4) — « Neu zuordnen » et le « digital » sans document.
//  Clé ln:digital_ohne_dokument_zaehlt_nicht_1208 :
//   · AN  : une journée CIBLE qui ne porte qu'un « digital » sans fichier n'est pas un LN — on peut y rattacher ;
//           un « digital » déplacé ne se recopie plus : sans pièce → « » (fehlt), avec pièce → « hochgeladen » ;
//   · AUS : octet pour octet comme avant (cible « digital » refusée ; « digital » recopié).
//  Données INVENTÉES.
// ============================================================
import { it, expect, beforeEach, afterEach, describe } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { lnDigitalOhneDokumentSetzen } from "../../modules/ln/digitalOhneDokument.js";

const VON = "19.10-25.10.26|0|0", ZIEL = "19.10-25.10.26|1|0";
const DIGITAL = { st: "digital", wer: "MA-1", quelle: "mitarbeiter", ts: "2026-10-19T08:00:00.000Z" };
const PDF = { st: "hochgeladen", wer: "MA-2", quelle: "mitarbeiter", fileId: "f1", fname: "LN.pdf", ts: "2026-10-19T09:00:00.000Z" };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur({ name: "Test", rolle: "Administrator" }); });
afterEach(() => { lnDigitalOhneDokumentSetzen(null); });

const umhaengen = async (ln, rec) => {
  await sSet("state:ln", ln);
  return lnManagementRepository.neuZuordnen({ vonKey: VON, zielKey: ZIEL, rec, akteur: "LNB", vonBaustelle: "Mainz", zielBaustelle: "Worms" });
};

describe("cible « digital » sans fichier", () => {
  it("AUS : refusée, comme avant", async () => {
    lnDigitalOhneDokumentSetzen(false);
    await expect(umhaengen({ [VON]: PDF, [ZIEL]: DIGITAL }, PDF)).rejects.toThrow(/bereits ein Leistungsnachweis/);
  });
  it("AN : acceptée, la vraie pièce arrive", async () => {
    lnDigitalOhneDokumentSetzen(true);
    const r = await umhaengen({ [VON]: PDF, [ZIEL]: DIGITAL }, PDF);
    expect(r.ln[ZIEL]).toMatchObject({ st: "hochgeladen", fileId: "f1", umgehaengtVon: VON });
    expect(VON in r.ln).toBe(false);
  });
  it("AN : une cible « digital » AVEC fichier reste un LN — refusée", async () => {
    lnDigitalOhneDokumentSetzen(true);
    await expect(umhaengen({ [VON]: PDF, [ZIEL]: { ...DIGITAL, fileId: "f9" } }, PDF)).rejects.toThrow(/bereits ein Leistungsnachweis/);
  });
});

describe("source « digital » déplacée", () => {
  it("AUS : « digital » recopié, comme avant", async () => {
    lnDigitalOhneDokumentSetzen(false);
    const r = await umhaengen({ [VON]: DIGITAL }, DIGITAL);
    expect(r.ln[ZIEL].st).toBe("digital");
  });
  it("AN : sans pièce → « » (fehlt) ; avec pièce → « hochgeladen »", async () => {
    lnDigitalOhneDokumentSetzen(true);
    const r = await umhaengen({ [VON]: DIGITAL }, DIGITAL);
    expect(r.ln[ZIEL].st).toBe("");
    for (const k of Object.keys(MEM)) delete MEM[k];
    const mit = { ...DIGITAL, fileId: "f2", fname: "a.pdf" };
    const r2 = await umhaengen({ [VON]: mit }, mit);
    expect(r2.ln[ZIEL].st).toBe("hochgeladen");
    expect((await sGet("state:ln", {}))[ZIEL].fileId).toBe("f2");
  });
});
