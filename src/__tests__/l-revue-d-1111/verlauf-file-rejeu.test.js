// ============================================================
//  A.l-revue-d (11.11.2026) — la file durable du Verlauf (« verlauf:offen »).
//  P084-05 rend le geste réussi hors ligne « parce que la trace est gardée
//  sur l'appareil » — mais `verlaufNachholen` n'avait AUCUN appelant dans
//  l'app : la trace gardée ne repartait jamais.
//   V1  la ligne gardée hors ligne repart à la prochaine écriture réussie ;
//   V2  un refus du SERVEUR enveloppé (« verlauf_anhaengen : … statement
//       timeout », code 57014 dans `cause`) n'est pas une panne réseau : le
//       geste n'est pas dit réussi ;
//   V3  un rejeu refusé ne double pas la file, et ne compte pas « écrite »
//       une ligne qui ne l'est pas.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const netz = { art: "ok", gesendet: [] };
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  istTeamModus: () => true, DEMO: false, frischGelesen: () => true,
  sGet: async (_k, d) => d, sSeriell: async (_k, fn) => fn(), sSet: async () => ({ ok: true }) }));
vi.mock("../../lib/verlaufTabelle.js", async (orig) => ({ ...(await orig()),
  verlaufModus: () => "tables", verlaufNurEinfuegen: () => true, kvJournalOffen: async () => true,
  tabelleAnhaengen: async (ev) => {
    if (netz.art === "offline") throw new TypeError("Failed to fetch");
    if (netz.art === "timeout") throw Object.assign(new Error("verlauf_anhaengen : canceling statement due to statement timeout"), { cause: { code: "57014", message: "canceling statement due to statement timeout" } });
    if (netz.art === "refus") throw Object.assign(new Error("verlauf_anhaengen : 42501"), { cause: { code: "42501" } });
    netz.gesendet.push(ev.id); return [ev];
  } }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), konfigAusstehend: () => false, konfigZuletzt: () => ({ verlauf: "tables" }), verlaufKvAus: () => true }));

function speicher() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, _m: m };
}
const offen = (ls) => JSON.parse(ls.getItem("verlauf:offen") || "[]");
const E = (aktion, ref) => ({ aktion, akteur: "Bank Person", rolle: "material", domaene: "material", ref });
let ls, V;
beforeEach(async () => {
  vi.resetModules(); netz.art = "ok"; netz.gesendet = [];
  globalThis.window = globalThis.window || { storage: {} };
  ls = speicher(); vi.stubGlobal("localStorage", ls);
  V = await import("../../lib/verlauf.js");
});

describe("V1 · la trace gardée hors ligne repart toute seule", () => {
  it("hors ligne : le geste réussit, la ligne attend ; au retour, la prochaine écriture réussie l'emmène", async () => {
    netz.art = "offline";
    const a = await V.logEreignis(E("miete_erfasst", "m1"));
    expect(a && a.aktion).toBe("miete_erfasst");
    expect(offen(ls).length).toBe(1);
    netz.art = "ok";
    const b = await V.logEreignis(E("miete_geaendert", "m2"));
    await vi.waitFor(() => expect(offen(ls).length).toBe(0), { timeout: 3000 });
    expect(netz.gesendet).toContain(a.id);
    expect(netz.gesendet).toContain(b.id);
    expect(netz.gesendet.filter((x) => x === a.id).length, "une seule fois").toBe(1);
  });
});

describe("V2 · un refus du serveur n'est pas une panne réseau", () => {
  it("« statement timeout » (57014 dans cause) : le geste n'est PAS dit réussi", async () => {
    netz.art = "timeout";
    const err = await V.logEreignis(E("miete_erfasst", "m3")).then(() => null, (e) => e);
    expect(err, "le refus du serveur doit remonter").toBeTruthy();
  });
  it("témoin : la vraie panne réseau reste avalée quand la ligne est gardée", async () => {
    netz.art = "offline";
    await expect(V.logEreignis(E("miete_erfasst", "m4"))).resolves.toBeTruthy();
  });
});

describe("V3 · un rejeu refusé ne double pas la file", () => {
  it("deux rejeux refusés : toujours UNE ligne, zéro « écrite »", async () => {
    netz.art = "offline";
    await V.logEreignis(E("miete_erfasst", "m5"));
    expect(offen(ls).length).toBe(1);
    netz.art = "refus";
    expect(await V.verlaufNachholen()).toBe(0);
    expect(await V.verlaufNachholen()).toBe(0);
    expect(offen(ls).length).toBe(1);
    netz.art = "offline";
    expect(await V.verlaufNachholen(), "hors ligne : rien n'est écrit, rien n'est compté").toBe(0);
    expect(offen(ls).length).toBe(1);
    netz.art = "ok";
    expect(await V.verlaufNachholen()).toBe(1);
    expect(offen(ls).length).toBe(0);
  });
});
