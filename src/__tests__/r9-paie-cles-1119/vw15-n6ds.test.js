// ============================================================
//  R9 LOCAL 1119 (M6.diag, demande M6 n3pj) — monde repris de src/lib/__tests__/vw15-stundensaetze-nach-fiche-aenderung.test.js.
//  VW-15 (TRAIN-42 l.110) — « LES TAUX Std. SONT EFFACÉS APRÈS UNE
//  MODIFICATION DES FICHES PAR LA VERWALTUNG » (ORDRES-LOT-19, simulation
//  KW46). Interrupteur `verwaltung:loehne_nicht_purgen`, AUS par défaut.
//
//  LA CAUSE, mesurée ici et contre deux bancs existants :
//   · `stammdatenSchreiben` (lib/lohnsaetze.js:661) dépose TOUJOURS le blob
//     par `ohneLohnTeil` : les quatre champs de paie en sortent. C'est voulu
//     (faille n°370, geste 4) et deux bancs l'exigent ;
//   · mais la Verwaltung ne voit pas la paie (garde-fou ①) : la clef
//     `state:lohnsaetze` n'est PAS écrite par elle. Tant que la reprise n'a
//     pas couru, le blob est le SEUL porteur des taux, et ils s'en vont ;
//   · et au serveur, le retrait lui est de toute façon REFUSÉ (`42501`,
//     projection 20261028020400, banc `p059-1-lohn-darf-blob-ein-pglite` ③).
//
//  LA RÈGLE POSÉE : un profil qui n'écrit pas la clef de paie ne RETIRE pas
//  du blob ce qu'il y a lu — il le repose tel quel, depuis `letzterBlob` et
//  jamais depuis `sd`. Il n'ajoute rien, ne change rien. ÉTEINT : l'app
//  d'aujourd'hui à l'identique (②).
//
//  Ce banc joue le magasin comme la production (compare-and-swap, la clef de
//  paie refusée à qui n'a pas `lohn.write`), sur le patron du banc
//  `sim5-j-lohn-block-3-porte-ohne-lohnrecht`. DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const STAMM = "app:stammdaten";
const LOHN_KEY = "state:lohnsaetze";
const LOHN_WRITE = new Set(["master", "chefin", "lohn"]);

function welt() {
  const tisch = new Map();
  const zustand = { drole: null };
  const versuche = [];
  const speicher = {
    async get(key) {
      const r = tisch.get(key);
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value, erwartung) {
      versuche.push(key);
      const r = tisch.get(key);
      const darf = key !== LOHN_KEY || LOHN_WRITE.has(zustand.drole);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!darf || !r || r.version !== erwartung.v) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: r.version + 1 });
        return { version: r.version + 1 };
      }
      if (!darf) throw Object.assign(new Error("new row violates row-level security policy"), { code: "42501", status: 403 });
      const v = (r ? r.version : 0) + 1;
      tisch.set(key, { value, version: v });
      return { version: v };
    },
    subscribe() { return () => {}; },
  };
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, storage: speicher });
  return {
    zustand, versuche,
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
    hat: (key) => tisch.has(key),
  };
}

//  LA MAISON D'AVANT LA REPRISE : les taux vivent dans le blob, et la clef de
//  paie n'a JAMAIS été écrite (elle n'est pas dans le magasin du tout).
const BLOB_MIT_SAETZEN = () => ({
  mitarbeiter: [{ id: "m1", name: "Test Eins" }, { id: "m2", name: "Test Zwei" }],
  psa: { "100 SI": { k: ["Helm"] } },
  loehne: { m1: { std: 15, zusaetze: { "150": 2 } }, m2: { std: 17 } },
  funktionsZusaetze: { "100": 1 },
});

let W, S, L, F;
beforeEach(async () => {
  vi.resetModules();
  W = welt();
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  F = await import("../../data/backendFlag.js");
  L = await import("../../lib/lohnsaetze.js");
  L.lohnsaetzeVergessen();
  W.saeen(STAMM, BLOB_MIT_SAETZEN());
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

async function geste(drole, mutation) {
  W.zustand.drole = drole;
  const sd = await L.stammdatenLesen();
  const neu = mutation(JSON.parse(JSON.stringify(sd)));
  W.versuche.length = 0;
  return L.stammdatenSchreiben(neu, { schreiben: S.sSet, drole });
}

const AN = () => F._readFromFuerBank({ [L.VW15_SCHALTER]: "an" });
const AUS = () => F._readFromFuerBank({});
const umbenennen = (sd) => ({ ...sd, mitarbeiter: sd.mitarbeiter.map((m) => (m.id === "m1" ? { ...m, name: "Test Eins (neu)" } : m)) });

import { createHash } from "node:crypto";
const FELDER = ["loehne", "zuschlaege", "funktionsZusaetze", "vma"];
const stabil = (x) => (x && typeof x === "object" ? (Array.isArray(x) ? `[${x.map(stabil).join(",")}]` : `{${Object.keys(x).sort().map((k) => JSON.stringify(k) + ":" + stabil(x[k])).join(",")}}`) : JSON.stringify(x ?? null));
//  l'empreinte des 4 champs de paie du blob (md5, jamais un montant)
const md5Lohn = (blob) => createHash("md5").update(FELDER.map((f) => f + "=" + stabil(blob && blob[f])).join("|")).digest("hex");

describe("R9 local 1119 · VW-15, cas M3 n6ds (verwaltung:loehne_nicht_purgen)", () => {
  it("(a) AN : la Verwaltung enregistre → passe ; md5 des 4 champs de paie IDENTIQUE avant/après", async () => {
    const vorher = md5Lohn(W.lies(STAMM));
    AN();
    expect(await geste("verwaltung", umbenennen)).not.toBe(false);
    expect(md5Lohn(W.lies(STAMM))).toBe(vorher);
    expect(W.versuche).not.toContain(LOHN_KEY);
  });
  it("(a) témoin AUS : la même sauvegarde purge le blob (md5 change) — c'est le défaut VW-15", async () => {
    const vorher = md5Lohn(W.lies(STAMM));
    AUS();
    await geste("verwaltung", umbenennen);
    expect(md5Lohn(W.lies(STAMM))).not.toBe(vorher);
  });
  it("(b) AN : un taux changé ou ajouté par la Verwaltung est ignoré (rien d'ajouté, rien de changé)", async () => {
    const vorher = md5Lohn(W.lies(STAMM));
    AN();
    await geste("verwaltung", (sd) => ({ ...umbenennen(sd), loehne: { ...sd.loehne, m1: { std: 99 }, m3: { std: 50 } }, vma: { m1: 1 } }));
    expect(md5Lohn(W.lies(STAMM))).toBe(vorher);
  });
  it("(c) AN : le Lohn-Manager écrit un taux → passe (clef de paie écrite, taux nouveau)", async () => {
    AN();
    expect(await geste("lohn", (sd) => ({ ...sd, loehne: { ...sd.loehne, m1: { ...sd.loehne.m1, std: 16 } } }))).not.toBe(false);
    expect(W.lies(LOHN_KEY).loehne.m1.std).toBe(16);
  });
});
