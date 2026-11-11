// ============================================================
//  M2.s-edge · 11.11.2026 — konfig, joué en entier (code LIVRÉ).
//   S-EDGE-14 : `rollen_setzen` écrit une fois par rôle cible (avant : une
//               fois par compte).
//   Et ce qui doit rester vrai : sans jeton 401 ; sans sonder.vollzugriff, ou
//   compte désactivé, 403 sur chaque action et zéro écriture ; une erreur de
//   la vérification du droit est un NON ; domaine / valeur inconnus 400 ; une
//   panne de base ne rend pas son texte brut.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { ladeFunktion, anfrage, ENV, zaehle } from "./_welt.js";

const GF = "ffffffff-ffff-4fff-8fff-000000000001", LOHN = "ffffffff-ffff-4fff-8fff-000000000002", AUS = "ffffffff-ffff-4fff-8fff-000000000003";
const k = (n) => "ffffffff-ffff-4fff-8fff-" + String(1000 + n).padStart(12, "0");
function welt() {
  const w = { env: ENV, jwts: { "J-GF": GF, "J-LOHN": LOHN, "J-AUS": AUS }, schreibFehler: null };
  const konten = [
    ...Array.from({ length: 12 }, (_, i) => ({ id: k(i), email: `ma${i}@x.invalid`, role: "mitarbeiter", drole: null, droles: null, rolle: null, aktiv: true })),
    ...Array.from({ length: 5 }, (_, i) => ({ id: k(50 + i), email: `lo${i}@x.invalid`, role: "disposition", drole: "lohn", droles: ["lohn"], rolle: null, aktiv: true })),
    { id: k(90), email: "schon@x.invalid", role: "disposition", drole: "lohn", droles: ["lohn"], rolle: "lohn", aktiv: true },
    { id: k(91), email: "aus@x.invalid", role: "mitarbeiter", rolle: null, aktiv: false },
  ];
  w.konten = konten;
  w.tabellen = {
    profiles: async (a) => {
      if (a.einzel) return { data: [{ role: "disposition", drole: "chefin", droles: ["chefin"], aktiv: !a.filter.includes("eq id " + AUS) }] };
      if (a.op === "update") {
        if (w.schreibFehler) return { error: { message: w.schreibFehler } };
        const f = a.filter.find((x) => x.startsWith("in id ")) || a.filter.find((x) => x.startsWith("eq id "));
        const ids = f.startsWith("in id ") ? JSON.parse(f.slice(6)) : [f.slice(6)];
        konten.filter((p) => ids.includes(p.id)).forEach((p) => Object.assign(p, a.daten));
        return { data: null };
      }
      return { data: konten.map((p) => ({ ...p })) };
    },
    app_config: async (a) => (a.op === "select" ? { data: [{ value: { planung: "tables", chat: "kv" } }] } : { data: null }),
    role_permissions: async () => ({ data: [] }),
  };
  w.rpc = { hat_recht_fuer: async (a) => ({ data: a.p_uid === GF || a.p_uid === AUS }) };
  return w;
}
const ruf = async (w, body, jwt = "J-GF") => (await ladeFunktion("konfig"))(w)(anfrage(body, { jwt }));
const schreibt = (w) => zaehle(w, (l) => l.art === "from" && l.op !== "select");

describe("S-EDGE-14 · rollen_setzen écrit par rôle, pas par compte", () => {
  it("17 comptes à poser (12 Mitarbeiter, 5 Lohn) : 2 écritures (avant : 17), même résultat", async () => {
    const w = welt();
    const r = await ruf(w, { action: "rollen_setzen" });
    const j = await r.json();
    expect(r.status).toBe(200);
    expect(j.geaendert).toBe(17);
    expect(schreibt(w)).toBe(2);
    expect(w.konten.filter((p) => p.role === "mitarbeiter" && p.aktiv).every((p) => p.rolle === "mitarbeiter")).toBe(true);
    expect(w.konten.filter((p) => p.drole === "lohn").every((p) => p.rolle === "lohn")).toBe(true);
    expect(w.konten.find((p) => p.id === k(91)).rolle).toBeNull();          // compte désactivé : pas touché
  });
  it("trocken : le plan, zéro écriture ; rejoué après la pose : plus rien à faire", async () => {
    const w = welt();
    expect((await (await ruf(w, { action: "rollen_setzen", trocken: true })).json()).geaendert).toBe(17);
    expect(schreibt(w)).toBe(0);
    await ruf(w, { action: "rollen_setzen" });
    const vor = schreibt(w);
    expect((await (await ruf(w, { action: "rollen_setzen" })).json()).geaendert).toBe(0);
    expect(schreibt(w)).toBe(vor);
  });
  it("la base refuse : 500 neutre, le texte brut reste au journal", async () => {
    const w = welt(); w.schreibFehler = "violates check geheim_constraint";
    const r = await ruf(w, { action: "rollen_setzen" });
    expect(r.status).toBe(500);
    expect((await r.text()).replace(/"plan":.*/, "")).not.toMatch(/geheim_constraint/);
    expect(w.journal.map((x) => x[1]).join("\n")).toMatch(/geheim_constraint/);
  });
});

