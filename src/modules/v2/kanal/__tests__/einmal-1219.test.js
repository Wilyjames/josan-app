// V2 · C2-RELECTURE (F29, 19.12.2026) — v2/kanal/einmal.js = zwillingZustand/assistenten.js `ereignisEinmal` (+ laden.js
// `ereignisMelden`), MÊME SORTIE : sur des suites d'événements tirées au hasard (graine fixe), avec refus, erreurs,
// clé AN/AUS et doublons, les deux portes rendent les mêmes valeurs et font les mêmes appels, dans le même ordre.
// Et chatEreignis.js n'atteint plus la paie (le banc keine-paie le contrôle aussi). UTC ET Europe/Berlin.
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { ereignisEinmal as original, _bruckeZuruecksetzen } from "../../../zwillingZustand/assistenten.js";
import { ereignisEinmal as kopie, _einmalZuruecksetzen, einmalTorSetzen } from "../einmal.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { erreichbar } from "../../__tests__/_reinheitJsx.js";   // C2-ROUGES-ESSAI-2 (I86) : clôture coupée, paie jamais ouverte
import { resolve } from "node:path";

// C2-EINMAL-PUR (I56, 19.12.2026) — LE BANC NE CHARGE PLUS LA PAIE. L'original assistenten.js tirait, à l'exécution :
//   assistenten.js → data/backendFlag.js → lib/lohnEntscheide1111.js (et 36 autres fichiers lohn* par backendFlag,
//   laden.js → echtzeit.js → data/broadcast.js → lib/storage.js → …, laden.js → ausfall.js → bestaetigung/repository.js → …).
// Coupe CÔTÉ BANC, sur les trois maillons qui précèdent la paie (jamais un fichier de paie) ; ereignisEinmal et
// laden.js ereignisMelden restent les VRAIS (comparés à la copie). supabase.js (import dynamique de laden.js, jamais
// atteint ici : rpc toujours fourni) LÈVE s'il est chargé. Garde en fin de fichier : aucun module « lohn » chargé.
vi.mock("../../../../data/backendFlag.js", () => ({ schalterAn: () => undefined }));   // seul symbole lu par le graphe restant ; clés absentes = AUS
vi.mock("../../../zwillingZustand/echtzeit.js", () => ({ ZWILLING_THEMA: "zwilling", zwillingEchtzeit: () => () => {} }));   // abonné du crochet, hors ereignisEinmal
vi.mock("../../../zwillingZustand/ausfall.js", () => ({ ausfallBrueckeLaden: async () => {} }));   // pont du crochet, hors ereignisEinmal
vi.mock("../../../../supabase.js", () => { throw new Error("C2-EINMAL-PUR : supabase.js (et la paie derrière) chargé par le banc"); });

/** Modules chargés par vitest dans ce fichier (registre du moteur ; vide = garde aveugle, donc refusée). */
function geladen() {
  const em = globalThis.__vitest_worker__ && globalThis.__vitest_worker__.evaluatedModules;
  const m = em && em.fileToModulesMap;
  return m && typeof m.keys === "function" ? [...m.keys()].map(String) : [];
}
afterAll(() => { const l = geladen(); expect(l.length).toBeGreaterThan(3); expect(l.filter((f) => /lohn/i.test(f))).toEqual([]); });

const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;

function zufall(seed) { let x = seed >>> 0; return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32; }; }

async function lauf(porte, seed) {
  const r = zufall(seed);
  const appels = [], werte = [];
  let an = true;
  const rpc = async (name, args) => {
    appels.push([name, args]);
    const w = r();
    if (w < 0.15) throw Object.assign(new Error("x"), { code: w < 0.07 ? "42501" : "" });
    if (w < 0.25) return null;
    if (w < 0.32) return { fehler: true, code: "P0001" };
    return { id: `ereignis:${args.p_art}:${args.p_objekt_art}:${args.p_objekt_ref}` };
  };
  for (let i = 0; i < 300; i++) {
    if (r() < 0.1) an = !an;
    const k = Math.floor(r() * 40);
    const e = r() < 0.05 ? null : { art: k % 3 === 0 ? "" : ["chat_problem", "planaenderung"][k % 2], objektArt: "baustelle", objektRef: k === 5 ? "" : `ref${k}`, titel: "T", ...(r() < 0.5 ? { frist: "2026-12-14" } : {}) };
    werte.push(await porte(e, { rpc, an: () => an }));
  }
  return { appels, werte };
}

beforeEach(() => { _bruckeZuruecksetzen(); _einmalZuruecksetzen(); });

