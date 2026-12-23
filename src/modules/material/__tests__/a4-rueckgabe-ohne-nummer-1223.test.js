// A4 (23.12.2026) : une Ausgabe dont le receveur n'a qu'un NOM (« Andere », ancienne ligne) ; il rend 2 pièces sur 4.
// Avant : « Material wurde bereits zurückgebucht — Rückgabe bitte ablehnen ». Le verrou contre le retour périmé reste.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const RECHT = { rolle: "material" }, BS = "A4-Nord";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); setVerlaufAkteur({ name: "Lager (Übung)", rolle: "Material" }); });

async function lauf({ traeger, traegerId = null }) {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "A4-Leuchte", kategorie: "signalmittel", einheit: "Stück", bestand: 10, mindest: 0, preis: 1 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 4, baustelle: BS, wer: "Lager", empfaenger: traeger, empfaengerId: traegerId });
  const r = await materialRepository.rueckgabeEinreichen({ artikelId: art.id, baustelle: BS, menge: 2, maId: "p-bertil", maName: "Bertil Übung", fotoId: "f1" });
  return { art, frei: () => materialRepository.rueckgabeEntscheiden({ id: r.id, status: "akzeptiert", wer: "Lager", ...RECHT }) };
}

describe("Rückgabe einer Ausgabe ohne Personalnummer", () => {
  it("gleicher Name: 2 von 4 gehen zurück, 2 bleiben draußen", async () => {
    const { art, frei } = await lauf({ traeger: "Bertil Übung" });
    await frei();
    const u = await materialRepository.uebersicht();
    expect(artikelStand(u.inventar.find((a) => a.id === art.id), u.bewegungen).jeBaustelle[BS]).toBe(2);
  });
  it("anderer Name, oder gleicher Name mit einer anderen Nummer: weiter abgelehnt", async () => {
    await expect(lauf({ traeger: "Chris Übung" })).rejects.toThrow("höher als die noch zugeordnete Menge");
    await expect(lauf({ traeger: "Bertil Übung", traegerId: "p-anders" }).then((x) => x.frei())).rejects.toThrow(/zugeordnete Menge|bereits zurückgebucht/);
  });
});
