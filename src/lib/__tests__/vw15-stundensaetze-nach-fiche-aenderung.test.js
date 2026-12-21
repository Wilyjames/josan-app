// ============================================================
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
  S = await import("../storage.js");
  S.setDemo(false);
  F = await import("../../data/backendFlag.js");
  L = await import("../lohnsaetze.js");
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

describe("VW-15 · la Verwaltung renomme un homme : ce que le blob porte ne s'en va plus", () => {
  it("① l'interrupteur s'appelle verwaltung:loehne_nicht_purgen et est ÉTEINT par défaut", async () => {
    expect(L.VW15_SCHALTER).toBe("verwaltung:loehne_nicht_purgen");
    expect(L.loehneNichtPurgenAn()).toBe(false);
  });

  it("② la reprise n'a pas couru : le blob porte les taux, et la Verwaltung les lit", async () => {
    W.zustand.drole = "verwaltung";
    const sd = await L.stammdatenLesen();
    expect(W.hat(LOHN_KEY), "la clef de paie n'existe pas").toBe(false);
    expect(sd.loehne.m1.std, "le blob fait foi (garde-fou ③)").toBe(15);
  });

  it("③ ÉTEINT (défaut) : l'app d'aujourd'hui à l'identique — le blob hérité se nettoie", async () => {
    AUS();
    const ok = await geste("verwaltung", umbenennen);
    expect(ok).not.toBe(false);
    for (const f of ["loehne", "funktionsZusaetze"])
      expect(W.lies(STAMM)[f], f + " : rien ne change sans l'interrupteur").toBeUndefined();
  });

  it("④ ALLUMÉ : la fiche est enregistrée ET les taux que le blob portait restent", async () => {
    AN();
    const ok = await geste("verwaltung", umbenennen);
    expect(ok).not.toBe(false);
    expect(W.versuche, "garde-fou ① : la clef de paie n'est toujours pas touchée").not.toContain(LOHN_KEY);
    const blob = W.lies(STAMM);
    expect(blob.mitarbeiter.find((m) => m.id === "m1").name, "le geste a bien eu lieu").toBe("Test Eins (neu)");
    expect(blob.loehne, "les taux sont encore là — personne d'autre ne les porte").toEqual(BLOB_MIT_SAETZEN().loehne);
    expect(blob.funktionsZusaetze).toEqual({ "100": 1 });
  });

  it("⑤ ALLUMÉ : et la relecture suivante les rend — le Lohnbüro ne repart pas du vide", async () => {
    AN();
    await geste("verwaltung", umbenennen);
    L.lohnsaetzeVergessen();
    W.zustand.drole = "lohn";
    const sd = await L.stammdatenLesen();
    expect(sd.loehne.m1.std).toBe(15);
    expect(sd.loehne.m2.std).toBe(17);
    expect(sd.loehne.m1.zusaetze).toEqual({ "150": 2 });
  });

  it("⑥ ALLUMÉ : la Verwaltung ne peut pas CHANGER un taux par ce chemin — la valeur reposée vient du magasin", async () => {
    AN();
    await geste("verwaltung", (sd) => ({ ...umbenennen(sd), loehne: { m1: { std: 99 }, m2: { std: 99 } } }));
    expect(W.lies(STAMM).loehne, "ce que le blob portait, pas ce que l'écran propose").toEqual(BLOB_MIT_SAETZEN().loehne);
  });

  it("⑦ ALLUMÉ : le profil qui ÉCRIT la clef de paie nettoie le blob exactement comme avant", async () => {
    AN();
    const ok = await geste("lohn", umbenennen);
    expect(ok).not.toBe(false);
    expect(W.versuche[0], "garde-fou ② : la paie d'abord").toBe(LOHN_KEY);
    for (const f of ["loehne", "funktionsZusaetze"])
      expect(W.lies(STAMM)[f], f + " : le nettoyage reste le geste de qui a le droit").toBeUndefined();
    expect(W.lies(LOHN_KEY).loehne.m1.std, "et les taux sont passés derrière la serrure").toBe(15);
  });

  it("⑧ ALLUMÉ, sans lecture préalable : on écrit comme avant — on ne devine pas", async () => {
    AN();
    W.zustand.drole = "verwaltung";
    L.lohnsaetzeVergessen();
    const ok = await L.stammdatenSchreiben({ mitarbeiter: [{ id: "m1", name: "Ohne Lesung" }] }, { schreiben: S.sSet, drole: "verwaltung" });
    expect(ok).not.toBe(false);
    expect(W.lies(STAMM).loehne).toBeUndefined();
  });
});
