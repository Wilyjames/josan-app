// ============================================================
//  M3.perf-plan (11.11.2026) — Wochenplan Dispo : verlauf_seite ×2.
//  MESURÉ (boot-bank, Dispo, view:plan) : la marque de rectification lit la
//  fenêtre ENTIÈRE (p_domaene null) et le style du plan lit « plan », au même
//  rendu, `von` à 1 ms d'écart → deux verlauf_seite. La lecture de domaine se
//  sert de la lecture entière en vol, non tronquée (même filtre que le
//  serveur). Tronquée, ou `von` plus ancien que la lecture en vol : la sienne.
//  ROUGE sur la prod (2 appels), VERT avec la FAUTE (src/lib/verlaufTabelle.js, à A).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeAll } from "vitest";

const Z = vi.hoisted(() => ({ rufe: [], warten: null, zeilen: null }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (name, args) => {
    Z.rufe.push([name, args]);
    if (Z.warten) await Z.warten;
    if (name !== "verlauf_seite") return { data: null, error: null };
    const alle = Z.zeilen.filter((z) => (args.p_domaene == null || z.domaene === args.p_domaene) && (!args.p_von || Date.parse(z.ts) >= Date.parse(args.p_von)));
    return { data: alle.slice(0, args.p_limit), error: null };
  } },
}));
const seiten = () => Z.rufe.filter(([n]) => n === "verlauf_seite");
const zeilen = [
  { id: "a", server_id: 3, ts: "2026-11-10T10:00:00.000Z", domaene: "plan", aktion: "kasten_angelegt" },
  { id: "b", server_id: 2, ts: "2026-11-09T10:00:00.000Z", domaene: "lohn", aktion: "x" },
  { id: "c", server_id: 1, ts: "2026-10-28T22:48:09.748Z", domaene: "plan", aktion: "y" },
];

describe("perf-plan 1111 · la lecture « plan » se sert de la lecture entière en vol", () => {
  beforeAll(async () => { await import("../../supabase.js"); });
  it("entière puis « plan » (von +1 ms) au même rendu → un seul verlauf_seite, même résultat", async () => {
    const { tabelleLesen } = await import("../../lib/verlaufTabelle.js");
    Z.zeilen = zeilen; Z.rufe.length = 0;
    const [ganz, plan] = await Promise.all([tabelleLesen({ von: "2026-10-28T22:48:09.748Z" }), tabelleLesen({ domaene: "plan", von: "2026-10-28T22:48:09.749Z" })]);
    expect(ganz.eintraege.map((e) => e.id)).toEqual(["a", "b", "c"]);
    expect(seiten().length, "verlauf_seite à l'ouverture du Wochenplan").toBe(1);
    expect(plan.eintraege.map((e) => e.id), "même filtre que le serveur (domaine, am >= von)").toEqual(["a"]);
    expect(plan.abgeschnitten).toBe(false);
  });
  it("lecture entière TRONQUÉE → la lecture « plan » part seule (rien de perdu)", async () => {
    const { tabelleLesen } = await import("../../lib/verlaufTabelle.js");
    Z.zeilen = zeilen; Z.rufe.length = 0;
    const [, plan] = await Promise.all([tabelleLesen({ von: "2026-10-01T00:00:00.000Z", max: 2 }), tabelleLesen({ domaene: "plan", von: "2026-10-01T00:00:00.000Z", max: 2 })]);
    expect(plan.eintraege.map((e) => e.id)).toEqual(["a", "c"]);
    expect(seiten().some(([, a]) => a.p_domaene === "plan")).toBe(true);
  });
  it("`von` plus ancien que la lecture en vol → sa propre lecture", async () => {
    const { tabelleLesen } = await import("../../lib/verlaufTabelle.js");
    Z.zeilen = zeilen; Z.rufe.length = 0;
    const [, plan] = await Promise.all([tabelleLesen({ von: "2026-11-01T00:00:00.000Z" }), tabelleLesen({ domaene: "plan", von: "2026-10-01T00:00:00.000Z" })]);
    expect(plan.eintraege.map((e) => e.id)).toEqual(["a", "c"]);
    expect(seiten().length).toBe(2);
  });
});


describe("perf-plan 1111 · A.chef-lib : la borne de la lecture de domaine reste la sienne", () => {
  it("lecture entière à max 10, lecture « plan » à max 1 avec 2 lignes « plan » → sa propre lecture (tronquée chez elle)", async () => {
    const { tabelleLesen } = await import("../../lib/verlaufTabelle.js");
    Z.zeilen = zeilen; Z.rufe.length = 0;
    const [, plan] = await Promise.all([tabelleLesen({ von: "2026-10-01T00:00:00.000Z", max: 10 }), tabelleLesen({ domaene: "plan", von: "2026-10-01T00:00:00.000Z", max: 1 })]);
    expect(plan.eintraege.length).toBeLessThanOrEqual(1);
    expect(seiten().some(([, a]) => a.p_domaene === "plan")).toBe(true);
  });
});
