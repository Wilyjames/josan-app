// Tests du repository kraftstoff (backend kv sur la mémoire — même code que
// la démo/recette) : cycle einreichen → uebersicht, idempotence, upload du
// Tankbelegs avec différence portée au saldo (miroir de la RPC), seed démo
// (3 statuts + Beleg manquant + saldo −12,40 €) et garantie state:fuelwk
// jamais touché.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository, kraftstoffBackend, seedeDemoKraftstoff, FUELREQ_KEY } from "../repository.js";
import { belegFehlt } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
});

describe("sélection de backend", () => {
  it("DEMO → kv (aucune requête réseau)", () => {
    expect(kraftstoffBackend()).toBe("kv");
  });
});

describe("einreichen → uebersicht", () => {
  it("l'Anfrage soumise arrive en 'eingereicht', montants = Vorschlag arrondi", async () => {
    await kraftstoffRepository.einreichen({
      maId: "teddy-noumsi", name: "Teddy Noumsi",
      schichtId: "w_0_0_0", besonderheit: false,
      startAdresse: "Langgasse 27, Messel", zielAdresse: "Bf Speyer",
      hinRueck: true, umwege: [{ adresse: "Lager", grund: "Material", km: 4.2 }],
      kmEinfach: 40, kmBerechnet: 84.2, betragVorschlag: 12.63333,
    });
    const u = await kraftstoffRepository.uebersicht("teddy-noumsi");
    expect(u.anfragen).toHaveLength(1);
    expect(u.anfragen[0].status).toBe("eingereicht");
    expect(u.anfragen[0].betragVorschlag).toBe(12.63);   // arrondi au centime
    expect(u.anfragen[0].betragFreigegeben).toBe(null);  // le gestionnaire décide
    expect(u.saldo).toBe(0);
  });

  it("idempotence par clientRequestId (rejeu outbox → rien de doublé)", async () => {
    const a = { maId: "m1", name: "M", besonderheit: true, besonderheitGrund: "x",
      clientRequestId: "req-1", startAdresse: "A", zielAdresse: "B", hinRueck: true, umwege: [] };
    await kraftstoffRepository.einreichen(a);
    await kraftstoffRepository.einreichen(a);
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(u.anfragen).toHaveLength(1);
  });

  it("le MA ne voit que SES anfragen", async () => {
    await kraftstoffRepository.einreichen({ maId: "m1", name: "A", besonderheit: true, besonderheitGrund: "x", umwege: [] });
    await kraftstoffRepository.einreichen({ maId: "m2", name: "B", besonderheit: true, besonderheitGrund: "y", umwege: [] });
    expect((await kraftstoffRepository.uebersicht("m1")).anfragen).toHaveLength(1);
    expect((await kraftstoffRepository.uebersicht("m2")).anfragen).toHaveLength(1);
  });
});

describe("Tankbeleg (cahier §15) — miroir de la RPC tankbeleg_einreichen", () => {
  const seedAngenommen = () => {
    MEM[FUELREQ_KEY] = {
      anfragen: [{ id: "a1", maId: "m1", status: "angenommen", betragVorschlag: 25, betragFreigegeben: 24, createdAt: "2026-07-16T10:00:00Z" }],
      transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 24, gesendetAm: "2026-07-16T11:00:00Z" }],
      belege: [{ id: "b1", transaktionId: "t1", status: "fehlt", betragGesendet: 24 }],
      bewegungen: [],
    };
  };

  it("Beleg < gesendet → différence NÉGATIVE portée au saldo + statut beleg_erhalten", async () => {
    seedAngenommen();
    const r = await kraftstoffRepository.belegEinreichen({
      maId: "m1", transaktionId: "t1", belegBetrag: 18.6, ocrBetrag: 18.6,
    });
    expect(r.differenz).toBe(-5.4);
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(u.saldo).toBe(-5.4);
    expect(u.bewegungen[0].grund).toBe("tankbeleg_differenz");
    expect(u.anfragen[0].status).toBe("beleg_erhalten");
    expect(u.anfragen[0].beleg.status).toBe("eingereicht");
    expect(u.anfragen[0].beleg.ocrBetrag).toBe(18.6);
    expect(u.anfragen[0].beleg.ocrStatus).toBe("vorschlag"); // jamais appliqué seul
    expect(belegFehlt(u.anfragen[0])).toBe(false);
  });

  it("Beleg ≥ gesendet → AUCUNE bewegung (rien à réclamer)", async () => {
    seedAngenommen();
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: "t1", belegBetrag: 26 });
    const u = await kraftstoffRepository.uebersicht("m1");
    expect(u.saldo).toBe(0);
    expect(u.bewegungen).toHaveLength(0);
  });

  it("double envoi refusé (statut ≠ fehlt) — comme la RPC", async () => {
    seedAngenommen();
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: "t1", belegBetrag: 24 });
    await expect(kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: "t1", belegBetrag: 24 }))
      .rejects.toThrow(/bereits eingereicht/);
  });
});

describe("seed démo — le banc de recette (Daniel Hebinger)", () => {
  it("3 anfragen (eingereicht/angenommen/abgelehnt) + Beleg manquant + saldo −12,40 €", async () => {
    seedeDemoKraftstoff([]);
    const u = await kraftstoffRepository.uebersicht("daniel-hebinger");
    expect(u.anfragen.map((a) => a.status).sort())
      .toEqual(["abgelehnt", "angenommen", "eingereicht"]);
    const angenommen = u.anfragen.find((a) => a.status === "angenommen");
    expect(angenommen.betragVorschlag).toBe(24.8);       // les DEUX montants visibles
    expect(angenommen.betragFreigegeben).toBe(24);
    expect(angenommen.transaktion.betrag).toBe(24);
    expect(belegFehlt(angenommen)).toBe(true);           // badge « Tankbeleg fehlt »
    const abgelehnt = u.anfragen.find((a) => a.status === "abgelehnt");
    expect(abgelehnt.ablehnungsgrund).toMatch(/nicht erstattet/);
    expect(u.saldo).toBe(-12.4);
  });

  it("le cycle Beleg de la démo solde le badge et charge le konto", async () => {
    seedeDemoKraftstoff([]);
    const vor = await kraftstoffRepository.uebersicht("daniel-hebinger");
    const tx = vor.anfragen.find((a) => a.status === "angenommen").transaktion;
    await kraftstoffRepository.belegEinreichen({
      maId: "daniel-hebinger", transaktionId: tx.id, belegBetrag: 20.5, ocrBetrag: 20.5,
    });
    const nach = await kraftstoffRepository.uebersicht("daniel-hebinger");
    expect(nach.saldo).toBe(-15.9); // −12,40 − 3,50
    expect(nach.anfragen.find((a) => a.id === tx.anfrageId).status).toBe("beleg_erhalten");
  });

  it("state:fuelwk (tableau v1) n'est JAMAIS touché par le module", async () => {
    MEM["state:fuelwk"] = { "13.07-19.07.26": { l: 31.2, eur: 62.4, km: 390 } };
    seedeDemoKraftstoff([]);
    await kraftstoffRepository.einreichen({ maId: "m1", name: "M", besonderheit: true, besonderheitGrund: "x", umwege: [] });
    const u = await kraftstoffRepository.uebersicht("daniel-hebinger");
    const tx = u.anfragen.find((a) => a.status === "angenommen").transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: "daniel-hebinger", transaktionId: tx.id, belegBetrag: 24 });
    expect(MEM["state:fuelwk"]).toEqual({ "13.07-19.07.26": { l: 31.2, eur: 62.4, km: 390 } });
  });
});
