// ============================================================
//  notif-bout-en-bout · A5 (audit C.aud-notif) — UNE CLOCHE ÉMISE HORS
//  RÉSEAU N'EST PLUS PERDUE. Exemple de l'audit : l'Absage d'un salarié dans
//  un tunnel ; la Bestätigung part en file (conf2), la cloche vers
//  `dispo:einsatzleiter` mourait dans un console.warn. Désormais
//  `tabelleSenden` garde le lot exact (pour SON compte) quand le réseau
//  manque, et le rejoue au retour (glocke_senden est idempotent par
//  quelle_id). Un REFUS du serveur (code SQL) n'est jamais rejoué.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import * as W from "../../modules/notifications/warteschlange.js";

let speicher;
beforeEach(() => {
  speicher = new Map();
  vi.stubGlobal("window", { localStorage: {
    getItem: (k) => (speicher.has(k) ? speicher.get(k) : null),
    setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) } });
});
const NETZ = { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" };
const LOT = [{ id: "absage:ma-7:2026-11-07", an: "dispo:einsatzleiter", typ: "ma_absage", titel: "Absage" }];

describe("A5 · ce qui est provisoire, ce qui est un refus", () => {
  it("réseau absent, délai, 5xx : provisoire", () => {
    expect(W.istVorlaeufig(NETZ)).toBe(true);
    expect(W.istVorlaeufig({ message: "NetworkError when attempting to fetch resource.", code: "" })).toBe(true);
    expect(W.istVorlaeufig({ message: "Load failed" })).toBe(true);
    expect(W.istVorlaeufig({ message: "upstream", status: 503 })).toBe(true);
  });
  it("refus du serveur (code SQL, droit, adresse) : jamais rejoué", () => {
    expect(W.istVorlaeufig({ message: "Keine Berechtigung", code: "42501" })).toBe(false);
    expect(W.istVorlaeufig({ message: "Liste fehlt", code: "22023" })).toBe(false);
    expect(W.istVorlaeufig({ message: "JWT expired", code: "PGRST301", status: 401 })).toBe(false);
    expect(W.istVorlaeufig(null)).toBe(false);
    expect(W.istVorlaeufig({ message: "permission denied while fetching row", code: "42501" }), "un code du serveur prime sur le mot").toBe(false);
  });
});

describe("A5 · la file garde, rejoue, oublie au bon moment", () => {
  it("garde le lot exact pour son compte, et le rejoue tel quel au retour du réseau", async () => {
    W.merken("u1", LOT, 1000);
    expect(W.anzahl()).toBe(1);
    const rpc = vi.fn(async () => ({ data: { geschrieben: 1 }, error: null }));
    const r = await W.abspielen({ uid: "u1", senden: rpc, jetzt: 2000 });
    expect(rpc).toHaveBeenCalledWith(LOT);
    expect(r).toEqual({ gesendet: 1, offen: 0, verworfen: 0 });
    expect(W.anzahl()).toBe(0);
  });
  it("réseau toujours absent : le lot reste ; refus au rejeu : il part de la file (nommé)", async () => {
    W.merken("u1", LOT, 1000);
    expect(await W.abspielen({ uid: "u1", senden: async () => ({ error: NETZ }), jetzt: 2000 })).toEqual({ gesendet: 0, offen: 1, verworfen: 0 });
    expect(W.anzahl()).toBe(1);
    expect(await W.abspielen({ uid: "u1", senden: async () => ({ error: { message: "Keine Berechtigung", code: "42501" } }), jetzt: 3000 }))
      .toEqual({ gesendet: 0, offen: 0, verworfen: 1 });
    expect(W.anzahl()).toBe(0);
  });
  it("un autre compte sur le même appareil ne rejoue pas les cloches du premier", async () => {
    W.merken("u1", LOT, 1000);
    const rpc = vi.fn();
    expect(await W.abspielen({ uid: "u2", senden: rpc, jetzt: 2000 })).toEqual({ gesendet: 0, offen: 0, verworfen: 0 });
    expect(rpc).not.toHaveBeenCalled();
    expect(W.anzahl()).toBe(1);
  });
  it("au-delà de 24 h, un avis n'a plus de sens : oublié sans être envoyé", async () => {
    W.merken("u1", LOT, 0);
    const rpc = vi.fn();
    expect(await W.abspielen({ uid: "u1", senden: rpc, jetzt: 25 * 3600e3 })).toEqual({ gesendet: 0, offen: 0, verworfen: 1 });
    expect(rpc).not.toHaveBeenCalled();
  });
  it("le même avis gardé deux fois ne part qu'une fois (même lot = une entrée)", async () => {
    W.merken("u1", LOT, 1000); W.merken("u1", LOT, 1500);
    expect(W.anzahl()).toBe(1);
  });
  it("la file est bornée (200 lots) : les plus anciens partent d'abord", () => {
    for (let i = 0; i < 205; i++) W.merken("u1", [{ ...LOT[0], id: "x" + i }], i);
    expect(W.anzahl()).toBe(200);
  });
  it("stockage refusé (fenêtre privée) : rien ne lève", async () => {
    vi.stubGlobal("window", { localStorage: { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); } } });
    expect(() => W.merken("u1", LOT, 1)).not.toThrow();
    expect(await W.abspielen({ uid: "u1", senden: vi.fn(), jetzt: 2 })).toEqual({ gesendet: 0, offen: 0, verworfen: 0 });
  });
});

describe("A5 · branché sur la vraie porte", () => {
  it("tabelleSenden garde le lot sur une erreur provisoire, et la cloche rejoue au montage et au retour du réseau", async () => {
    const fs = await import("node:fs");
    const REPO = fs.readFileSync("src/modules/notifications/repository.js", "utf8");
    const i = REPO.indexOf("async tabelleSenden(liste)");
    const corps = REPO.slice(i, REPO.indexOf("\n  },", i));
    expect(corps).toMatch(/istVorlaeufig\(error\)/);
    expect(corps).toMatch(/warteschlangeMerken\(/);
    const HOOKS = fs.readFileSync("src/modules/notifications/hooks.js", "utf8");
    expect(HOOKS).toMatch(/glockenNachholen\(/);
    expect(HOOKS).toMatch(/addEventListener\("online"/);
  });
});

describe("A5 · m-A5 (C.aud-notif) : un rejeu ne fait pas renaître ce qui a été retiré ou remplacé", () => {
  it("vergessen(ids) : une cloche retirée sort de la file, ses voisines de lot restent", () => {
    W.merken("u1", [LOT[0], { ...LOT[0], id: "autre" }], 1000);
    W.vergessen([LOT[0].id]);
    expect(W.anzahl()).toBe(1);
    W.vergessen(["autre"]);
    expect(W.anzahl()).toBe(0);
  });
  it("tabelleZurueckziehen et un envoi réussi du même id vident la file de cet id", async () => {
    const fs = await import("node:fs");
    const REPO = fs.readFileSync("src/modules/notifications/repository.js", "utf8");
    const z = REPO.slice(REPO.indexOf("async tabelleZurueckziehen(ids)"), REPO.indexOf("\n  },", REPO.indexOf("async tabelleZurueckziehen(ids)")));
    expect(z).toMatch(/warteschlangeVergessen\(/);
    const t = REPO.slice(REPO.indexOf("async tabelleSenden(liste)"), REPO.indexOf("\n  },", REPO.indexOf("async tabelleSenden(liste)")));
    expect(t).toMatch(/warteschlangeVergessen\(lot\.map/);
  });
});
