// ============================================================
//  W4 « Lese-Umstellung » (27.10.2026) — le chemin du navigateur
//  (data/kvTabellenLesen.js, branché dans supabase.js get/getViele).
//   · seules les clés d'un domaine OUVERT, en dual/tables, prennent la porte ;
//   · une requête pour la liste, même forme que app_state ;
//   · porte absente ou en erreur : null → l'appelant lit app_state ;
//   · une abweichung ne se dit qu'une fois par clé et version ;
//   · supabase.js arme le CAS (versionSpalteDa) après une lecture par la porte.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { leseModusFuer, tabellenSchluessel, ueberTabellenLesen, _fuerBankZuruecksetzen } from "../../data/kvTabellenLesen.js";
import { KV_LESE_QUELLEN, leseDomaeneVon, leseOffen, LESE_PRAEFIX } from "../../data/kvLeseQuellen.js";
import { KV_SPIEGEL } from "../../data/quellenRegister.js";

const modus = (karte) => (d) => karte[d] || "kv";

function fakeSupabase(antwort) {
  const aufrufe = [];
  return { aufrufe, rpc: (name, args) => { aufrufe.push([name, args]); return typeof antwort === "function" ? antwort(name, args) : Promise.resolve(antwort); } };
}

beforeEach(() => _fuerBankZuruecksetzen());

describe("W4 · registre de lecture", () => {
  it("chaque domaine de lecture est une copie serveur connue (KV_SPIEGEL)", () => {
    for (const [d, q] of Object.entries(KV_LESE_QUELLEN)) expect(KV_SPIEGEL[q.spiegel || d], d).toBeTruthy();
  });
  it("clé exacte, clé de préfixe, clé étrangère", () => {
    expect(leseDomaeneVon("state:qualis")).toBe("qualis");
    expect(leseDomaeneVon("chat:konv:b_x")).toBe("chat");
    expect(leseDomaeneVon("chat:konv:")).toBe(null);
    expect(leseDomaeneVon("plan:praesenz:26.10-01.11.2026")).toBe("praesenz");
    expect(leseDomaeneVon("state:conf2")).toBe("bestaetigungen");
    expect(leseDomaeneVon("state:conf")).toBe("bestaetigungen_v1");   // même miroir (spiegel), son propre domaine de lecture
    expect(leseDomaeneVon("state:qualis2")).toBe(null);
    expect(leseDomaeneVon("plan:week:x")).toBe(null);
  });
  it("les domaines gelés ne s'ouvrent jamais, quel que soit le drapeau", () => {
    // 28.10.2026 R3.4 : tankbelegzuordnung dégelé (banc r34-tankbelegzuordnung-lesen-pglite)
    // 29.10.2026 EXT Domänen E : lohnsaetze dégelé (forme commune 20261031070000, banc ext-domaenen/e-domaenen-16-pglite)
    for (const d of ["dokumente", "stammdaten", "verwaltung"]) {
      expect(leseOffen(d), d).toBe(false);
      expect(leseModusFuer(KV_LESE_QUELLEN[d].schluessel, () => "tables"), d).toBe("kv");
    }
  });
  it("le préfixe kvs: ne touche pas les anciens domaines read_from (chat, ln …)", () => {
    expect(LESE_PRAEFIX).toBe("kvs:");
    expect(leseModusFuer("state:ln", modus({ ln: "tables" }))).toBe("kv");
    expect(leseModusFuer("state:ln", modus({ "kvs:ln": "tables" }))).toBe("tables");
  });
});

