// ============================================================
//  12.08 · DÉFAUT n°108 — LE REFUS TOTAL S'EXPLIQUE, LE REFUS PARTIEL NON.
//
//  S-053, joué à l'écran : Vorschlag 11,23 € · freigegeben 8,00 €. Le
//  formulaire EXIGE le motif — il refuse d'envoyer sans lui, mesuré :
//  `status` reste `eingereicht`, `betragFreigegeben` reste `null`. L'écran
//  affiche même « ⚠ Abweichung zum Vorschlag: -3,23 € — bitte unten
//  begründen (für Teamleitung/GF/Administrator sichtbar) ».
//
//  Puis l'avis parti au Mitarbeiter disait, en entier :
//      « Gesendet: 8,00 €. Bitte Tankbeleg einreichen. »
//
//  Le montant, oui. L'écart, non. Le motif, non.
//
//  Ce que le contraste rend indiscutable : `ablehnen` — le refus TOTAL —
//  envoie `Grund: …` depuis toujours. Rogner un montant est un refus
//  PARTIEL. Il partait muet, et la liste des gens à qui l'on montrait le
//  motif — Teamleitung, GF, Administrator — omettait précisément celui dont
//  c'était l'argent.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";

const gesendet = [];
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { sende: async (n) => { gesendet.push(n); return n; },
    sendeAlle: async (l) => { gesendet.push(...l); return l; } },
}));

const { kraftstoffRepository } = await import("../repository.js");

const anfrage = (betragVorschlag) => ({
  id: "a1", status: "eingereicht", maId: "ma-04", name: "FINALTEST-MA-04",
  betragVorschlag, createdAt: "2026-08-10T01:12:00.000Z",
});

const basis = (betragVorschlag = 11.23) => ({
  anfragen: [anfrage(betragVorschlag)], transaktionen: [], belege: [],
  bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
});

const avisAnMa = () => gesendet.find((n) => n.an === "ma:ma-04"
  && n.typ === "kraftstoff_anfrage_angenommen");

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM["state:fuelreq"] = basis();
  gesendet.length = 0;
});

describe("n°108 · un montant rogné se dit, et se justifie", () => {
  it("① le cas du défaut : l'écart ET le motif atteignent le Mitarbeiter", async () => {
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 8,
      notiz: "Standardroute statt Umweg", bearbeiter: "Kraftstoff" });
    const n = avisAnMa();
    expect(n.text).toContain("11,23");           // ce qu'il avait demandé
    expect(n.text).toContain("-3,23");           // ce qu'on lui retire
    expect(n.text).toContain("Standardroute statt Umweg"); // pourquoi
  });

  it("② le montant reçu reste en tête — il ne se noie pas dans l'explication", async () => {
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 8,
      notiz: "Standardroute statt Umweg", bearbeiter: "Kraftstoff" });
    expect(avisAnMa().titel).toBe("Kraftstoff freigegeben: 8,00 €");
    expect(avisAnMa().text).toMatch(/^Gesendet: 8,00 €\./);
  });

  it("③ un montant ACCORDÉ EN PLUS s'annonce aussi, avec son signe", async () => {
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 15,
      notiz: "Umleitung wegen Baustelle bestätigt", bearbeiter: "Kraftstoff" });
    expect(avisAnMa().text).toContain("+3,77");
    expect(avisAnMa().text).toContain("Umleitung wegen Baustelle bestätigt");
  });

  it("④ sans écart, pas de bruit : la note reste interne", async () => {
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 11.23,
      notiz: "Route bestätigt, nichts zu beanstanden", bearbeiter: "Kraftstoff" });
    const n = avisAnMa();
    expect(n.text).not.toContain("Abweichung");
    expect(n.text, "le champ dit lui-même « dokumentiert die Annahme »")
      .not.toContain("Route bestätigt");
  });

  it("⑤ un centime d'écart n'est pas un écart — même seuil que l'écran (0,005)", async () => {
    MEM["state:fuelreq"] = basis(8.002);
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 8,
      notiz: "Rundung", bearbeiter: "Kraftstoff" });
    expect(avisAnMa().text).not.toContain("Abweichung");
  });

  it("⑥ sans Vorschlag du tout, on n'invente pas un écart", async () => {
    MEM["state:fuelreq"] = basis(null);
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 8,
      notiz: "Manuell festgelegt", bearbeiter: "Kraftstoff" });
    expect(avisAnMa().text).not.toContain("Abweichung");
  });

  it("⑦ le motif reste obligatoire — rien ne s'écrit sans lui", async () => {
    await expect(kraftstoffRepository.annehmen({ anfrageId: "a1",
      betragFreigegeben: 8, notiz: "  ", bearbeiter: "Kraftstoff" })).rejects.toThrow(/Notiz/);
    expect(MEM["state:fuelreq"].anfragen[0].status,
      "mesuré à l'écran : le formulaire ne se ferme pas").toBe("eingereicht");
    expect(gesendet, "et personne n'est prévenu de rien").toHaveLength(0);
  });

  it("⑧ l'Aufrechnung continue de se dire, en plus de l'écart", async () => {
    MEM["state:fuelreq"] = { ...basis(),
      konten: { "ma-04": { aufrechnungFreigeschaltet: true } },
      bewegungen: [{ id: "b1", maId: "ma-04", betrag: -2, grund: "differenz",
        createdAt: "2026-08-01T00:00:00.000Z" }] };
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 8,
      notiz: "Standardroute statt Umweg", bearbeiter: "Kraftstoff" });
    const n = avisAnMa();
    expect(n.text).toContain("Abweichung");
    expect(n.text).toContain("Aufrechnung");
    expect(n.text, "il reçoit 6 €, pas 8 — et les deux nombres sont là").toContain("6,00");
  });
});
