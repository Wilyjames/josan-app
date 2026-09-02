// ------------------------------------------------------------
//  DÉFAUT n°404 (K-0169, 28.08 ; complément K-0227, 29.08) — LA FILE
//  HORS LIGNE RENVOYAIT AUSSI CE QU'ELLE AURAIT DÛ LAISSER MORT.
//
//  MESURÉ EN PRODUCTION le 28.08 (sonde r01-a7-echt-401-probe.mjs, deux
//  laufs) : une édition de Grundlohn faite pendant un VRAI 401 serveur —
//  session réellement morte, message « Sitzung abgelaufen — nicht gesendet »
//  affiché, écran de connexion repris — a été SILENCIEUSEMENT envoyée et
//  appliquée dès que la page a retrouvé une session valide : state:lohnsaetze
//  est passé de la version 65 (std = 17) à la version 66 (std = 18, la valeur
//  saisie PENDANT le 401), sans qu'aucun geste ne la reconfirme.
//
//  LA CAUSE ÉTAIT DANS storage.js : `sSet` distinguait bien les deux causes
//  (istSitzungTot → « nicht gesendet », sinon → « hors ligne — mis en
//  attente ») mais les deux chemins appelaient le même `ausstandMerken(key,
//  json)`, qui les rangeait dans la même file SANS la cause. Et le banc n°339
//  (test ⑭) assertait ce renvoi automatique comme attendu — un vert qui
//  contredisait le commentaire du code qu'il gardait.
//
//  CE QUE CE BANC N'INVENTE PAS. Aucune règle de paie, aucun montant : la file
//  porte désormais la cause de la DERNIÈRE écriture, ce qu'une session morte a
//  refusé ne repart jamais seul, et un geste explicite (`ausstandBestaetigen`)
//  le libère. Ce qu'un tunnel a retenu repart seul, exactement comme avant.
//
//  DEUX ÉTAGES.
//    UNIT  — la surface exportée de la file, sans DOM ni Supabase.
//    KETTE — les deux chemins de rejeu réels (`ausstandSenden`, appelé par le
//            bandeau et par l'événement `online` ; `ausstandBeimStart`, appelé
//            au montage) avec un magasin d'équipe doublé, et la source lue.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

// La VRAIE session morte, telle que le serveur l'a rendue le 22.08 (n°339) :
// `supabase-js` retombe sur le rôle `anon`, qui n'a aucun droit.
const ERR_ABGELAUFEN = {
  code: "42501", details: null,
  hint: "Grant the required privileges to the current role with: GRANT SELECT ON public.app_state TO anon;",
  message: "permission denied for table app_state", status: 401,
};
const TUNNEL = () => new TypeError("Failed to fetch");

/** Un magasin d'équipe qu'on pilote : il rend, ou il jette ce qu'on veut. */
function stubWelt() {
  const lager = new Map();
  const appels = { get: 0, set: 0, beendet: 0 };
  let wirft = null;
  const teamSpeicher = {
    async get(k) { appels.get++; if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v) { appels.set++; if (wirft) throw wirft; lager.set(k, v); return { version: 2 }; },
    sitzungBeenden() { appels.beendet++; },
    subscribe() { return () => {}; },
  };
  return { lager, appels, teamSpeicher, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; } };
}
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), _m: m };
}

