// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°10 — RETIRER UN RETOUR `defekt` ÉTAIT
//  REFUSÉ « nicht im Lager verfügbar » QUAND LE LAGER ÉTAIT VIDE.
//
//  LE SCÉNARIO : 2 Funkgeräte, toutes deux sorties chez Bertil. Il en rend
//  une `defekt` (« Antenne ab »). Le Lager n'a donc RIEN de disponible : 1
//  dehors, 1 defekt, 0 bon. Trois portes de correction voulaient retirer ce
//  retour — la révision de la Rückgabe (`rueckgabeNeuEntscheiden`), la
//  correction de Menge d'un retour direct (`bewegungMengeKorrigieren`), la
//  correction d'une Annahme refusée defekt (`annahmeKorrigieren`) — et toutes
//  trois exigeaient que la Menge du retour soit encore DISPONIBLE. Or une pièce
//  rendue `defekt` n'est jamais entrée au disponible (09.08, `artikelStand`) :
//  la retirer fait passer une pièce de `defekt` à `draußen`, et le disponible
//  ne bouge pas d'une unité. Le plafond protégeait un stock que ce geste ne
//  touche pas, et refusait une correction juste.
//
//  LA RÈGLE : le plafond du disponible ne s'applique pas au retrait d'un
//  mouvement `zustand === "defekt"`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const BS = "AUDIT-DEFEKT";
const RECHT = { rolle: "material" };
const warten = () => new Promise((r) => { setTimeout(r, 5); });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

const funk = () => materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Funkgeraet",
  kategorie: "signalmittel", einheit: "Stück", bestand: 2, mindest: 0, preis: 650 });
const stand = async (artId) => {
  const u = await materialRepository.uebersicht();
  return artikelStand(u.inventar.find((a) => a.id === artId), u.bewegungen);
};

describe("Audit n°10 · retirer un retour defekt ne prend rien au disponible", () => {
  it("rueckgabeNeuEntscheiden : « akzeptiert → abgelehnt » d'un retour defekt passe, Lager vide", async () => {
    const art = await funk();
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: art.id, baustelle: BS, menge: 1,
      maId: "p-bertil", maName: "Bertil", fotoId: "foto-audit-10", zustand: "defekt", notiz: "Antenne ab" });
    await materialRepository.rueckgabeEntscheiden({ id: r.id, status: "akzeptiert", wer: "Nadja Lager", ...RECHT });
    const vorher = await stand(art.id);
    expect([vorher.draussen, vorher.defekt, vorher.imLager]).toEqual([1, 1, 0]);
    await materialRepository.rueckgabeNeuEntscheiden({ id: r.id, status: "abgelehnt",
      wer: "Nadja Lager", grund: "Gerät war gar nicht da", ...RECHT });
    const nachher = await stand(art.id);
    expect([nachher.draussen, nachher.defekt, nachher.imLager]).toEqual([2, 0, 0]);
  });

  it("bewegungMengeKorrigieren : abaisser un retour direct defekt passe, Lager vide", async () => {
    const art = await funk();
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    await warten();
    const ret = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe", menge: 2,
      baustelle: BS, wer: "Bertil", zustand: "defekt", notiz: "Sturz" });
    await materialRepository.bewegungMengeKorrigieren(ret.id, 1, "nur eines kam zurück", "Nadja Lager", RECHT);
    const s = await stand(art.id);
    expect([s.draussen, s.defekt, s.imLager]).toEqual([1, 1, 0]);
  });

  it("annahmeKorrigieren : « abgelehnt defekt → voll » passe, Lager vide", async () => {
    const art = await funk();
    const a = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
      baustelle: BS, wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris", uebergabeArt: "depot" });
    await materialRepository.uebergabeBestaetigen(a.id, "Chris", { annahme: "abgelehnt",
      notiz: "beide kaputt", zustand: "defekt", maengel: "Gehäuse gebrochen" });
    const vorher = await stand(art.id);
    expect([vorher.draussen, vorher.defekt, vorher.imLager]).toEqual([0, 2, 0]);
    await materialRepository.annahmeKorrigieren(a.id, { annahme: "voll", grund: "doch heil angekommen" },
      "Nadja Lager", RECHT);
    const nachher = await stand(art.id);
    expect([nachher.draussen, nachher.defekt, nachher.imLager]).toEqual([2, 0, 0]);
  });

  it("témoin : retirer un retour EINSATZBEREIT dont la pièce est ressortie reste refusé", async () => {
    const art = await funk();
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: art.id, baustelle: BS, menge: 1,
      maId: "p-bertil", maName: "Bertil", fotoId: "foto-audit-10d" });
    await materialRepository.rueckgabeEntscheiden({ id: r.id, status: "akzeptiert", wer: "Nadja Lager", ...RECHT });
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 1,
      baustelle: BS, wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris" });
    await expect(materialRepository.rueckgabeNeuEntscheiden({ id: r.id, status: "abgelehnt",
      wer: "Nadja Lager", grund: "Irrtum", ...RECHT })).rejects.toThrow("Diese Menge ist nicht im Lager verfügbar");
  });
});