describe("W4 · la porte", () => {
  it("ne prend que les clés en dual/tables", () => {
    const m = modus({ "kvs:qualis": "dual", "kvs:geo": "tables", "kvs:wa": "kv" });
    expect(tabellenSchluessel(["state:qualis", "geo:ab", "state:wa", "foto:x", "state:fuelreq"], m)).toEqual(["state:qualis", "geo:ab"]);
    expect(tabellenSchluessel(["state:qualis"], null)).toEqual([]);   // drapeau pas encore chargé : KV
  });
  it("une requête pour la liste ; forme { value, version, da }", async () => {
    const sb = fakeSupabase({ data: [{ key: "geo:a", value: "{\"lat\":1}", version: 7, quelle: "tabellen", abweichung: null },
      { key: "geo:b", value: "null", version: null, quelle: "kv", abweichung: null },
      { key: "geo:c", value: null, version: null, da: false, quelle: "kv", abweichung: null }], error: null });
    const aus = await ueberTabellenLesen(sb, ["geo:a", "geo:b", "geo:c", "geo:d"]);
    expect(sb.aufrufe).toEqual([["kv_tabellen_lesen", { p_keys: ["geo:a", "geo:b", "geo:c", "geo:d"] }]]);
    // geo:c absente (da faux) ; geo:d refusée → pas dans la réponse : l'appelant la relit par son chemin
    expect(aus).toEqual({ "geo:a": { value: "{\"lat\":1}", version: 7, da: true, eigen: false }, "geo:b": { value: "null", version: null, da: true, eigen: false },
      "geo:c": { value: null, version: null, da: false, eigen: false } });
  });
  it("R3.2 : la part d'une clé refusée revient marquée eigen", async () => {
    const sb = fakeSupabase({ data: [{ key: "state:fuelreq", value: "{\"anfragen\":[]}", version: 9, da: true, quelle: "eigen", abweichung: null },
      { key: "state:personalakte", value: null, version: null, da: false, quelle: "verweigert", abweichung: null }], error: null });
    expect(await ueberTabellenLesen(sb, ["state:fuelreq", "state:personalakte"])).toEqual({
      "state:fuelreq": { value: "{\"anfragen\":[]}", version: 9, da: true, eigen: true },
      "state:personalakte": { value: null, version: null, da: false, eigen: false } });
  });
  it("porte absente (PGRST202) : null, puis plus aucune tentative dans la session", async () => {
    const sb = fakeSupabase({ data: null, error: { code: "PGRST202", message: "not found" }, status: 404 });
    expect(await ueberTabellenLesen(sb, ["geo:a"])).toBe(null);
    expect(await ueberTabellenLesen(sb, ["geo:a"])).toBe(null);
    expect(sb.aufrufe).toHaveLength(1);
  });
  it("erreur passagère ou exception : null (l'appelant lit app_state), on retente ensuite", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const sb = fakeSupabase(() => Promise.reject(new Error("netz")));
    expect(await ueberTabellenLesen(sb, ["geo:a"])).toBe(null);
    const sb2 = fakeSupabase({ data: null, error: { code: "57014", message: "timeout" }, status: 500 });
    expect(await ueberTabellenLesen(sb2, ["geo:a"])).toBe(null);
    expect(await ueberTabellenLesen(sb2, ["geo:a"])).toBe(null);
    expect(sb2.aufrufe).toHaveLength(2);
    warn.mockRestore();
  });
  it("abweichung : dite une fois par clé et version", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const sb = fakeSupabase({ data: [{ key: "state:qualis", value: "[]", version: 3, quelle: "kv", abweichung: "spiegel" }], error: null });
    await ueberTabellenLesen(sb, ["state:qualis"]);
    await ueberTabellenLesen(sb, ["state:qualis"]);
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("[w4-lesen]"))).toHaveLength(1);
    warn.mockRestore();
  });
  it("le signal d'abandon suit la requête", async () => {
    const ctrl = new AbortController();
    let gesehen = null;
    const sb = { rpc: () => ({ abortSignal: (s) => { gesehen = s; return Promise.resolve({ data: [], error: null }); } }) };
    expect(await ueberTabellenLesen(sb, ["geo:a"], ctrl.signal)).toEqual({});
    expect(gesehen).toBe(ctrl.signal);
  });
});

describe("W4 · supabase.js branche la porte sans changer le contrat", () => {
  const SRC = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
  it("get : la porte d'abord, app_state sans réponse ou si refusée ; le CAS s'arme", () => {
    expect(SRC).toContain("async get(key, _frisch, opts) { const sig = opts && opts.signal; if (tabellenSchluessel([key], leseModus).length) { const ueber = await ueberTabellenLesen(supabase, [key], sig); if (ueber && ueber[key]) { const { eigen, ...z } = ueber[key]; if (eigen) eigenGelesen.merken(aktuellesKonto, key, z); else eigenGelesen.vergessen(aktuellesKonto, key); if (z.version != null && !eigen) versionSpalteDa = true; return z.da ? z : null; } }");
  });
  it("getViele : les clés miroitées par la porte, le reste (et les refusées) par app_state", () => {
    expect(SRC).toContain("const tk = tabellenSchluessel(liste, leseModus); const ueber = tk.length ? await ueberTabellenLesen(supabase, tk, sig) : null; if (ueber) { for (const [k, { eigen, ...z }] of Object.entries(ueber)) { if (eigen) eigenGelesen.merken(aktuellesKonto, k, z); else eigenGelesen.vergessen(aktuellesKonto, k); if (z.version != null && !eigen) versionSpalteDa = true; if (z.da) aus[k] = z; } liste = liste.filter((k) => !(k in ueber)); if (!liste.length) return aus; }");
  });
  it("les ajouts W4 tiennent sur des lignes existantes (supabase.js est cité par numéro de ligne, LAUF 4 ⑦)", () => {
    const zeilen = SRC.split("\n").filter((l) => /tabellenSchluessel|ueberTabellenLesen|leseModus/.test(l));
    expect(zeilen).toHaveLength(3);   // en-tête d'import, get, getViele : chacun sur une seule ligne
  });
  it("backendFlag arrive par import dynamique (n°98)", () => {
    expect(SRC).toMatch(/import\("\.\/data\/backendFlag\.js"\)\.then\(\(m\) => \{ leseModus = m\.modusFuer; \}\)\.catch\(\(e\) => console\.warn\(/);
    expect(SRC).not.toMatch(/from "\.\/data\/backendFlag\.js"/);
  });
});
