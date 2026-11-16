// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°2 — LA REMISE « EN ROUTE » SE PAYAIT AVEC
//  LES PIÈCES D'UN AUTRE.
//
//  LE SCÉNARIO : Chris reçoit une remise `depot` de 3 Leitbaken sur « Süd »
//  (sans jamais répondre à l'écran) ; Bertil en reçoit 2 en main propre sur
//  le même chantier ; Chris rapporte ses 3 au comptoir. Le chantier a donc 2
//  pièces dehors — celles de Bertil — et la remise de Chris n'a PLUS rien en
//  route.
//
//  `unterwegsAnteile` ne plafonnait la remise que par le total dehors du
//  chantier (2) et lui en attribuait 2. Conséquence, sur les deux portes qui
//  remboursent : la veille automatique des 14 jours (`fehlschlagVerbuchen`,
//  signée « System ») et la réponse « abgelehnt » (`uebergabeBestaetigen`)
//  rendaient 2 pièces au Lager — les 2 de Bertil. Du stock créé de rien,
//  et Bertil effacé de la liste des porteurs.
//
//  LA RÈGLE : la part en route d'une remise est AUSSI bornée par ce que son
//  `empfaenger` porte encore au rejeu de la maison (`traegerAnteile`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand, uebergabeUnterwegsMenge, fehlgeschlageneKandidaten } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const BS = "AUDIT-SUED";
const RECHT = { rolle: "material" };
const warten = () => new Promise((r) => { setTimeout(r, 5); });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

async function sol() {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Leitbake",
    kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 38 });
  const depot = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 3,
    baustelle: BS, wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris", uebergabeArt: "depot" });
  await warten();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
    baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
  await warten();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe", menge: 3,
    baustelle: BS, wer: "Chris" });
  return { artId: art.id, depotId: depot.id };
}
const stand = async (artId) => {
  const u = await materialRepository.uebersicht();
  return { u, stand: artikelStand(u.inventar.find((a) => a.id === artId), u.bewegungen) };
};

describe("Audit n°2 · une remise n'a en route que ce que SON destinataire porte encore", () => {
  it("la part en route de la remise de Chris vaut 0 — il a tout rapporté", async () => {
    const { depotId } = await sol();
    const { u } = await stand();
    const depot = u.bewegungen.find((b) => b.id === depotId);
    expect(uebergabeUnterwegsMenge(depot, u.bewegungen)).toBe(0);
    expect(fehlgeschlageneKandidaten(u.bewegungen, new Date(Date.now() + 20 * 86400000), 14)
      .map((b) => b.id), "la veille des 14 jours ne la voit plus").toEqual([]);
  });

  it("la veille (Fehlschlag) est refusée et le Lager ne gagne pas les 2 pièces de Bertil", async () => {
    const { artId, depotId } = await sol();
    await expect(materialRepository.fehlschlagVerbuchen(depotId, "System (automatisch)",
      "Übergabe seit 14 Tagen nicht bestätigt — automatisch zurück ins Lager"))
      .rejects.toThrow("Das Material dieser Übergabe ist bereits zurück im Lager — nichts zurückzubuchen");
    const { stand: s } = await stand(artId);
    expect(s.jeBaustelle[BS], "les 2 pièces de Bertil restent dehors").toBe(2);
    expect(s.imLager).toBe(8);
  });

  it("le refus de Chris (« abgelehnt ») est refusé de même — rien à rembourser", async () => {
    const { artId, depotId } = await sol();
    await expect(materialRepository.uebergabeBestaetigen(depotId, "Chris",
      { annahme: "abgelehnt", notiz: "nie angekommen" }))
      .rejects.toThrow("Das Material dieser Übergabe ist bereits zurück im Lager — nichts mehr zu bestätigen");
    const { stand: s } = await stand(artId);
    expect(s.jeBaustelle[BS]).toBe(2);
    expect(s.imLager).toBe(8);
  });

  it("témoin : une remise encore entière chez son destinataire reste en route pour sa Menge", async () => {
    const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Leitbake-2",
      kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 38 });
    const depot = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 3,
      baustelle: BS, wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris", uebergabeArt: "depot" });
    await warten();
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    const u = await materialRepository.uebersicht();
    expect(uebergabeUnterwegsMenge(u.bewegungen.find((b) => b.id === depot.id), u.bewegungen)).toBe(3);
  });
});
