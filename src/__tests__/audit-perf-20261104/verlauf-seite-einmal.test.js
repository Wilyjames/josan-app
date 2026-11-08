// ============================================================
//  04.11.2026 · AUD-D04-G2-004 — `verlauf_seite` partait 3× avec les mêmes
//  paramètres au chargement du Wochenplan. Une lecture en vol est partagée,
//  chaque appelant a sa copie, une écriture locale l'oublie. Rouge sur la base.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeAll } from "vitest";

const Z = vi.hoisted(() => ({ rufe: [], warten: null }));
const rufe = Z.rufe;
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (name, args) => {
    Z.rufe.push([name, args]);
    if (Z.warten) await Z.warten;
    if (name === "verlauf_seite") return { data: [{ id: "e1", server_id: 1, ts: "2026-11-04T05:00:00Z", domaene: "plan", aktion: "kasten_angelegt" }], error: null };
    return { data: { neu: 1, bereits: 0 }, error: null };
  } },
}));

describe("AUD-D04-G2-004 · une lecture du Verlauf par ouverture", () => {
  // le client doublé est chargé d'abord : deux `import()` simultanés d'un module doublé chargeaient le vrai (vitest)
  beforeAll(async () => { await import("../../supabase.js"); });
  it("trois lecteurs simultanés → un seul verlauf_seite ; copies séparées", async () => {
    const { tabelleLesen } = await import("../../lib/verlaufTabelle.js");
    rufe.length = 0;
    const [a, b, c] = await Promise.all([tabelleLesen({ von: "2026-10-21" }), tabelleLesen({ von: "2026-10-21" }), tabelleLesen({ von: "2026-10-21" })]);
    expect(rufe.filter(([n]) => n === "verlauf_seite").length).toBe(1);
    expect(a.eintraege.length).toBe(1);
    a.eintraege[0].aktion = "x"; a.eintraege.push({});
    expect(b.eintraege[0].aktion).not.toBe("x");
    expect(c.eintraege.length).toBe(1);
  });
  it("d'autres paramètres, ou une écriture pendant le vol : une lecture neuve", async () => {
    const { tabelleLesen, tabelleAnhaengen } = await import("../../lib/verlaufTabelle.js");
    rufe.length = 0;
    let los; Z.warten = new Promise((r) => { los = r; });
    const a = tabelleLesen({ von: "2026-10-21" });
    const b = Promise.resolve();
    await new Promise((r) => setTimeout(r, 30));
    const schreiben = tabelleAnhaengen([{ id: "n1", ts: "2026-11-04T05:01:00Z", domaene: "plan", aktion: "x" }]);
    const c = tabelleLesen({ von: "2026-10-21" });
    await new Promise((r) => setTimeout(r, 30));
    Z.warten = null; los();
    await Promise.all([a, b, c, schreiben]);
    expect(rufe.filter(([n]) => n === "verlauf_seite").length, "l'écriture a fait repartir la lecture").toBe(2);
    await tabelleLesen({ von: "2026-10-21" });
    expect(rufe.filter(([n]) => n === "verlauf_seite").length, "pas un cache").toBe(3);
    await tabelleLesen({ von: "2026-10-22" }); await tabelleLesen({ von: "2026-10-23" });   // (séquentiel : deux import() simultanés du client doublé chargent le vrai, sous vitest)
    expect(rufe.filter(([n]) => n === "verlauf_seite").length, "autre période : sa propre lecture").toBe(5);
  });
});
