// ============================================================
//  V2 · DOSSIER R6 · deux onglets (fix:v2_dossier_zwei_tabs_1218, audit compte 2 F48 (3), 19.12) — speicher.js entscheiden
//   ① clé AUS (dossier AN seul) : aucun appel de réservation ni de Nein ; même suite d'appels et même résultat qu'avant
//      (e94a98fb28), sur chaque chemin : succès, refus serveur, panne Vernetzung — même si `nein` est fourni
//   ② clé AN : réservation AVANT l'ordre ; 40001 → « inzwischen geändert », aucun ordre ; hors ligne → vernetzung, rien créé
//   ③ clé AN : refus serveur APRÈS l'ordre → ordre retiré par le Nein de la Vernetzung, message « inzwischen geändert »
//   ④ la clé seule (dossier AUS) ne fait rien : { grund: "aus" }
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import { entscheiden, auftragSchluessel, ZWEI_TABS_SCHALTER, INZWISCHEN_TEXT, zweiTabsAn, SPEICHER_SCHALTER } from "../speicher.js";

const DOSSIER_AN = (k) => k === SPEICHER_SCHALTER;
const BEIDE_AN = (k) => k === SPEICHER_SCHALTER || k === ZWEI_TABS_SCHALTER;
const NUR_FIX = (k) => k === ZWEI_TABS_SCHALTER;
const D = { id: "ent-1", optionen: [{ id: "var-a", geste: "g_test", ablauf: "a", schritt: "s" }] };
const SCHL = auftragSchluessel("ent-1", "var-a");

function welt({ reservieren = { option: "var-a", neu: true }, entscheiden: ent = { phase: "entschieden" }, handeln = "ok", offline = false } = {}) {
  const log = [];
  const auftrag = { id: "auf-1", schluessel: SCHL };
  const rpc = async (n, a) => {
    log.push(["rpc", n, a]);
    if (offline) throw new TypeError("Failed to fetch");
    if (n === "zwilling_entscheidung_reservieren") return reservieren;
    if (n === "zwilling_entscheidung_entscheiden") return ent;
    return null;
  };
  const hand = async (x) => { log.push(["handeln", x.schluessel]);
    if (handeln === "wirft") throw new Error("x");
    if (handeln === "nein") return { lief: false, grund: "aus" };
    return { lief: true, effekt: "wartet_ja", auftrag }; };
  const nein = async (a, g) => { log.push(["nein", a.id, g]); return { lief: true }; };
  return { log, rpc, handeln: hand, nein, auftrag };
}

describe("① clé AUS : identique à avant, à l'octet", () => {
  it("zweiTabsAn : AUS sans la clé, AUS sans le dossier, AN avec les deux", () => {
    expect(zweiTabsAn(DOSSIER_AN)).toBe(false);
    expect(zweiTabsAn(NUR_FIX)).toBe(false);
    expect(zweiTabsAn(BEIDE_AN)).toBe(true);
    expect(zweiTabsAn(() => false)).toBe(false);
  });
  it("succès : handeln puis entscheiden, rien d'autre", async () => {
    const w = welt();
    const r = await entscheiden(D, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: DOSSIER_AN, nein: w.nein });
    expect(JSON.stringify(r)).toBe(JSON.stringify({ lief: true, wirkung: "wartet_ja", auftrag: w.auftrag, dossier: { phase: "entschieden" } }));
    expect(w.log.map((x) => x[0] === "rpc" ? x[1] : x[0])).toEqual(["handeln", "zwilling_entscheidung_entscheiden"]);
  });
  it("refus serveur : { grund: server } comme avant, l'ordre n'est PAS retiré", async () => {
    const w = welt({ entscheiden: { fehler: true, code: "40001" } });
    const r = await entscheiden(D, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: DOSSIER_AN, nein: w.nein });
    expect(JSON.stringify(r)).toBe(JSON.stringify({ lief: false, grund: "server", code: "40001", wirkung: "wartet_ja", auftrag: w.auftrag }));
    expect(w.log.some((x) => x[0] === "nein")).toBe(false);
  });
  it("Vernetzung refuse / lève : { grund: vernetzung } comme avant", async () => {
    const w1 = welt({ handeln: "nein" });
    expect(JSON.stringify(await entscheiden(D, "var-a", { handeln: w1.handeln, rpc: w1.rpc, karte: DOSSIER_AN })))
      .toBe(JSON.stringify({ lief: false, grund: "vernetzung", vernetzung: "aus" }));
    const w2 = welt({ handeln: "wirft" });
    expect(JSON.stringify(await entscheiden(D, "var-a", { handeln: w2.handeln, rpc: w2.rpc, karte: DOSSIER_AN })))
      .toBe(JSON.stringify({ lief: false, grund: "vernetzung" }));
    expect([...w1.log, ...w2.log].every((x) => x[0] === "handeln")).toBe(true);
  });
});

