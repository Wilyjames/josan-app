// ============================================================
//  M1.r24 · lot 4 (paie et montants) — src/lib/lohnsaetze.js:807-812 (`lohnTeilGeaendert`).
//
//  Un profil qui VOIT les Stundenlöhne sans les écrire (qm) enregistre une ligne PSA.
//  L'écran passe TOUJOURS par `normSd` avant d'écrire (legacy/App.jsx:2449 :
//  `const frisch=normSd(await stammdatenLesen())`), et `normSd` ajoute à la part paie
//  ce que le magasin ne porte pas encore (les versions « ab 01.09.2026 » de LN-ABGLEICH,
//  `lnZuschlagVersionen`). `lohnTeilGeaendert` compare alors la forme NORMALISÉE de
//  l'écran à la forme BRUTE lue : « geändert » — et la porte refuse tout le geste avec
//  « Keine Berechtigung — dein Profil darf die Stundensätze nur lesen », alors que ce
//  profil n'a touché à aucun taux. (`lohnTeilWieGelesen`, 20 lignes plus bas, compare
//  déjà les deux côtés normalisés — pour ceux qui ont le droit d'écrire.)
//
//  Le magasin est joué comme dans lib/__tests__/sim5-j-lohn-block-3-porte-ohne-lohnrecht.
//  Données fictives (« Person A »).
//  l-revue-c 11.11 : repris du banc rouge de M1.r24 (origin/m1/r24-1111 @9da620d211) + le témoin inverse :
//  un taux VRAIMENT changé par qm reste refusé.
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
    async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value, erwartung) {
      versuche.push(key);
      const r = tisch.get(key);
      const darf = key !== LOHN_KEY || LOHN_WRITE.has(zustand.drole);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!darf || !r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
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

let W, S, L, LOHN;
beforeEach(async () => {
  vi.resetModules();
  W = welt();
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  L = await import("../../lib/lohnsaetze.js");
  LOHN = await import("../../lib/lohn.js");
  L.lohnsaetzeVergessen();
  W.saeen(STAMM, { mitarbeiter: [{ id: "m1", name: "Person A" }], psa: { "100 SI": { k: ["Helm"] } } });
  // La part paie telle qu'un Lohnbüro l'a enregistrée AVANT le 04.11.2026 : les quatre règles de
  // la maison, leurs numéros de Lohnart, les jours fériés — et pas encore les versions LN-ABGLEICH.
  W.saeen(LOHN_KEY, {
    loehne: { m1: { std: 18 } }, funktionsZusaetze: {},
    zuschlaege: { regeln: LOHN.ZUSCHLAG_DEF.regeln.map((r) => ({ ...r })), feiertage: [...LOHN.ZUSCHLAG_DEF.feiertage] },
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("lohnsaetze.js — qui voit la paie sans l'écrire n'est pas refusé pour une forme que normSd a posée", () => {
  it("qm ajoute une ligne PSA (aucun taux touché) : le geste part, la clef de paie reste intacte", async () => {
    W.zustand.drole = "qm";
    const paieAvant = W.lies(LOHN_KEY);
    // Le chemin de l'écran, mot pour mot (legacy/App.jsx:2449-2451).
    const frisch = LOHN.normSd(await L.stammdatenLesen());
    const neu = { ...frisch, psa: { ...frisch.psa, "100 SI": { k: ["Helm", "Weste"] } } };
    W.versuche.length = 0;
    const urteil = await L.stammdatenSchreiben(neu, { schreiben: S.sSet, drole: "qm" }).then((ok) => ({ ok }), (e) => ({ fehler: e.message }));
    expect(urteil.fehler, "aucun taux n'a été changé : la porte ne doit pas dire « nur lesen »").toBeUndefined();
    expect(W.lies(STAMM).psa["100 SI"].k, "la ligne PSA est enregistrée").toEqual(["Helm", "Weste"]);
    expect(W.versuche, "la clef de paie n'est pas déposée").not.toContain(LOHN_KEY);
    expect(W.lies(LOHN_KEY)).toEqual(paieAvant);
  });
  it("témoin : qm change VRAIMENT un taux → toujours refusé, rien ne part", async () => {
    W.zustand.drole = "qm";
    const paieAvant = W.lies(LOHN_KEY);
    const frisch = LOHN.normSd(await L.stammdatenLesen());
    const neu = { ...frisch, loehne: { ...frisch.loehne, m1: { ...(frisch.loehne?.m1 || {}), std: 19 } } };
    W.versuche.length = 0;
    const urteil = await L.stammdatenSchreiben(neu, { schreiben: S.sSet, drole: "qm" }).then((ok) => ({ ok }), (e) => ({ fehler: e.message }));
    expect(urteil.fehler).toBe(L.LOHN_NUR_LESEN_TEXT);
    expect(W.versuche).not.toContain(LOHN_KEY);
    expect(W.lies(LOHN_KEY)).toEqual(paieAvant);
  });
});
