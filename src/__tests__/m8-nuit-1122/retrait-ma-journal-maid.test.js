// ============================================================
//  22.11.2026 · M8 nuit, paquet F (n°390) — « LOT NEUF journal du retrait d'un MA (clé AUS, maId) ».
//  POURQUOI CE LOT TOMBE. La question vient du n°55 (banc AV-18) : « faut-il tracer au journal le
//  retrait d'un Mitarbeiter ? ». M3 (rt24, 21.11 12:47Z) : oui, une ligne avec le maId, sans nom en
//  clair au-delà de ce que le journal porte déjà. M8 (y84p, 13:06Z) : ABSORBÉ, la ligne existe déjà
//  (StammdatenSchirm.jsx l.488, verwaltung/repository.js l.1263) ; M3 (itxr, 13:07Z) : d'accord, close.
//  Ce banc le PROUVE sur la prod fd93c08627, sans rien changer au code :
//   ① la ligne `stammdaten/mitarbeiter_entfernt` de l'écran porte l'id de la fiche (ref ET details.id),
//     évaluée sur deux homonymes (même nom, deux ids) et sur une fiche renommée (même id) ;
//   ② la ligne `verwaltung/mitarbeiter_entfernt` du dépôt (le geste réel, joué) porte ref = maId et
//     details.mitarbeiterId = maId, deux lignes distinctes pour deux homonymes ;
//   ③ les cases du plan libérées par ce retrait (`plan/aus_schicht_entfernt`) portent details.maId.
//  Aucune clé neuve : rien à éteindre. Données inventées, aucun nom de personne, aucune donnée de paie
//  (le taux de la fiche vaut null ici). Aucun serveur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const JOURNAL = [];
vi.mock("../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, logEreignis: (e) => { JOURNAL.push(e); return Promise.resolve(e); } };
});
vi.mock("../../supabase.js", () => ({
  supabaseSpeicher: { bank: "nicht der echte Speicher" },
  supabase: { rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }) },
}));

const SCHIRM = readFileSync(new URL("../../modules/stammdaten/StammdatenSchirm.jsx", import.meta.url), "utf8");

/** L'appel `logEreignis({...})` qui commence à `anker`, découpé à sa parenthèse fermante (commentaires ôtés). */
function aufruf(quelle, anker) {
  const i = quelle.indexOf(anker);
  if (i < 0) return null;
  const ohne = quelle.slice(i).split("\n").map((l) => (/^\s*\/\//.test(l) ? "" : l)).join("\n");
  const start = ohne.indexOf("(");
  let tiefe = 0;
  for (let j = start; j < ohne.length; j++) {
    if (ohne[j] === "(") tiefe++;
    else if (ohne[j] === ")") { tiefe--; if (tiefe === 0) return ohne.slice(start + 1, j); }
  }
  return null;
}

describe("n°390 · ① l'écran Stammdaten : la ligne du retrait suit la fiche, pas le nom", () => {
  const OBJ = aufruf(SCHIRM, 'logEreignis({domaene:"stammdaten",aktion:"mitarbeiter_entfernt"');
  const zeile = (m) => new Function("m", "sd", "offeneZusagen", "heuteIso", `return (${OBJ});`)(
    m, { loehne: {} }, [], () => "2026-11-22");

  it("l'appel existe et se découpe", () => {
    expect(OBJ).toBeTruthy();
    expect(OBJ).toMatch(/ref:\(m&&m\.id\)\|\|""/);
    expect(OBJ).toMatch(/details:\{id:\(m&&m\.id\)\|\|""/);
  });

  it("deux homonymes (même nom) → deux lignes distinctes par l'id", () => {
    const a = zeile({ id: "ma-390-a", name: "Gleicher Name" });
    const b = zeile({ id: "ma-390-b", name: "Gleicher Name" });
    expect(a.domaene).toBe("stammdaten"); expect(a.aktion).toBe("mitarbeiter_entfernt");
    expect([a.ref, a.details.id]).toEqual(["ma-390-a", "ma-390-a"]);
    expect([b.ref, b.details.id]).toEqual(["ma-390-b", "ma-390-b"]);
    expect(a.vorher).toBe(b.vorher);
  });

  it("fiche renommée → le même id, l'historique suit la personne", () => {
    const vor = zeile({ id: "ma-390-c", name: "Alter Name" });
    const nach = zeile({ id: "ma-390-c", name: "Neuer Name" });
    expect(nach.ref).toBe(vor.ref);
    expect(nach.details.id).toBe(vor.details.id);
  });

  it("③ les cases libérées par ce retrait portent details.maId", () => {
    const PLAN = aufruf(SCHIRM, 'logEreignis({domaene:"plan",aktion:"aus_schicht_entfernt"');
    expect(PLAN).toBeTruthy();
    const z = new Function("e", "m", "AUSTRITT_PLAN_GRUND", `return (${PLAN});`)(
      { weekTag: "2026-KW48", block: 0, tag: 1, datum: "2026-11-24", baustelle: "B", funktion: "F", name: "Gleicher Name" },
      { id: "ma-390-a" }, "Austritt");
    expect(z.details.maId).toBe("ma-390-a");
  });
});

describe("n°390 · ② le dépôt Verwaltung : le geste joué écrit ref = maId", () => {
  let storage, R, setDemo, setGlobalDemo, MEM;
  beforeEach(async () => {
    JOURNAL.length = 0;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    ({ MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js"));
    setDemo(false); setGlobalDemo(false);
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    const LAGER = new Map();
    storage = globalThis.window;
    globalThis.window = { ...(storage || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
      storage: {
        get: async (k) => (LAGER.has(k) ? { value: LAGER.get(k).v, version: LAGER.get(k).n } : null),
        getPraefix: async () => ({ zeilen: [], abgeschnitten: false }),
        set: async (k, json) => { const n = ((LAGER.get(k) || {}).n || 0) + 1; if (json == null || json === "null") LAGER.delete(k); else LAGER.set(k, { v: json, n }); return { version: n }; },
      } };
    ({ verwaltungRepository: R } = await import("../../modules/verwaltung/repository.js"));
  });
  afterEach(() => { globalThis.window = storage; vi.restoreAllMocks(); });

  it("deux homonymes retirés → deux lignes, chacune à son maId", async () => {
    await R.mitarbeiterEntfernt("ma-390-a", "Bank", "Gleicher Name", "Austritt");
    await R.mitarbeiterEntfernt("ma-390-b", "Bank", "Gleicher Name", "Austritt");
    const kopf = JOURNAL.filter((e) => e.aktion === "mitarbeiter_entfernt");
    expect(kopf.map((e) => [e.domaene, e.ref, e.details && e.details.mitarbeiterId])).toEqual([
      ["verwaltung", "ma-390-a", "ma-390-a"], ["verwaltung", "ma-390-b", "ma-390-b"]]);
  });

  it("la question de l'écran ({ nurPruefen }) n'écrit aucune ligne (pas de doublon)", async () => {
    await R.mitarbeiterEntfernt("ma-390-a", "Bank", "Gleicher Name", "Austritt", { nurPruefen: true });
    expect(JOURNAL.filter((e) => e.aktion === "mitarbeiter_entfernt")).toEqual([]);
  });
});
