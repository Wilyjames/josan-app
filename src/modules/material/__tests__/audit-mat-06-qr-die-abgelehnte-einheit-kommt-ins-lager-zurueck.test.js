// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°6 (QR) — L'UNITÉ REFUSÉE À LA REMISE
//  RESTAIT « DEHORS » POUR TOUJOURS.
//
//  LE SCÉNARIO : l'unité n° 2 d'un ATWS-Signalgeber est déposée pour Chris
//  (`depot`). Chris répond « abgelehnt » (« lag nicht am Ablageort »). Le
//  stock reprend bien la pièce — mais la contre-écriture de l'Annahme portait
//  `einheitNr: null` (repository, l. ~1301 ; même chose à la correction,
//  `annahmeKorrigieren` l. ~2319). Le registre de l'unité ne la voyait donc
//  jamais rentrer : nouvelle sortie refusée « bereits ausgegeben », retour
//  refusé faute de pièce dehors sur le chantier. Un objet bloqué, sans aucun
//  geste pour le débloquer.
//
//  LA RÈGLE : la contre-écriture recopie `alt.einheitNr`, comme celles du
//  storno et du Fehlschlag le font déjà.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { einheitDraussen } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const BS = "AUDIT-QR-2";
const RECHT = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

async function abgelegt() {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Signalgeber",
    kategorie: "atws", einheit: "Stück", bestand: 4, mindest: 0, preis: 480, qrAnzahl: 4 });
  const a = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", einheitNr: 2,
    baustelle: BS, wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris", uebergabeArt: "depot" });
  return { artId: art.id, ausgabeId: a.id };
}
const bew = async () => (await materialRepository.uebersicht()).bewegungen;

describe("Audit n°6 · QR — l'unité refusée à la remise rentre au registre de l'unité", () => {
  it("« abgelehnt » : l'unité n° 2 est au Lager, et peut ressortir", async () => {
    const { artId, ausgabeId } = await abgelegt();
    await materialRepository.uebergabeBestaetigen(ausgabeId, "Chris",
      { annahme: "abgelehnt", notiz: "lag nicht am Ablageort" });
    expect(einheitDraussen(artId, 2, await bew())).toBe(false);
    const neu = await materialRepository.bewegungBuchen({ artikelId: artId, typ: "ausgabe", einheitNr: 2,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    expect(neu.einheitNr).toBe(2);
  });

  it("la correction « voll → abgelehnt » rend aussi l'unité au registre", async () => {
    const { artId, ausgabeId } = await abgelegt();
    await materialRepository.uebergabeBestaetigen(ausgabeId, "Chris", { annahme: "voll" });
    expect(einheitDraussen(artId, 2, await bew())).toBe(true);
    await materialRepository.annahmeKorrigieren(ausgabeId,
      { annahme: "abgelehnt", grund: "falsch bestätigt" }, "Nadja Lager", RECHT);
    expect(einheitDraussen(artId, 2, await bew())).toBe(false);
  });
});
