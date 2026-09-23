// Tests du repository statistik (backend kv sur la mémoire — même code que la
// démo/recette) : décisions de Zuordnung (bestätigen/manuell/ablehnen/reset),
// Kosten propres du Statistiker (CRUD + validation), et le seed démo (1
// Vorschlag ouvert, 1 bestätigt, 1 manuell, 1 Kosten propre).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { statistikRepository, statistikBackend, seedeDemoStatistik, STATISTIK_KEY } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
});

describe("sélection de backend", () => {
  it("DEMO → kv (aucune requête réseau)", () => {
    expect(statistikBackend()).toBe("kv");
  });
});

describe("Zuordnung — décisions du Statistiker (Wortlaut §20)", () => {
  it("bestätigen enregistre le statut", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "bestaetigt" });
    const u = await statistikRepository.uebersicht();
    expect(u.zuordnungen["kp-1"].status).toBe("bestaetigt");
  });
  it("manuell exige une Baustelle", async () => {
    await expect(statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell" }))
      .rejects.toThrow(/Baustelle/);
    const r = await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "manuell", baustelle: "BS Nord" });
    expect(r.status).toBe("manuell");
    expect(r.baustelle).toBe("BS Nord");
  });
  it("ablehnen → pauschal (sans Baustelle)", async () => {
    const r = await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "abgelehnt" });
    expect(r.status).toBe("abgelehnt");
    expect(r.baustelle).toBe(null);
  });
  it("reset (vorschlag) supprime la décision", async () => {
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "bestaetigt" });
    await statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "vorschlag" });
    const u = await statistikRepository.uebersicht();
    expect(u.zuordnungen["kp-1"]).toBeUndefined();
  });
  it("statut inconnu refusé", async () => {
    await expect(statistikRepository.zuordnungSetzen({ kostenId: "kp-1", status: "xxx" }))
      .rejects.toThrow(/Status/);
  });
});

describe("Kosten propres — flexible (Wortlaut §20)", () => {
  it("ajoute, valide, édite et supprime", async () => {
    const k = await statistikRepository.eigeneKostenSpeichern({
      kategorie: "frei", kategorieFrei: "Nachunternehmer", bezeichnung: "Fremdleistung",
      betrag: 480, baustelle: "BS Nord", verteilungsregel: "direkt",
    });
    expect(k.id).toBeTruthy();
    expect(k.erstelltRolle).toBe("statistiker");
    expect(k.eigen).toBe(true);
    // Validation : frei sans libellé refusé.
    await expect(statistikRepository.eigeneKostenSpeichern({ kategorie: "frei", betrag: 10 }))
      .rejects.toThrow(/Freie/);
    // Édition.
    const k2 = await statistikRepository.eigeneKostenSpeichern({ id: k.id, kategorie: "verpflegung", betrag: 90 });
    expect(k2.betrag).toBe(90);
    let u = await statistikRepository.uebersicht();
    expect(u.eigeneKosten).toHaveLength(1);
    // Suppression (nettoie aussi une éventuelle décision liée).
    await statistikRepository.zuordnungSetzen({ kostenId: k.id, status: "bestaetigt" });
    await statistikRepository.eigeneKostenLoeschen(k.id, undefined, { grund: "Rechnung storniert" });
    u = await statistikRepository.uebersicht();
    expect(u.eigeneKosten).toHaveLength(0);
    expect(u.zuordnungen[k.id]).toBeUndefined();
  });
});

describe("seed démo — banc de recette", () => {
  it("pose des Vorschläge (1 ouvert, 1 bestätigt, 1 manuell) + 1 Kosten propre", () => {
    seedeDemoStatistik();
    const S = MEM[STATISTIK_KEY];
    expect(S).toBeTruthy();
    expect(S.zuordnungen["kp-6"].status).toBe("bestaetigt");
    expect(S.zuordnungen["kp-1"].status).toBe("manuell");
    expect(S.zuordnungen["kp-1"].baustelle).toBe("Karlsruhe Gbf");
    // kp-5 laissé sans décision → Vorschlag ouvert à traiter.
    expect(S.zuordnungen["kp-5"]).toBeUndefined();
    expect(S.eigeneKosten).toHaveLength(1);
    expect(S.eigeneKosten[0].erstelltRolle).toBe("statistiker");
  });
});
