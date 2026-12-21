// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°188 e) — DATENCENTER · UN PROTOCOLE DE REMISE RÉVOQUÉ SE LISAIT COMME VALIDE.
//
//  Le Fuhrpark peut révoquer un Übergabe-Protokoll signé (fuhrparkRepository, `widerrufen`) : rien n'est effacé,
//  le PV reste, marqué `widerrufen` avec son motif, et le véhicule revient à la main d'avant. Le Datencenter
//  (sammleDokumente, catégorie « Übergabe-Protokolle ») listait ce PV sous le même nom qu'un PV valide —
//  « Übernahme · <Kennzeichen> · <km> km » : qui cherche la preuve de la remise tombe sur une pièce annulée sans le
//  savoir. Remède : le nom DIT la révocation. Texte seul (rien n'est retiré ni caché) → sans clé. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { sammleDokumente } from "../../modules/datencenter/logic.js";

const FP = (mehr = {}) => ({ fahrzeuge: [{ id: "fz1", kennzeichen: "SP-JO 1", name: "Bus" }], dokumente: [], protokolle: [
  { id: "p1", fahrzeugId: "fz1", art: "uebernahme", kennzeichen: "SP-JO 1", km: 1200, maName: "P-Bank-Fahrer", unterschriftId: "sig-1", ts: "2026-11-20T06:00:00.000Z", wer: "Büro", ...mehr }] });
const pv = (fp) => sammleDokumente({ fuhrpark: fp }).filter((d) => d.kategorie === "protokoll");

describe("NUIT 21.11 · Datencenter — le protocole révoqué dit qu'il l'est", () => {
  it("témoin : un PV valide garde son nom d'hier, mot pour mot", () => {
    const [d] = pv(FP());
    expect(d.name).toBe("Übernahme · SP-JO 1 · 1200 km");
  });
  it("un PV révoqué : le nom porte « widerrufen » ; la pièce reste (rien n'est retiré)", () => {
    const l = pv(FP({ widerrufen: true, widerrufGrund: "falsches Fahrzeug", widerrufTs: "2026-11-20T07:00:00.000Z" }));
    expect(l).toHaveLength(1);
    expect(l[0].name).toBe("Übernahme · SP-JO 1 · 1200 km · widerrufen");
    expect(l[0].dateiId).toBe("sig-1");
  });
  it("une Rückgabe révoquée aussi", () => {
    expect(pv(FP({ art: "rueckgabe", widerrufen: true }))[0].name).toBe("Rückgabe · SP-JO 1 · 1200 km · widerrufen");
  });
});
