// ============================================================
//  26.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « le circuit carburant … doit être
//  optimisé ». LU DANS LE CODE : accepter une Anfrage posait QUATRE avis
//  (le Mitarbeiter, puis chefin / teamleiter / statistiker) par QUATRE
//  `sende` en série — quatre lectures-écritures de toute la liste
//  state:notifv2, dans la file série du magasin, avant que le Leitstand
//  ne rende la main. Ils partent maintenant en UN lot (`sendeAlle`).
//  Le contenu ne change pas : n109 (les trois surveillants) et le reste du
//  module restent les juges du texte et du routage.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";

const einzeln = []; const lots = [];
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { sende: async (n) => { einzeln.push(n); return n; },
    sendeAlle: async (l) => { lots.push(l); return l; } },
}));
const { kraftstoffRepository } = await import("../repository.js");

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM["state:fuelreq"] = {
    anfragen: [{ id: "a1", status: "eingereicht", maId: "ma-05", name: "P-K-MA", betragVorschlag: 100 }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  };
  einzeln.length = 0; lots.length = 0;
});

describe("Freigabe : les quatre avis en un lot", () => {
  it("un seul sendeAlle porte l'avis au Mitarbeiter et les trois surveillants", async () => {
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 100, notiz: "ok", bearbeiter: "Kraftstoff" });
    const lot = lots.find((l) => l.some((n) => n.typ === "kraftstoff_freigabe"));
    expect(lot, "le lot de la Freigabe").toBeTruthy();
    expect(lot.map((n) => n.an)).toEqual(["ma:ma-05", "dispo:chefin", "dispo:teamleiter", "dispo:statistiker"]);
    expect(einzeln.filter((n) => n.typ === "kraftstoff_freigabe" || n.typ === "kraftstoff_anfrage_angenommen")).toHaveLength(0);
  });
});
