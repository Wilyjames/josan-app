// ============================================================
//  22.10.2026 · ORDRE DE LE PROPRIÉTAIRE (15 h 05) — LES ACCÈS (volet 2, son mot,
//  hors réserve « droit ») : « LN-Manager, Lohnmanager, Einsatzleiter,
//  Geschäftsführung, Teamleiter, Administrator peuvent LIRE et CORRIGER les
//  Istzeiten » — par les rôles EXISTANTS (roles.js / torWache), jamais une
//  seconde liste de droits.
//
//  Ce banc FIGE ce que la maison porte déjà (la matrice
//  `SCHREIB_BEREICHE.zeitbefund` nommait les six avant l'ordre — le volet 2
//  était satisfait, le banc l'empêche de se défaire) :
//   ① les SIX écrivent par la porte (`zeitbefundRepository`, garde
//      `torWache("zeitbefund")`) — chacun, mesuré par l'effet ;
//   ② un profil étranger (fuhrpark) est REFUSÉ, avec son motif ;
//   ③ la matrice nomme EXACTEMENT les six — pas un de plus, pas de 2e liste ;
//   ④ chacun des six ATTEINT un écran qui monte la Zeiterfassung par ses
//      vues existantes (`DISPO_ALLOW`) : durchfuehrung (master, chefin,
//      teamleiter, einsatzleiter, lohn) ou ln (lnb, LnManagementView monte
//      Zeiterfassung) — la lecture passe par les vues, pas par un droit neuf.
//
//  DONNÉES INVENTÉES : « Zoe Zugang », semaine du 02.11.2026.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { SCHREIB_BEREICHE, DISPO_ALLOW, setSchreibRechteAktuell } from "../../../lib/roles.js";
import { emptyBlock } from "../../../lib/woche.js";
import { eKey } from "../adapter.js";
import { zeitbefundRepository } from "../repository.js";

const TAG = "02.11-08.11.26";
const MONTAG = "2026-11-02";
const ZOE = "Zoe Zugang";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const K = eKey(TAG, 0, 0, 0);
const SID = emptyBlock().days[0].sid;

/** Les six de l'ordre, par leur nom de rôle EXISTANT (aucun alias neuf) :
 *  Administrator=master · Geschäftsführung=chefin · Teamleiter ·
 *  Einsatzleiter · Lohnmanager=lohn · LN-Manager=lnb. */
const DIE_SECHS = ["master", "chefin", "teamleiter", "einsatzleiter", "lohn", "lnb"];

// Le KANAL dit la provenance de la valeur (KANAELE, zeitbefund/logic.js) ;
// la GARDE, elle, lit le rôle de l'acteur (torWache). Deux questions, deux
// champs : un master qui saisit passe par le canal « einsatzleiter » comme
// à l'écran Zeiterfassung — son droit, lui, vient de son rôle.
const schreiben = (drole, von = "07:00", bis = "15:00") => {
  setVerlaufAkteur({ person: `P-${drole} (erfunden)`, drole });
  return zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG,
    person: { name: ZOE }, ort: ORT, von, bis, abgleich: "ok",
    akteur: `P-${drole} (erfunden)`, rolle: drole,
    kanal: ["lohn", "lnb", "einsatzleiter"].includes(drole) ? drole : "einsatzleiter" });
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("les accès aux Istzeiten (ordre du 22.10, 15 h 05 — volet 2)", () => {
  it("① chacun des six écrit par la porte — mesuré par l'effet au magasin", async () => {
    for (const [i, drole] of DIE_SECHS.entries()) {
      const bis = `1${5 + (i % 4)}:00`;
      await schreiben(drole, "07:00", bis);
      const ist = await sGet("state:ist", {});
      expect(ist[K] && ist[K].bis, `${drole} écrit et son écriture est lue`).toBe(bis);
    }
  });

  it("② un profil étranger est refusé, avec son motif — rien n'est écrit", async () => {
    await expect(schreiben("fuhrpark")).rejects.toThrow(/Keine Berechtigung/);
    expect(await sGet("state:ist", {})).toEqual({});
  });

  it("③ la matrice nomme EXACTEMENT les six — aucune seconde liste", () => {
    expect([...SCHREIB_BEREICHE.zeitbefund.standard].sort())
      .toEqual([...DIE_SECHS].sort());
  });

  it("④ chacun des six atteint un écran Zeiterfassung par ses vues existantes", () => {
    for (const drole of DIE_SECHS) {
      const vues = DISPO_ALLOW[drole] || [];
      expect(vues.includes("durchfuehrung") || vues.includes("ln"),
        `${drole} atteint la Zeiterfassung (vue durchfuehrung, ou ln qui la monte)`).toBe(true);
    }
  });
});
