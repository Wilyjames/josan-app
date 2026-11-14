// ============================================================
//  H3 (appjsx-dup) — LA RÉINDEXATION D'UN « DUPLIZIEREN » NE RÉÉCRIT PAS
//  UNE LECTURE TOMBÉE.
//
//  App.jsx (dupB) lit les magasins à clé de Kasten par `sGet(k, {})`, les
//  décale (`nachDuplikationReindexieren`) et les rend à
//  `duplikationSchreiben`. Une lecture tombée (réseau, 408, 5xx, 401) rend le
//  repli `{}`, la mémoire de l'onglet ou le miroir — sans version. Avant ce
//  correctif, chaque paire repartait par `sSet` : `{}` ou une copie périmée
//  décalée écrasait le magasin du serveur, sans compare-and-swap.
//
//  Attendu : ① une lecture incertaine → AUCUNE écriture, toutes les paires
//  refusées (l'écran dit déjà « Nummerierung … neu laden ») ; ② un magasin
//  que la réindexation ne change pas n'est pas réécrit ; ③ lectures fraîches
//  → seules les paires changées partent.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, kontoWerteVergessen } from "../storage.js";
import { _leseFehlerVergessen } from "../leseFehler.js";
import { nachDuplikationReindexieren } from "../baustelleCascade.js";
import { duplikationSchreiben, DUPLIKAT_LESUNG_STRENG } from "../duplikationSchreiben.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";   // P97 · a2-droits ② : le durcissement est derrière une clé AUS ; ce banc mesure le comportement SOUS EIN

const WOCHE = "2026-W45";
let echt, server, fallen, schreibungen;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  try { localStorage.clear(); } catch { /* */ }
  _leseFehlerVergessen();
  kontoWerteVergessen();
  setDemo(false);
  _readFromFuerBank({ [DUPLIKAT_LESUNG_STRENG]: "an" });   // P97 : sans la clé, l'app écrit comme avant (l'état de la prod)
  globalThis.window = globalThis.window || {};
  echt = globalThis.window.storage;
  server = {};
  fallen = new Set();
  schreibungen = [];
  const schreib = (name) => async (key, value) => {
    schreibungen.push({ name, key, value });
    server[key] = { value, version: ((server[key] && server[key].version) || 1) + 1 };
    return { ok: true, version: server[key].version };
  };
  globalThis.window.storage = {
    get: async (key) => {
      if (fallen.has(key)) throw Object.assign(new Error("Failed to fetch"), { name: "TypeError" });
      const z = server[key];
      return z ? { key, value: z.value, version: z.version } : null;
    },
    set: schreib("set"),
    setMitEntfernen: schreib("setMitEntfernen"),
  };
});
afterEach(() => { globalThis.window.storage = echt; setDemo(true); _leseFehlerVergessen(); kontoWerteVergessen(); });

const legen = (key, wert) => { server[key] = { value: JSON.stringify(wert), version: 5 }; };
async function duplizieren(namen, bi = 0, wi = 0) {
  const gelesen = await Promise.all(namen.map(async (k) => [k, await sGet(k, {})]));
  const neu = nachDuplikationReindexieren({ weekTag: WOCHE, wi, speicher: Object.fromEntries(gelesen) }, bi);
  const paare = Object.entries(neu);
  const erg = await duplikationSchreiben(paare, Object.fromEntries(gelesen));
  return { paare, erg };
}

describe("H3 ① lecture tombée → rien n'est écrit", () => {
  it("state:hinweise illisible : le repli {} ne remplace pas le magasin du serveur", async () => {
    legen("state:hinweise", { "0_1": "Hinweis A", "0_2": "Hinweis B" });
    fallen.add("state:hinweise");
    const { erg } = await duplizieren(["state:hinweise"]);
    expect(schreibungen).toEqual([]);
    expect(JSON.parse(server["state:hinweise"].value)).toEqual({ "0_1": "Hinweis A", "0_2": "Hinweis B" });
    expect(erg.length).toBe(1);
    expect(erg[0].status).toBe("rejected");
  });
  it("une copie d'onglet périmée (MEM) décalée n'est pas réécrite", async () => {
    legen("state:hinweise", { "0_1": "neu vom Server" });
    MEM["state:hinweise"] = { "0_1": "alt im Tab" };
    fallen.add("state:hinweise");
    await duplizieren(["state:hinweise"]);
    expect(schreibungen).toEqual([]);
    expect(JSON.parse(server["state:hinweise"].value)).toEqual({ "0_1": "neu vom Server" });
  });
  it("une seule lecture tombée refuse la réindexation ENTIÈRE (pas de demi-décalage)", async () => {
    legen("state:hinweise", { "0_1": "H" });
    fallen.add("state:hinweise");
    const { paare, erg } = await duplizieren(["state:hinweise", "state:anderes"]);
    // state:anderes n'est pas une famille connue : il passe tel quel ; la
    // lecture tombée de state:hinweise suffit à tout refuser.
    expect(schreibungen).toEqual([]);
    expect(erg.length).toBe(paare.length);
    expect(erg.every((r) => r.status === "rejected")).toBe(true);
  });
});

describe("H3 ② / ③ lectures fraîches", () => {
  it("un magasin inchangé par la réindexation n'est pas réécrit ; le changé part", async () => {
    legen("state:hinweise", { "0_1": "H1" });
    legen("state:anderes", { x: 1 });
    const { paare, erg } = await duplizieren(["state:hinweise", "state:anderes"]);
    expect(erg.every((r) => r.status === "fulfilled")).toBe(true);
    expect(erg.length).toBe(paare.length);
    expect(schreibungen.map((s) => s.key)).toEqual(["state:hinweise"]);
    expect(JSON.parse(server["state:hinweise"].value)).toEqual({ "0_2": "H1" });
    expect(JSON.parse(server["state:anderes"].value)).toEqual({ x: 1 });
  });
  it("un magasin absent du serveur (lu frais, vide) n'est pas créé à {}", async () => {
    const { erg } = await duplizieren(["state:hinweise"]);
    expect(erg[0].status).toBe("fulfilled");
    expect(schreibungen).toEqual([]);
  });
});