describe("C2-RELECTURE · einmal.js = ereignisEinmal (même sortie, mêmes appels)", () => {
  for (const seed of [1, 7, 42, 1219, 503600, 99991]) {
    it(`graine ${seed}`, async () => {
      const a = await lauf(original, seed);
      _bruckeZuruecksetzen(); _einmalZuruecksetzen();
      const b = await lauf(kopie, seed);
      expect(b).toEqual(a);
      expect(a.appels.length).toBeGreaterThan(3);
    });
  }
  it("sans porte réseau (ni rpc ni hôte) : null, rien n'est retenu", async () => {
    expect(await kopie({ art: "chat_problem", objektArt: "baustelle", objektRef: "r" }, { an: () => true })).toBeNull();
    const appels = [];
    await kopie({ art: "chat_problem", objektArt: "baustelle", objektRef: "r" }, { an: () => true, rpc: async (n, a) => { appels.push(a); return {}; } });
    expect(appels).toHaveLength(1);
  });
  it("chatEreignis.js et einmal.js n'atteignent pas la paie", () => {
    for (const f of ["../chatEreignis.js", "../einmal.js"]) expect(reinheit(resolve(__dirname, f)).dateien.filter((x) => PAIE.test(x))).toEqual([]);
  });
});

// C2-MUTATION-BANCS (I44) : deux mutations restaient vertes — la clé « une fois » sans objektArt (le hasard ne tire que
// « baustelle ») et la relecture `nachher` retirée ou appelée sur refus (aucun hôte posé dans les suites tirées).
describe("C2-MUTATION-BANCS · cas manquants de einmal.js", () => {
  it("même art et même référence, objektArt différent : deux faits, deux appels (comme l'original)", async () => {
    const lauf2 = async (porte) => {
      const appels = [];
      const rpc = async (n, a) => { appels.push(a.p_objekt_art); return { id: `x:${a.p_objekt_art}` }; };
      const w = [];
      for (const objektArt of ["baustelle", "person", "baustelle"]) w.push(await porte({ art: "planaenderung", objektArt, objektRef: "r1", titel: "T" }, { rpc, an: () => true }));
      return { appels, w };
    };
    const a = await lauf2(original);
    _bruckeZuruecksetzen(); _einmalZuruecksetzen();
    const b = await lauf2(kopie);
    expect(b).toEqual(a);
    expect(b.appels).toEqual(["baustelle", "person"]);
  });
  it("hôte posé : la relecture suit chaque réponse du serveur (même refus rendu), jamais une levée — comme laden.js", async () => {
    let n = 0;
    const reponses = [{ id: "a" }, null, { fehler: true, code: "P0001" }, "LEVE"];
    let i = 0;
    einmalTorSetzen({ rpc: async () => { const r = reponses[i++]; if (r === "LEVE") throw Object.assign(new Error("x"), { code: "42501" }); return r; }, nachher: () => { n += 1; } });
    try {
      const vus = [];
      for (const ref of ["r1", "r2", "r3", "r4"]) { vus.push(n); await kopie({ art: "chat_problem", objektArt: "baustelle", objektRef: ref, titel: "T" }, { an: () => true }); }
      vus.push(n);
      expect(vus).toEqual([0, 1, 2, 3, 3]);
      await kopie({ art: "chat_problem", objektArt: "baustelle", objektRef: "r5" }, { an: () => false });
      expect(n).toBe(3);
    } finally { einmalTorSetzen({}); }
  });
});

// C2-EINMAL-PUR (I56) : garde — pendant ce banc, aucun module dont le chemin contient « lohn » n'est chargé ; et le graphe
// statique de l'original, coupé aux trois maillons ci-dessus, n'atteint plus la paie (jamais ouverte : `halt`).
describe("C2-EINMAL-PUR · le banc ne charge pas la paie", () => {
  it("registre des modules chargés : l'original et la copie sont là, aucun chemin « lohn »", () => {
    const l = geladen();
    expect(l.some((f) => f.endsWith("/zwillingZustand/assistenten.js"))).toBe(true);
    expect(l.some((f) => f.endsWith("/zwillingZustand/laden.js"))).toBe(true);
    expect(l.some((f) => f.endsWith("/v2/kanal/einmal.js"))).toBe(true);
    expect(l.filter((f) => /lohn/i.test(f))).toEqual([]);
  });
  it("graphe statique de l'original, coupé aux maillons mockés : zéro fichier « lohn »", () => {
    const coupe = ["../../../../data/backendFlag.js", "../../../zwillingZustand/echtzeit.js", "../../../zwillingZustand/ausfall.js", "../../../../supabase.js"].map((f) => resolve(__dirname, f));
    // C2-ROUGES-ESSAI-2 (I86) : reinheit.js n'a plus `halt` ni `jsx` (rendu à la base par C2-PAIE-JSX 20c064e1ea) : il les ignorait,
    // suivait les maillons coupés et OUVRAIT les fichiers lohn* atteints. `erreichbar` (_reinheitJsx.js) coupe et n'ouvre jamais la paie.
    const dateien = erreichbar(resolve(__dirname, "../../../zwillingZustand/assistenten.js"), { halt: (f) => coupe.includes(f) || /lohn/i.test(f) });
    expect(dateien.filter((f) => /lohn/i.test(f))).toEqual([]);
    expect(dateien.length).toBeGreaterThan(10);
  });
});
