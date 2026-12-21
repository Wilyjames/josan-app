// ============================================================
//  TAGESBERICHT · ZIELGESPRÄCH — LE termin_ref DU TERMIN (zielgespraechRepository.js : terminRefSetzen, terminRefSchreiben).
//   ① terminRefSetzen (pure) : l'op « verschieben » { art, id, version, termin_ref }, SANS datum (aucune cloche) ;
//     null si l'entretien n'est plus « geplant », sans version, id hors du format du serveur, ou déjà posée
//   ② terminRefSchreiben : clé tagesbericht:zielgespraech_termin AUS (ou chaîne du Zielgespräch AUS) → AUCUN appel ;
//     AN → UN appel tagesbericht_zielgespraech_schreiben avec l'op ; un refus revient en { fehler, code }, jamais d'exception
//   ③ la ligne d'appel est écrite dans docs/tagesbericht/TERMINREF-PATCH.md (M9 la pose à la fusion de c2c4)
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { terminRefSetzen, zielgespraechRepository, _bancZielgespraechClientSetzen } from "../zielgespraechRepository.js";

const G = Object.freeze({ id: "11111111-1111-4111-8111-111111111111", profil_id: "p", datum: "2026-12-03", status: "geplant", version: 4, termin_ref: null });
const TERMIN = "tm-22222222-2222-4222-8222-222222222222";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const ALLE = { "tagesbericht:modul": "an", "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an", "tagesbericht:zielgespraech_termin": "an" };

function client(antwort = { data: { ...G, version: 5, termin_ref: TERMIN }, error: null }) {
  const aufrufe = [];
  return { aufrufe, rpc: async (fn, args) => { aufrufe.push([fn, args]); return antwort; } };
}
afterEach(() => { karte(undefined); _bancZielgespraechClientSetzen(null); });

describe("① terminRefSetzen (pure)", () => {
  it("l'op « verschieben » sans datum : id, version, termin_ref — rien d'autre", () => {
    expect(terminRefSetzen(G, TERMIN)).toEqual({ art: "verschieben", id: G.id, version: 4, termin_ref: TERMIN });
    expect(terminRefSetzen(G, `  ${TERMIN} `)).toEqual({ art: "verschieben", id: G.id, version: 4, termin_ref: TERMIN });
  });
  it.each([
    ["entretien absent", null, TERMIN],
    ["plus « geplant »", { ...G, status: "gefuehrt" }, TERMIN],
    ["sans version", { ...G, version: null }, TERMIN],
    ["id vide", G, ""],
    ["id hors format (espace)", G, "tm 1"],
    ["id trop longue", G, "t".repeat(81)],
    ["déjà posée", { ...G, termin_ref: TERMIN }, TERMIN],
  ])("null · %s", (_n, g, id) => { expect(terminRefSetzen(g, id)).toBeNull(); });
});

describe("② terminRefSchreiben (le branchement)", () => {
  it.each([
    ["sans carte", undefined],
    ["clé du Termin absente", { ...ALLE, "tagesbericht:zielgespraech_termin": undefined }],
    ["clé du Termin « aus »", { ...ALLE, "tagesbericht:zielgespraech_termin": "aus" }],
    ["Zielgespräch AUS", { ...ALLE, "tagesbericht:zielgespraech": "aus" }],
    ["module AUS", { ...ALLE, "tagesbericht:modul": "aus" }],
  ])("AUS · %s : null, AUCUN appel", async (_n, k) => {
    karte(k);
    const c = client();
    _bancZielgespraechClientSetzen(c);
    expect(await zielgespraechRepository.terminRefSchreiben(G, TERMIN)).toBeNull();
    expect(c.aufrufe).toEqual([]);
  });
  it("AN : UN appel tagesbericht_zielgespraech_schreiben avec l'op ; l'entretien rendu", async () => {
    karte(ALLE);
    const c = client();
    _bancZielgespraechClientSetzen(c);
    const r = await zielgespraechRepository.terminRefSchreiben(G, TERMIN);
    expect(c.aufrufe).toEqual([["tagesbericht_zielgespraech_schreiben", { p_op: { art: "verschieben", id: G.id, version: 4, termin_ref: TERMIN } }]]);
    expect(r).toMatchObject({ termin_ref: TERMIN, version: 5 });
  });
  it("AN, rien à poser (déjà posée) : null, aucun appel ; refus du serveur : { fehler, code }, jamais d'exception", async () => {
    karte(ALLE);
    const c = client({ data: null, error: { code: "PT409", message: "Ein anderes Gerät war schneller — bitte neu laden" } });
    _bancZielgespraechClientSetzen(c);
    expect(await zielgespraechRepository.terminRefSchreiben({ ...G, termin_ref: TERMIN }, TERMIN)).toBeNull();
    expect(c.aufrufe).toEqual([]);
    const r = await zielgespraechRepository.terminRefSchreiben(G, TERMIN);
    expect(r).toMatchObject({ fehler: expect.any(String) });
    expect(c.aufrufe).toHaveLength(1);
  });
});

describe("③ la ligne d'appel pour M9", () => {
  it("TERMINREF-PATCH.md nomme la ligne de c2c4 et son remplacement par terminRefSchreiben(g, r.id)", () => {
    const md = fs.readFileSync(path.join(process.cwd(), "docs/tagesbericht/TERMINREF-PATCH.md"), "utf8");
    expect(md).toContain('if (r && r.ok) { setM({ text: tt("Termin im Chat vorgeschlagen"), fehler: false }); setOffen(false); setId(terminId()); }');
    expect(md).toContain("await zielgespraechRepository.terminRefSchreiben(g, r.id); zielgespraechNeuLaden();");
  });
});
