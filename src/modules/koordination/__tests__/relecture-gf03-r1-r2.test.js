// RELECTURE GF-03 (correctif B.kosten a3ea0d8d6, fusionné sur 9af5ce11f) — 2 ROUGES. À copier dans src/modules/koordination/__tests__/.
// r1 : session qm + zugewiesenVon = nom de personne (App.jsx:6102 passe `person` à Entscheidungsfeld) → la garde de todoSpeichern laisse passer.
// r2 : la QM reprend un fait de SA file (besitzerRolle qm), sans nom → refusée à tort.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository } from "../repository.js";
import { uebernahmeAufgabe } from "../../../lib/entscheidungen.js";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });
afterEach(() => setVerlaufAkteur(null));
describe("relecture GF-03", () => {
  it("r1 : session qm, zugewiesenVon = un NOM de personne → refusé ?", async () => {
    setVerlaufAkteur({ drole: "qm", name: "Quentin QM (erfunden)" });
    await expect(koordinationRepository.todoSpeichern({ besitzerRolle: "einsatzleiter", titel: "Ordre (erfunden)", quelle: "zugewiesen", zugewiesenVon: "Quentin QM (erfunden)" })).rejects.toThrow();
  });
  it("r2 : la QM reprend un fait de SA file (besitzer qm), sans nom de personne → accepté ?", async () => {
    setVerlaufAkteur({ drole: "qm", name: "" });
    const entwurf = { titel: "Fait QM (erfunden)", besitzerRolle: "qm", quelle: "zugewiesen", zugewiesenVon: "qm", status: "zugewiesen" };
    await expect(koordinationRepository.todoSpeichern(entwurf)).resolves.toBeTruthy();
  });
});