describe("② clé AN : réservation avant l'ordre", () => {
  it("réservation puis handeln puis entscheiden", async () => {
    const w = welt();
    const r = await entscheiden(D, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: BEIDE_AN, nein: w.nein });
    expect(r.lief).toBe(true);
    expect(w.log.map((x) => x[0] === "rpc" ? x[1] : x[0])).toEqual(["zwilling_entscheidung_reservieren", "handeln", "zwilling_entscheidung_entscheiden"]);
    expect(w.log[0][2]).toEqual({ p_id: "ent-1", p_option: "var-a" });
  });
  it("40001 à la réservation : inzwischen geändert, aucun ordre", async () => {
    const w = welt({ reservieren: { fehler: true, code: "40001" } });
    expect(await entscheiden(D, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: BEIDE_AN, nein: w.nein }))
      .toEqual({ lief: false, grund: "inzwischen_geaendert", text: INZWISCHEN_TEXT, code: "40001" });
    expect(w.log.some((x) => x[0] === "handeln")).toBe(false);
  });
  it("PT409 à la réservation (20261219640000, RECETTE #265 : 40001 → PT409) : le même « inzwischen geändert », aucun ordre", async () => {
    const w = welt({ reservieren: { fehler: true, code: "PT409" } });
    expect(await entscheiden(D, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: BEIDE_AN, nein: w.nein }))
      .toEqual({ lief: false, grund: "inzwischen_geaendert", text: INZWISCHEN_TEXT, code: "PT409" });
    expect(w.log.some((x) => x[0] === "handeln")).toBe(false);
  });
  it("autre code à la réservation : server ; hors ligne (levée ou sans code) : vernetzung ; aucun ordre", async () => {
    const w1 = welt({ reservieren: { fehler: true, code: "55000" } });
    expect(await entscheiden(D, "var-a", { handeln: w1.handeln, rpc: w1.rpc, karte: BEIDE_AN })).toEqual({ lief: false, grund: "server", code: "55000" });
    const w2 = welt({ offline: true });
    expect(await entscheiden(D, "var-a", { handeln: w2.handeln, rpc: w2.rpc, karte: BEIDE_AN })).toEqual({ lief: false, grund: "vernetzung" });
    const w3 = welt({ reservieren: { fehler: true, code: "" } });
    expect(await entscheiden(D, "var-a", { handeln: w3.handeln, rpc: w3.rpc, karte: BEIDE_AN })).toEqual({ lief: false, grund: "vernetzung" });
    expect([...w1.log, ...w2.log, ...w3.log].some((x) => x[0] === "handeln")).toBe(false);
  });
  it("le texte dit « Inzwischen geändert » (pas de « h », pas de montant)", () => {
    expect(INZWISCHEN_TEXT).toBe("Inzwischen geändert — bitte neu laden.");
  });
});

describe("③ clé AN : refus après l'ordre → ordre retiré", () => {
  it("Nein de la Vernetzung sur l'ordre posé, message inzwischen geändert", async () => {
    const w = welt({ entscheiden: { fehler: true, code: "40001" } });
    const r = await entscheiden(D, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: BEIDE_AN, nein: w.nein });
    expect(r).toMatchObject({ lief: false, grund: "inzwischen_geaendert", text: INZWISCHEN_TEXT, code: "40001", auftragZurueckgenommen: true });
    expect(w.log.filter((x) => x[0] === "nein")).toEqual([["nein", "auf-1", "Entscheidung inzwischen geändert"]]);
  });
  it("sans fonction nein : { grund: server } (rien retiré, rien inventé)", async () => {
    const w = welt({ entscheiden: { fehler: true, code: "40001" } });
    expect(await entscheiden(D, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: BEIDE_AN })).toMatchObject({ lief: false, grund: "server", code: "40001" });
  });
});

describe("④ la clé seule ne fait rien", () => {
  it("dossier AUS : { grund: aus }, rien appelé", async () => {
    const w = welt();
    expect(await entscheiden(D, "var-a", { handeln: w.handeln, rpc: w.rpc, karte: NUR_FIX, nein: w.nein })).toEqual({ lief: false, grund: "aus" });
    expect(w.log).toEqual([]);
  });
});
