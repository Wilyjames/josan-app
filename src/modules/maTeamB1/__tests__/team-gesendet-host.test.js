// 09.11.2026 · FIX-TEAM n°6 (A 00:11Z) — « Gesendet » lit la MÊME source que la bande Josan (« Ein Antrag von dir wartet… ») :
//  les antraege de l'HÔTE (App.jsx MA → TeamMaB1), attribués comme la bande (mitarbeiterId, sinon le nom).
//  ① l'Antrag du MA (Urlaub, Eingereicht) est dans Gesendet ; celui d'un autre, non ; ② par mitarbeiterId même si le nom diffère ;
//  ③ App.jsx passe antraege à TeamMaB1, qui le donne à useTeamMaGesendet ; ④ sans hôte (palette, banc) : null → lecture d'avant.
//  Navigateur (enno-sandmark / sverre-morgental) : « Gesendet · 1 » = l'Urlaub / la Krankmeldung de la bande.
//  MUTANT : App.jsx sans antraege={antraege} → ③ ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { teamMaGesendetAusHost } from "../useTeamMaGesendet.js";

const A = [
  { id: "a1", typ: "urlaub", name: "Enno Sandmark", mitarbeiterId: "enno-sandmark", status: "eingereicht", von: "2026-11-19", bis: "2026-11-20", erstellt: "2026-11-02T09:00:00Z" },
  { id: "a2", typ: "krank", name: "Sverre Morgental", mitarbeiterId: "sverre-morgental", status: "eingereicht", erstellt: "2026-11-03T09:00:00Z" },
  { id: "a3", typ: "vorschuss", name: "D. Hellmann", mitarbeiterId: "enno-sandmark", status: "eingereicht", erstellt: "2026-11-04T09:00:00Z" },
];
const ids = (g) => g.flatMap((x) => x.eintraege.map((e) => e.id)).sort();

describe("Team MA · Gesendet = la source de la bande", () => {
  it("① les siens, pas ceux d'un autre", () => { expect(ids(teamMaGesendetAusHost(A, "Enno Sandmark", "enno-sandmark"))).toEqual(["a1", "a3"]); });
  it("② par mitarbeiterId même si le nom diffère ; sans id, par le nom", () => {
    expect(ids(teamMaGesendetAusHost(A, "Enno Sandmark", "enno-sandmark"))).toContain("a3");
    expect(ids(teamMaGesendetAusHost(A, "Sverre Morgental", null))).toEqual(["a2"]);
  });
  it("③ App.jsx → TeamMaB1 → useTeamMaGesendet", () => {
    const app = fs.readFileSync(path.resolve(import.meta.dirname, "../../../legacy/App.jsx"), "utf8");
    expect(app).toMatch(/<TeamMaB1 data=\{data\} name=\{name\} me=\{me\} antraege=\{antraege\}/);
    const t = fs.readFileSync(path.resolve(import.meta.dirname, "../TeamMaB1.jsx"), "utf8");
    expect(t).toMatch(/useTeamMaGesendet\(name, \{ antraege: hostAntraege, meId: me && me\.id \}, fd\.sonstige\)/);   // rev-mateam P005-03 : + la lecture sonstige de Für dich
  });
  it("④ sans hôte : null (lecture d'avant)", () => { expect(teamMaGesendetAusHost(null, "x")).toBeNull(); });
});
