// ============================================================
//  Audit 11.11.2026 (mod-lib, L5) — LE PAS D'UN NACHTRAG SE JUGE SUR LE
//  MAGASIN, PAS SUR L'ÉCRAN.
//
//  La commande `nachtragEinreichen` jugeait le pas (`pruefen`) sur le statut
//  que l'ÉCRAN tenait. Un écran resté ouvert (« erfasst ») pendant qu'un
//  collègue a déjà fait avancer le dossier (« eingereicht ») refusait à la
//  Geschäftsführung un pas que le magasin autorise — et inversement laissait
//  passer vers l'écriture un pas déjà joué. Le magasin est la vérité : c'est
//  lui que l'écriture jugera.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import "../../lib/befehle.metier.js";
import { befehlDefinition } from "../../lib/befehle.js";
import { projekteRepository } from "../../modules/projekte/repository.js";
import { sSet } from "../../lib/storage.js";

const pruefe = (args) => befehlDefinition("nachtragEinreichen").pruefen(args, {});
const lager = (zeilen) => sSet("state:nachtraege", zeilen);

describe("L5 · le pas d'un Nachtrag se juge sur le statut du magasin", () => {
  beforeEach(async () => { await lager([]); });

  it("écran resté à « erfasst », magasin déjà « eingereicht » : la GF peut accorder", async () => {
    await lager([{ id: "n1", nr: "N-001", status: "eingereicht", betrag: 200 }]);
    expect((await projekteRepository.nachtraege())[0].status).toBe("eingereicht");
    const f = await pruefe({ nachtrag: { id: "n1", nr: "N-001", status: "erfasst", betrag: 200 }, status: "genehmigt", drole: "master" });
    expect(f).toBe(null);
  });

  it("écran resté à « eingereicht », magasin déjà « genehmigt » : accorder une 2e fois est refusé dès la vérification", async () => {
    await lager([{ id: "n1", nr: "N-001", status: "genehmigt", betrag: 200 }]);
    const mitLager = await pruefe({ nachtrag: { id: "n1", status: "eingereicht", betrag: 200 }, status: "abgelehnt", drole: "master", notiz: "Kunde lehnt ab" });
    expect(typeof mitLager).toBe("string");
    expect(mitLager.length).toBeGreaterThan(0);
  });

  it("le montant jugé est celui du magasin (0 € ne s'accorde pas sans motif), pas celui de l'écran", async () => {
    await lager([{ id: "n1", nr: "N-001", status: "eingereicht", betrag: 0 }]);
    const f = await pruefe({ nachtrag: { id: "n1", status: "eingereicht", betrag: 200 }, status: "genehmigt", drole: "master" });
    expect(typeof f).toBe("string");
  });

  it("Nachtrag absent du magasin : l'écran sert de repli, comme avant", async () => {
    expect(await pruefe({ nachtrag: { id: "n9", status: "eingereicht", betrag: 200 }, status: "genehmigt", drole: "master" })).toBe(null);
    expect(await pruefe({ nachtrag: null, status: "genehmigt", drole: "master" })).toBe("Nachtrag fehlt");
  });
});
