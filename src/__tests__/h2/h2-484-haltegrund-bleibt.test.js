// ============================================================
//  LOT H2 · assemblage des grappes — storage.js:484 × storage.js:888.
//
//  La garde 484 (`wartendBasisVerloren`) : quand la lecture rapporte une autre
//  version que la base de l'entrée en file, la version fraîche n'est pas posée
//  et l'entrée est GARÉE « kollision ». Assemblée avec la grappe file-comptes,
//  elle réécrivait aussi le motif d'une entrée DÉJÀ retenue :
//   · « verweigert » devenait « kollision » — le rejeu passait alors par la
//     voie de collision, hors de la garde des droits (888) : la saisie refusée
//     partait toute seule sous les droits nouveaux ;
//   · « teil_verweigert » devenait « kollision » — la porte Material
//     (rueckgabeTuer.js, GEPARKT_GRUENDE) ne voyait plus la Rückgabe garée
//     (banc k1/material-rueckgabe-einreichen-pglite ① ③).
//  Règle tenue : une entrée déjà retenue garde son motif ; la version fraîche
//  n'est toujours pas posée (CAS fermé).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { stubWelt, stubLocalStorage, montieren, platte, A } from "./_file-konten-welt.js";

const ZEILEN_ALT = [{ rolle: "lohn", permission: "schreiben.lohn" }];
const ZEILEN_NEU = [{ rolle: "lohn", permission: "schreiben.lohn" }, { rolle: "lohn", permission: "schreiben.buero" }];

describe("H2 · storage.js:484 × 888 — une lecture ne réécrit pas le motif d'une entrée retenue", () => {
  let welt, ls, S, R;
  beforeEach(async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    welt = stubWelt(); ls = stubLocalStorage();
    S = await montieren(welt, ls);
    R = await import("../../lib/rechteSpeicher.js");
    R.setRechteZeilen(ZEILEN_ALT);
    welt.anmelden(A);
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① « verweigert », puis une lecture voit la ligne d'un autre : le refus reste un refus, rien ne part sous les droits nouveaux", async () => {
    welt.rlsSetzen((k) => k === "state:buero");
    await expect(S.sSet("state:buero", { kosten: 400 })).rejects.toBeTruthy();
    expect(platte(ls)["state:buero"].grund).toBe("verweigert");

    welt.lager.set("state:buero", JSON.stringify({ kosten: 999, von: "buero" }));   // un autre écrit la ligne
    await S.sGet("state:buero", null);
    expect(platte(ls)["state:buero"].grund, "le motif du refus est gardé").toBe("verweigert");

    R.setRechteZeilen(ZEILEN_NEU);
    welt.rlsSetzen(null);
    await S.ausstandSenden();
    expect(welt.schreibungen.filter((s) => s.k === "state:buero"), "aucune écriture automatique").toHaveLength(0);
    expect(JSON.stringify([platte(ls), ls.getItem("ausstand:papierkorb")]), "conservée").toContain("400");
  });

  it("② « teil_verweigert » garée, puis une lecture voit une autre version : le motif reste, la version fraîche n'est pas posée", async () => {
    welt.lager.set("state:msgs", JSON.stringify([{ id: "srv" }]));
    ls.setItem("ausstand:schreiben", JSON.stringify({ "state:msgs": { json: JSON.stringify([{ id: "x9" }]), ts: Date.now() - 3600000,
      grund: "teil_verweigert", konto: A, teilAm: Date.now() - 3600000, teilVersuche: 3 } }));
    await S.sGet("state:msgs", null);
    expect(platte(ls)["state:msgs"].grund).toBe("teil_verweigert");
    expect(platte(ls)["state:msgs"].json, "la saisie est intacte").toBe(JSON.stringify([{ id: "x9" }]));
  });

  it("③ témoin : une entrée « netz » sans base, la ligne existe → garée « kollision » (garde 484 inchangée)", async () => {
    welt.lager.set("state:alt", JSON.stringify({ a: 2 }));
    ls.setItem("ausstand:schreiben", JSON.stringify({ "state:alt": { json: JSON.stringify({ a: 1 }), ts: Date.now(), grund: "netz", konto: A } }));
    await S.sGet("state:alt", null);
    expect(platte(ls)["state:alt"].grund).toBe("kollision");
  });
});