describe("n°404 — UNIT/KETTE : ce qu'une session morte a refusé ne repart pas seul", () => {
  let welt, ls, S;
  beforeEach(async () => {
    welt = stubWelt(); ls = stubLocalStorage();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① la file porte la CAUSE : session morte d'un côté, tunnel de l'autre", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet("state:lohnsaetze", { std: 18 });
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { liter: 42 });

    const file = Object.fromEntries(S.ausstehendeSchreibungen().map((x) => [x.key, x]));
    expect(file["state:lohnsaetze"].grund, "refusée par une session morte").toBe("sitzung");
    expect(file["state:lohnsaetze"].wartetAufBestaetigung).toBe(true);
    expect(file["state:tankbeleg"].grund, "retenue par un tunnel").toBe("netz");
    expect(file["state:tankbeleg"].wartetAufBestaetigung).toBe(false);
    // RIEN N'EST PERDU : les deux saisies sont là, c'est la promesse du P8.
    expect(Object.keys(file)).toHaveLength(2);
  });

  it("② au rejeu, le tunnel repart seul — la session morte est RETENUE, visible, jamais envoyée", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet("state:lohnsaetze", { std: 18 });
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { liter: 42 });
    welt.heile();

    const r = await S.ausstandSenden();

    expect(r.gesendet, "le tunnel, lui, repart").toBe(1);
    expect(r.zurueckgehalten, "la saisie refusée est retenue").toBe(1);
    expect(r.offen, "et elle n'est pas perdue").toBe(1);
    expect(welt.lager.has("state:tankbeleg")).toBe(true);
    expect(welt.lager.has("state:lohnsaetze"), "c'est exactement le défaut mesuré : std 17 → 18 sans personne").toBe(false);
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toEqual(["state:lohnsaetze"]);
  });

  it("③ le rejeu automatique du montage (`ausstandBeimStart`) ne l'envoie pas non plus", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet("state:lohnsaetze", { std: 18 });
    welt.heile();

    const r = await S.ausstandBeimStart();

    expect(r.gesendet).toBe(0);
    expect(r.offen).toBe(1);
    expect(welt.lager.has("state:lohnsaetze")).toBe(false);
  });

  it("④ la reconfirmation est un GESTE explicite, et lui seul libère la saisie", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet("state:lohnsaetze", { std: 18 });
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { liter: 42 });
    welt.heile();

    expect(S.ausstandBestaetigen("state:inconnue"), "rien à confirmer").toBe(false);
    expect(S.ausstandBestaetigen("state:tankbeleg"), "un tunnel n'a rien à confirmer").toBe(false);
    expect(S.ausstandBestaetigen("state:lohnsaetze"), "la saisie refusée, si").toBe(true);

    const r = await S.ausstandSenden();
    expect(r.gesendet, "les deux partent : le tunnel, et la saisie CONFIRMÉE").toBe(2);
    expect(r.zurueckgehalten).toBe(0);
    expect(r.offen).toBe(0);
    expect(JSON.parse(welt.lager.get("state:lohnsaetze"))).toEqual({ std: 18 });
    // et une nouvelle mort saura se dire, parce qu'une écriture a repassé
    const ST = await import("../sitzung-tot.js");
    expect(ST.sitzungTotSchonGemeldet()).toBe(false);
  });

  it("⑤ une entrée d'AVANT n°404 (sans cause) est un tunnel : elle repart seule", async () => {
    // Compatibilité : la file vit dans localStorage, une page ouverte avant
    // cette correction y a laissé des entrées {json, ts} sans `grund`.
    ls.setItem("ausstand:schreiben", JSON.stringify({ "state:alt": { json: JSON.stringify({ a: 1 }), ts: 1 } }));
    vi.resetModules();
    S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;

    expect(S.ausstehendeSchreibungen()[0].grund).toBe("netz");
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(1);
    expect(r.zurueckgehalten).toBe(0);
  });

  it("⑥ KETTE (source) — la cause part de `sSet` vers la file, et le rejeu la lit", () => {
    const src = readFileSync(new URL("../storage.js", import.meta.url), "utf8");
    // 02.09.2026, agents : la file porte désormais TROIS causes qui ne
    // repartent pas seules (session morte, collision hors ligne, refus de
    // droits). La phrase épinglée est la même — la cause part de `sSet` vers
    // la file, et le rejeu la lit — elle se dit avec `HALTEGRUENDE`.
    expect(src, "sSet transmet la cause à la file").toContain('ausstandMerken(key,json,tot?"sitzung":verweigert?"verweigert":"netz")');
    expect(src, "le rejeu retient ce qu'une session morte a refusé").toContain('HALTEGRUENDE.has(o[key].grund)){zurueckgehalten++;continue;}');
    expect(src, "…et « sitzung » est bien l'un de ces motifs retenus").toContain('const HALTEGRUENDE=new Set(["sitzung"');
    expect(src, "la reconfirmation est exportée").toContain("export function ausstandBestaetigen(key)");
  });
});
