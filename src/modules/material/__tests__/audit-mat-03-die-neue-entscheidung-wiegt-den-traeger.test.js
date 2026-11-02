// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°3 — LA RÉVISION « abgelehnt → akzeptiert »
//  N'AVAIT PAS LE VERROU PAR PORTEUR DE LA PREMIÈRE DÉCISION.
//
//  LE SCÉNARIO : Bertil et Chris portent chacun 2 Handlampen sur « West ».
//  Bertil dépose une Rückgabe de 2 (photo), refusée par erreur ; il rapporte
//  ensuite ses 2 lampes au comptoir, à son nom. Le chantier garde 2 lampes
//  dehors — celles de Chris. On révise alors la vieille Rückgabe de Bertil en
//  « akzeptiert » : `rueckgabeNeuEntscheiden` ne pesait que le TOTAL du
//  chantier (2 ≥ 2) et bookait le retour — Bertil, qui ne porte plus rien,
//  rendait les lampes de Chris. `rueckgabeEntscheiden` porte ce verrou depuis
//  S177-1 (`traegerBestand`) ; sa sœur ne l'avait pas.
//
//  LA RÈGLE : même verrou, même mot (« bereits zurückgebucht — Rückgabe bitte
//  ablehnen »), dans les deux portes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand, positionsTraeger } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const BS = "AUDIT-WEST";
const RECHT = { rolle: "material" };
const warten = () => new Promise((r) => { setTimeout(r, 5); });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

async function sol() {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Handlampe",
    kategorie: "signalmittel", einheit: "Stück", bestand: 10, mindest: 0, preis: 42 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
    baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
  await warten();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
    baustelle: BS, wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris" });
  await warten();
  const r = await materialRepository.rueckgabeEinreichen({ artikelId: art.id, baustelle: BS, menge: 2,
    maId: "p-bertil", maName: "Bertil", fotoId: "foto-audit-03" });
  await materialRepository.rueckgabeEntscheiden({ id: r.id, status: "abgelehnt", wer: "Nadja Lager",
    notiz: "Foto unscharf", ...RECHT });
  await warten();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe", menge: 2,
    baustelle: BS, wer: "Bertil" });
  return { artId: art.id, rueckgabeId: r.id };
}

describe("Audit n°3 · la révision d'une Rückgabe pèse le porteur, comme la première décision", () => {
  it("Bertil ne porte plus rien : la révision en « akzeptiert » est refusée, Chris garde ses 2", async () => {
    const { artId, rueckgabeId } = await sol();
    await expect(materialRepository.rueckgabeNeuEntscheiden({ id: rueckgabeId, status: "akzeptiert",
      wer: "Nadja Lager", grund: "Foto doch lesbar", ...RECHT }))
      .rejects.toThrow("Material wurde bereits zurückgebucht — Rückgabe bitte ablehnen");
    const u = await materialRepository.uebersicht();
    const stand = artikelStand(u.inventar.find((a) => a.id === artId), u.bewegungen);
    expect(stand.jeBaustelle[BS]).toBe(2);
    expect(positionsTraeger(u.bewegungen, { artikelId: artId, baustelle: BS, menge: 2 })
      .traeger.map((t) => [t.name, t.menge])).toEqual([["Chris", 2]]);
  });

  it("témoin : tant que Bertil porte ses lampes, la révision passe et booke", async () => {
    const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Handlampe-2",
      kategorie: "signalmittel", einheit: "Stück", bestand: 10, mindest: 0, preis: 42 });
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: art.id, baustelle: BS, menge: 2,
      maId: "p-bertil", maName: "Bertil", fotoId: "foto-audit-03b" });
    await materialRepository.rueckgabeEntscheiden({ id: r.id, status: "abgelehnt", wer: "Nadja Lager",
      notiz: "Foto unscharf", ...RECHT });
    const neu = await materialRepository.rueckgabeNeuEntscheiden({ id: r.id, status: "akzeptiert",
      wer: "Nadja Lager", grund: "Foto doch lesbar", ...RECHT });
    expect(neu.status).toBe("akzeptiert");
    const u = await materialRepository.uebersicht();
    expect(artikelStand(u.inventar.find((a) => a.id === art.id), u.bewegungen).draussen).toBe(0);
  });
});
