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

// 14.10.2026, Proprietaire : « un changement doit s'appliquer en Echtzeit sans demander mon avis » — une saisie refusée par une session morte repart SEULE dès qu'une session est là (sa version lue voyage avec elle : une collision reste retenue).
describe("n°404 — UNIT/KETTE : ce qu'une session morte a refusé repart seul dès qu'une session est là (14.10.2026)", () => {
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
    expect(file["state:lohnsaetze"].wartetAufBestaetigung, "14.10 : elle n'attend plus d'OK").toBe(false);
    expect(file["state:tankbeleg"].grund, "retenue par un tunnel").toBe("netz");
    expect(file["state:tankbeleg"].wartetAufBestaetigung).toBe(false);
    // RIEN N'EST PERDU : les deux saisies sont là, c'est la promesse du P8.
    expect(Object.keys(file)).toHaveLength(2);
  });

  it("② au rejeu, le tunnel ET la saisie de la session morte repartent seuls (14.10.2026)", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet("state:lohnsaetze", { std: 18 });
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { liter: 42 });
    welt.heile();

    const r = await S.ausstandSenden();

    expect(r.gesendet, "les deux repartent").toBe(2);
    expect(r.zurueckgehalten, "rien n'est retenu").toBe(0);
    expect(r.offen, "rien n'est perdu, rien n'attend").toBe(0);
    expect(welt.lager.has("state:tankbeleg")).toBe(true);
    expect(welt.lager.has("state:lohnsaetze"), "14.10 : la saisie est au serveur sans geste").toBe(true);
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toEqual([]);
  });

  it("③ le rejeu automatique du montage (`ausstandBeimStart`) l'envoie aussi (14.10.2026)", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet("state:lohnsaetze", { std: 18 });
    welt.heile();

    const r = await S.ausstandBeimStart();

    expect(r.gesendet).toBe(1);
    expect(r.offen).toBe(0);
    expect(welt.lager.has("state:lohnsaetze")).toBe(true);
  });

  it("④ la reconfirmation ne concerne plus la session morte : rien à confirmer, tout part", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet("state:lohnsaetze", { std: 18 });
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { liter: 42 });
    welt.heile();

    expect(S.ausstandBestaetigen("state:inconnue"), "rien à confirmer").toBe(false);
    expect(S.ausstandBestaetigen("state:tankbeleg"), "un tunnel n'a rien à confirmer").toBe(false);
    expect(S.ausstandBestaetigen("state:lohnsaetze"), "14.10 : une session morte n'a rien à confirmer non plus").toBe(false);

    const r = await S.ausstandSenden();
    expect(r.gesendet, "les deux partent, sans geste").toBe(2);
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
    // 22.10.2026 : le rejeu ne RETIENT plus les deux motifs qui restaient
    // (collision, refus de droit) : il les RÈGLE seul. La cause, elle, se lit
    // toujours au même endroit, par la même liste.
    expect(src, "le rejeu lit la cause et règle seul ce qu'elle retenait").toContain('HALTEGRUENDE.has(o[key].grund)){try{if(await ausstandSelbstErledigen(key,o[key])==="gesendet")gesendet++;}');
    // G5 (14.11.2026) : « veraltet » a rejoint les deux ensembles (QCM O3). Ce
    // banc-ci ne pèse pas la LISTE EXACTE, il pèse CE QU'IL A TOUJOURS PESÉ :
    // « sitzung » n'est pas un motif retenu, et la cause reste écrite dans la
    // file. Il le demande donc aux listes telles qu'elles sont écrites.
    // Il REJETTE TOUJOURS une liste fausse, de deux façons : « sitzung » de
    // retour dans HALTEGRUENDE (le défaut même de n°404), et tout motif qui
    // n'aurait pas sa phrase dans lib/kollisionsText.js — un motif inventé,
    // ou l'un des trois d'origine effacé, fait rougir.
    const motive = (re) => { const m = re.exec(src); expect(m, "la liste doit rester lisible dans la source").toBeTruthy();
      return m[1].split(",").map((x) => x.trim().replace(/^"|"$/g, "")).filter(Boolean); };
    const halte = motive(/const HALTEGRUENDE=new Set\(\[([^\]]*)\]\)/);
    const bekannt = motive(/const BEKANNTE_GRUENDE=new Set\(\[([^\]]*)\]\)/);
    expect(halte, "…et « sitzung » n'est PLUS l'un de ces motifs retenus (14.10.2026)").not.toContain("sitzung");
    for (const g of ["kollision", "verweigert"]) expect(halte, "les deux motifs de n°404 restent retenus").toContain(g);
    for (const g of ["sitzung", "kollision", "verweigert"]) expect(bekannt, "mais la cause reste écrite dans la file").toContain(g);
    const satze = readFileSync(new URL("../kollisionsText.js", import.meta.url), "utf8");
    for (const g of new Set([...halte, ...bekannt]))
      expect(satze, `le motif « ${g} » doit avoir sa phrase dans kollisionsText.js`).toMatch(new RegExp(`^\\s*${g}:`, "m"));
    expect(src, "la reconfirmation est exportée").toContain("export function ausstandBestaetigen(key)");
  });
});
