// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°1 — LE STORNO REPRENAIT LES PIÈCES D'UN AUTRE.
//
//  LE SCÉNARIO, mot pour mot celui de l'audit (sonde exécutée sur release/2) :
//  Bertil reçoit 3 Absperrgitter sur « Nord », les rend toutes les 3 au
//  comptoir ; Chris en reçoit ensuite 2 sur le même chantier. On storne
//  l'ANCIENNE ligne de Bertil (« falsch erfasst ») : la porte plafonnait à
//  `min(menge, draußen du chantier)` = min(3, 2) = 2 et rendait au Lager les
//  deux pièces que Chris porte encore. Le chantier passait à 0 dehors, Chris
//  disparaissait de la liste des porteurs, et le Lager comptait deux pièces
//  qu'il n'a pas.
//
//  LA RÈGLE : un storno ne rend que ce que CETTE sortie a encore dehors — la
//  part de son porteur au rejeu (`traegerAnteile`), jamais plus que sa
//  Menge, jamais plus que le chantier. Zéro : refus, avec le mot déjà
//  traduit (« Nichts mehr draußen — bereits zurückgebucht »).
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand, positionsTraeger } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const BS = "AUDIT-NORD";
const RECHT = { rolle: "material" };
const warten = () => new Promise((r) => { setTimeout(r, 5); });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

async function sol({ bertilZurueck }) {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Absperrgitter",
    kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 22 });
  const a = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 3,
    baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
  await warten();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe", menge: bertilZurueck,
    baustelle: BS, wer: "Bertil" });
  await warten();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
    baustelle: BS, wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris" });
  return { artId: art.id, bertilsAusgabe: a.id };
}
const lage = async (artId) => {
  const u = await materialRepository.uebersicht();
  const art = u.inventar.find((x) => x.id === artId);
  const stand = artikelStand(art, u.bewegungen);
  return { u, stand, traeger: positionsTraeger(u.bewegungen,
    { artikelId: artId, baustelle: BS, menge: stand.jeBaustelle[BS] || 0 }).traeger };
};

describe("Audit n°1 · le storno ne rend que la part encore dehors de CETTE sortie", () => {
  it("Bertil a tout rendu : storner sa ligne est REFUSÉ, et Chris garde ses 2 pièces", async () => {
    const { artId, bertilsAusgabe } = await sol({ bertilZurueck: 3 });
    await expect(materialRepository.ausgabeStornieren(bertilsAusgabe, "Nadja Lager",
      "falsch erfasst", RECHT)).rejects.toThrow("Nichts mehr draußen — bereits zurückgebucht");
    const { stand, traeger } = await lage(artId);
    expect(stand.jeBaustelle[BS], "les 2 pièces de Chris restent dehors").toBe(2);
    expect(stand.imLager).toBe(8);
    expect(traeger.map((t) => [t.name, t.menge])).toEqual([["Chris", 2]]);
  });

  it("Bertil en a rendu 1 : le storno rend SES 2 pièces, pas les 3 de sa ligne", async () => {
    const { artId, bertilsAusgabe } = await sol({ bertilZurueck: 1 });
    const { rueck } = await materialRepository.ausgabeStornieren(bertilsAusgabe, "Nadja Lager",
      "falsch erfasst", RECHT);
    expect(rueck.menge, "min(3 de la ligne, 2 encore chez Bertil)").toBe(2);
    const { stand } = await lage(artId);
    expect(stand.jeBaustelle[BS], "les 2 pièces de Chris restent dehors").toBe(2);
    expect(stand.imLager).toBe(8);
  });

  it("témoin : une sortie seule sur son chantier se storne en entier, comme avant", async () => {
    const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Leitkegel",
      kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 14 });
    const a = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 4,
      baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    const { rueck } = await materialRepository.ausgabeStornieren(a.id, "Nadja Lager", "Tippfehler", RECHT);
    expect(rueck.menge).toBe(4);
  });

  it("l'écran lit la MÊME règle que la porte avant d'ouvrir sa boîte (n°317 : un seul verdict)", () => {
    const quelle = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
    expect(quelle).toContain("const stand=stornoStand(artikelStand(artById.get(b.artikelId), bewegungen), b, bewegungen);");
  });
});
