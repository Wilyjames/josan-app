// fzteam — le client du Teamleiter lit par la RPC, jamais le Fuhrpark entier (M2.u-app3-a). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { teamFahrzeugeLesen } from "../../modules/fuhrpark/teamFahrzeugeLesen.js";

const src = (p) => readFileSync(resolve(__dirname, "../..", p), "utf8");

describe("fzteam · teamFahrzeugeLesen", () => {
  it("appelle la RPC team_fahrzeuge_lesen, sans argument, et rend { team, fp } prêt pour TeamFahrzeuge", async () => {
    const appels = [];
    const sb = { rpc: async (n, a) => { appels.push([n, a]); return { data: { woche: "KW46", team: [{ id: "a-1", name: "P-Bank-Ali" }], fahrzeuge: [{ id: "F1", kennzeichen: "B-1", mitarbeiterId: "a-1", tuevBis: "2027-01-01" }], fuehrerscheine: { "a-1": { nummer: "•••", gueltigBis: "2031-01-01" } } }, error: null }; } };
    const r = await teamFahrzeugeLesen(async () => sb);
    expect(appels).toEqual([["team_fahrzeuge_lesen", undefined]]);
    expect(r.team).toEqual([{ id: "a-1", name: "P-Bank-Ali" }]);
    expect(r.fp.fahrzeuge.map((f) => f.id)).toEqual(["F1"]);
    expect(r.fp.protokolle).toEqual([]);
    expect(r.fp.fuehrerscheine["a-1"].nummer).toBe("•••");
  });
  it("AUS (réponse vide) : une équipe vide, rien d'inventé", async () => {
    const r = await teamFahrzeugeLesen(async () => ({ rpc: async () => ({ data: { woche: null, team: [], fahrzeuge: [], fuehrerscheine: {}, grund: "aus" }, error: null }) }));
    expect(r.team).toEqual([]);
    expect(r.fp.fahrzeuge).toEqual([]);
  });
  it("hors serveur : null (l'écran calcule sur place)", async () => {
    expect(await teamFahrzeugeLesen(async () => null)).toBeNull();
  });
  it("un refus du serveur remonte (pas d'écran faussement vide)", async () => {
    await expect(teamFahrzeugeLesen(async () => ({ rpc: async () => ({ data: null, error: { message: "kein Recht" } }) }))).rejects.toThrow(/kein Recht/);
  });
  it("en équipe, l'écran n'appelle useFuhrpark que hors serveur (VorOrt)", () => {
    const a = src("modules/fuhrpark/components/TeamFahrzeugeAnsicht.jsx");
    const server = a.slice(a.indexOf("function AusDemServer"), a.indexOf("function VorOrt"));
    expect(server).toContain("teamFahrzeugeLesen()");
    expect(server).not.toContain("useFuhrpark(");
  });
});
