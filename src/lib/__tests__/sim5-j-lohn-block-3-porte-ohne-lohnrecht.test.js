// ============================================================
//  SIM5 · HOTFIX J-LOHN-BLOCK, VOLET 3 — RIEN NE SE PERD EN SILENCE, ET UN
//  PROFIL SANS DROIT SUR LA PAIE N'EST PLUS PRIS EN OTAGE PAR ELLE.
//
//  LA PORTE `stammdatenSchreiben` (lib/lohnsaetze.js) pose la paie D'ABORD
//  (garde-fou ②) dès que `darfLohnsaetze(drole)` dit oui — et
//  `darfLohnsaetze` est le droit de VOIR (`ansichtenVon(drole)
//  .includes("loehne")`). Pour `qm`, qui voit et n'écrit pas, CHAQUE
//  écriture des Stammdaten redéposait donc `state:lohnsaetze`, inchangé ou
//  non. Le serveur filtre la ligne (policy `app_state_aendern`, USING
//  `app_state_schreibbar` → `lohn.write`) : l'UPDATE conditionnel touche zéro
//  ligne, `supabase.js#set` le lit comme une COLLISION, la porte jette — et
//  le blob, lui, ne part jamais. Le geste le plus anodin (une ligne PSA)
//  finissait sur « Daten wurden zwischenzeitlich geändert ».
//
//  CE BANC JOUE LE MAGASIN COMME LA PRODUCTION : un compare-and-swap, et la
//  clef de paie dont l'UPDATE « ne trouve pas la ligne » pour qui n'a pas
//  `lohn.write` (la collision que `supabase.js` fabrique, l.331).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import auto from "../../i18n.auto.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const SRC = readFileSync(new URL("../lohnsaetze.js", import.meta.url), "utf8");
const STAMM = "app:stammdaten";
const LOHN_KEY = "state:lohnsaetze";
const LOHN_WRITE = new Set(["master", "chefin", "lohn"]);   // lohn.write côté serveur (Q23, Q15)
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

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
        // La policy filtre la ligne : zéro ligne touchée, SANS erreur —
        // `supabase.js#set` en fait une collision (l.331).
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
  };
}

const BLOB = () => ({ mitarbeiter: [{ id: "m1", name: "Test Eins" }], psa: { "100 SI": { k: ["Helm"] } } });
const PAIE = (std) => ({ loehne: { m1: { std } }, funktionsZusaetze: { "100": 1 } });

