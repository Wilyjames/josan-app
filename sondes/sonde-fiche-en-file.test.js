// SONDE C.rel-doktet (relecture DOKUMENTE-TETES T1) — données INVENTÉES.
// Question : en kv, avec une écriture de state:dokumente encore EN FILE sur ce
// poste, `einDokument.lesen(id, { server: true })` (chemin de volleLaden /
// vollesDokument depuis 5af90e8c1) rend-il la fiche locale ou celle du serveur ?
import { describe, it, expect } from "vitest";
import { einDokumentAnbinden } from "../../lib/dokument/einDokument.js";

const lokal = { id: "d1", vorlage: "lnw", zustand: "entwurf", felder: { anr: "1", notiz: "NEU-lokal" }, tabellen: { t: [[1]] } };
const server = { id: "d1", vorlage: "lnw", zustand: "entwurf", felder: { anr: "1", notiz: "ALT-server" }, tabellen: { t: [[1]] } };

describe("sonde : fiche en file, kv, server:true", () => {
  const e = einDokumentAnbinden({
    lesenRpc: async () => ({ da: true, dokument: server, quelle: "kv" }),
    ketteRpc: async () => ({ kette: [server] }),
    katalog: async () => [lokal],   // la liste locale (porte la saisie en file)
    modus: () => "kv",
  });
  it("avant le lot (server:false) : la fiche locale", async () => {
    expect((await e.lesen("d1")).dokument.felder.notiz).toBe("NEU-lokal");
  });
  it("après le lot (server:true) : la fiche du SERVEUR, sans regarder la file", async () => {
    expect((await e.lesen("d1", { server: true })).dokument.felder.notiz).toBe("ALT-server");
  });
  it("fiche née sur ce poste, pas encore montée : da:false, pas de repli catalogue", async () => {
    const f = einDokumentAnbinden({ lesenRpc: async () => ({ da: false, dokument: null }), ketteRpc: async () => ({ kette: [] }),
      katalog: async () => [lokal], modus: () => "kv" });
    expect((await f.lesen("d1", { server: true })).da).toBe(false);
  });
});