describe("S-EDGE-16 (PR-gf-c-04) · setzen passe par la RPC atomique, repli si elle manque", () => {
  it("RPC présente : un seul appel, aucune réécriture de la carte par la fonction, la carte RELUE est rendue", async () => {
    const w = welt();
    w.rpc.konfig_read_from_setzen = async (a) => ({ data: { planung: "tables", chat: "kv", verlauf: "dual", [a.p_domain]: a.p_wert } });
    const r = await ruf(w, { action: "setzen", domain: "chat", wert: "tables" });
    expect(r.status).toBe(200);
    expect((await r.json()).read_from).toEqual({ planung: "tables", chat: "tables", verlauf: "dual" });
    expect(w.log.filter((l) => l.art === "rpc" && l.name === "konfig_read_from_setzen")[0].args).toEqual({ p_domain: "chat", p_wert: "tables", p_uid: GF });
    expect(schreibt(w)).toBe(0);
  });
  it("la porte de s-realtime (426100) posée : elle seule est appelée, avec la seule clé changée", async () => {
    const w = welt();
    w.rpc.read_from_schalter_setzen = async (a) => ({ data: { planung: "tables", ...a.p_aenderungen } });
    w.rpc.konfig_read_from_setzen = async () => { throw new Error("ne doit pas être appelée"); };
    const r = await ruf(w, { action: "setzen", domain: "chat", wert: "tables" });
    expect((await r.json()).read_from).toEqual({ planung: "tables", chat: "tables" });
    expect(w.log.filter((l) => l.art === "rpc" && l.name === "read_from_schalter_setzen")[0].args).toEqual({ p_aenderungen: { chat: "tables" } });
    expect(schreibt(w)).toBe(0);
  });
  it("RPC absente (migration pas posée) : l'ancien chemin, comme hier", async () => {
    const w = welt();
    const r = await ruf(w, { action: "setzen", domain: "chat", wert: "tables" });
    expect(r.status).toBe(200);
    expect(w.log.filter((l) => l.art === "from" && l.op === "upsert")).toHaveLength(1);
  });
  it("RPC en panne (autre erreur) : 500 neutre, pas de repli qui écraserait la carte", async () => {
    const w = welt();
    w.rpc.konfig_read_from_setzen = async () => ({ error: { message: "deadlock detected geheim" } });
    const r = await ruf(w, { action: "setzen", domain: "chat", wert: "tables" });
    expect(r.status).toBe(500);
    expect(await r.text()).not.toMatch(/geheim/);
    expect(schreibt(w)).toBe(0);
  });
});

describe("ce qui reste vrai · la porte de konfig", () => {
  it("sans jeton 401 ; sans vollzugriff ou désactivé 403 — sur chaque action, zéro écriture", async () => {
    for (const body of [{}, { action: "pruefen" }, { action: "rollen_setzen" }, { action: "setzen", domain: "chat", wert: "tables" }]) {
      const w = welt();
      expect((await ruf(w, body, null)).status).toBe(401);
      expect((await ruf(w, body, "J-LOHN")).status).toBe(403);
      expect((await ruf(w, body, "J-AUS")).status).toBe(403);
      expect(schreibt(w)).toBe(0);
    }
  });
  it("la vérification du droit échoue : c'est un NON", async () => {
    const w = welt(); w.rpc.hat_recht_fuer = async () => ({ error: { message: "timeout" } });
    expect((await ruf(w, { action: "setzen", domain: "chat", wert: "tables" })).status).toBe(403);
    expect(schreibt(w)).toBe(0);
  });
  it("setzen : domaine ou valeur inconnus 400 ; connu : la carte entière est gardée, l'auteur est écrit", async () => {
    const w = welt();
    expect((await ruf(w, { action: "setzen", domain: "geheim", wert: "tables" })).status).toBe(400);
    expect((await ruf(w, { action: "setzen", domain: "chat", wert: "dual" })).status).toBe(400);
    expect(schreibt(w)).toBe(0);
    const r = await ruf(w, { action: "setzen", domain: "chat", wert: "tables" });
    expect((await r.json()).read_from).toEqual({ planung: "tables", chat: "tables" });
    const s = w.log.find((l) => l.art === "from" && l.op === "upsert");
    expect(s.daten.geaendert_von).toBe(GF);
  });
});