let W, S, L;
beforeEach(async () => {
  vi.resetModules();
  W = welt();
  S = await import("../storage.js");
  S.setDemo(false);
  L = await import("../lohnsaetze.js");
  L.lohnsaetzeVergessen();
  W.saeen(STAMM, BLOB());
  W.saeen(LOHN_KEY, PAIE(18));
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

describe("J-LOHN-BLOCK ③ — qm voit la paie, ne l'écrit pas, et n'est plus bloqué par elle", () => {
  it("① un geste SANS paie (une ligne PSA) part entier : le blob est écrit, la clef de paie n'est pas touchée", async () => {
    const ok = await geste("qm", (sd) => ({ ...sd, psa: { ...sd.psa, "100 SI": { k: ["Helm", "Weste"] } } }));
    expect(ok).not.toBe(false);
    expect(W.versuche, "la clef de paie ne part plus").not.toContain(LOHN_KEY);
    expect(W.lies(STAMM).psa["100 SI"].k, "le geste a eu lieu").toEqual(["Helm", "Weste"]);
    expect(W.lies(LOHN_KEY), "la paie est intacte").toEqual(PAIE(18));
  });

  it("② un taux CHANGÉ par ce profil est REFUSÉ, nommé — jamais élidé en silence", async () => {
    const e = await geste("qm", (sd) => ({ ...sd, loehne: { m1: { std: 25 } } })).then(() => null, (f) => f);
    expect(e, "l'appelant reçoit le refus").toBeTruthy();
    expect(e.kollision, "ce n'est PAS une collision : personne n'a écrit avant lui").toBeFalsy();
    expect(e.code).toBe("kein_recht");
    expect(e.message).toBe(L.LOHN_NUR_LESEN_TEXT);
    expect(e.message, "la forme que App.jsx reconnaît comme un refus de droit (istRechtRefus)").toMatch(/^Keine Berechtigung/);
    expect(W.versuche, "rien n'est envoyé : ni la paie, ni un blob qui ferait croire au geste").toEqual([]);
    expect(W.lies(LOHN_KEY)).toEqual(PAIE(18));
    expect(S.ausstehendeSchreibungen(), "et rien n'est garé : la saisie condamnée n'entre pas dans la file").toHaveLength(0);
  });

  it("③ le Lohnbüro écrit la paie exactement comme avant (garde-fou ② : la paie d'abord)", async () => {
    await geste("lohn", (sd) => ({ ...sd, loehne: { m1: { std: 19 } } }));
    expect(W.versuche[0]).toBe(LOHN_KEY);
    expect(W.lies(LOHN_KEY).loehne.m1.std).toBe(19);
  });

  it("④ la Verwaltung (qui ne voit pas la paie) : garde-fou ① inchangé, la clef n'est pas touchée", async () => {
    const ok = await geste("verwaltung", (sd) => ({ ...sd, psa: {} }));
    expect(ok).not.toBe(false);
    expect(W.versuche).not.toContain(LOHN_KEY);
  });

  it("⑤ hors session (drole inconnu au montage) : rien ne change — la clef n'est pas touchée", async () => {
    await geste(undefined, (sd) => ({ ...sd, psa: {} }));
    expect(W.versuche).not.toContain(LOHN_KEY);
  });
});

describe("J-LOHN-BLOCK ③ — la règle est écrite une fois, et les deux autres chemins la suivent", () => {
  it("⑥ le droit d'ÉCRIRE la paie est le droit de voir ET le domaine « lohn » de la matrice vivante", () => {
    expect(SRC).toMatch(/function lohnSchreibrecht\(drole\) \{\s*return darfLohnsaetze\(drole\) && darfSchreiben\("lohn", drole, schreibRechteAktuell\(\)\);/);
    expect(SRC).toContain("if (lohnWeg) {");
    expect(SRC).toContain("darfLohn: lohnSchreibrecht(drole),");
    expect(SRC).toContain("const lohnSatz = lohnSchreibrecht(drole) ? lohnsaetzeTeilen(lohnTeil(sd)).satz : null;");
    // `darfLohnsaetze` garde son sens (VOIR) : la lecture, Konditionen et BueroTab le lisent ainsi.
    expect(SRC).toMatch(/export function darfLohnsaetze\(drole\) \{[\s\S]{0,400}return ansichtenVon\(drole\)\.includes\("loehne"\);/);
  });

  it("⑦ la décision du 13.10 (« un refus de droit n'emporte pas la saisie ») est intacte", () => {
    const corps = SRC.slice(SRC.indexOf("async function fichenZuerst"), SRC.indexOf("export async function stammdatenSchreiben"));
    expect(corps.split('if (e && e.code === "kein_recht") { rechtVerweigertMerken(RECHT_FICHEN); return; }').length - 1).toBe(2);
    expect(SRC, "et elle est confrontée par écrit en fin de fichier").toMatch(/J-LOHN-BLOCK[\s\S]*13\.10[\s\S]*ABSORB/);
  });

  it("⑧ la phrase du refus parle les cinq langues", () => {
    for (const l of LANGUES) {
      expect(auto[l] && auto[l][L.LOHN_NUR_LESEN_TEXT], l).toBeTruthy();
      expect(auto[l][L.LOHN_NUR_LESEN_TEXT]).not.toBe(L.LOHN_NUR_LESEN_TEXT);
    }
  });
});
