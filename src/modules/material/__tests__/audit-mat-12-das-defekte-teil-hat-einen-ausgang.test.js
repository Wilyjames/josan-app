// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°12 — UNE PIÈCE RENDUE `defekt` N'AVAIT
//  AUCUN CHEMIN DE SORTIE.
//
//  La maison l'écrit depuis le 09.08 (`artikelStand`) : « L'objet EXISTE
//  encore … quelqu'un doit décider de le réparer ou de le jeter. Il sort du
//  DISPONIBLE, c'est tout. » Mais AUCUNE porte ne savait poser cette
//  décision. LE SCÉNARIO : 4 Akkuschrauber, 2 sortis chez Bertil, il en rend
//  un `defekt` (« Getriebe blockiert »). Réparé à l'atelier, il restait
//  `defekt` pour toujours — jamais ressortable, le radar du Mindestbestand
//  sonnait pour une pièce sur l'étagère. Jeté, il restait compté au
//  patrimoine, à son prix. Le seul geste possible était de corriger la
//  Menge du retour, c'est-à-dire de mentir sur ce que Bertil avait rendu.
//
//  LA PORTE : `defektErledigen({ artikelId, menge, art, grund, … })` écrit un
//  mouvement compensatoire (`typ: "defekt_erledigt"`) que `artikelStand` lit :
//   · « repariert »    → la pièce quitte `defekt` et redevient disponible ;
//   · « verschrottet » → elle quitte `defekt` ET le Bestand, sans retirer une
//     seule pièce bonne du disponible.
//  Mêmes gardes que les portes d'argent (droit, motif, plafond, mois clos),
//  la trace dans les deux journaux, l'idempotence par `clientRequestId`, et
//  le chemin de retour de la maison (`bewegungLoeschen`, qui rend le Bestand
//  d'une mise au rebut).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand, positionsTraeger } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const BS = "AUDIT-WERKSTATT";
const RECHT = { rolle: "material" };
const warten = () => new Promise((r) => { setTimeout(r, 5); });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

async function sol() {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Akkuschrauber",
    kategorie: "werkzeug", einheit: "Stück", bestand: 4, mindest: 0, preis: 155 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
    baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
  await warten();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe", menge: 1,
    baustelle: BS, wer: "Bertil", zustand: "defekt", notiz: "Getriebe blockiert" });
  return art.id;
}
const lage = async (artId) => {
  const u = await materialRepository.uebersicht();
  const art = u.inventar.find((a) => a.id === artId);
  return { u, art, stand: artikelStand(art, u.bewegungen) };
};

describe("Audit n°12 · une pièce defekt se répare ou se met au rebut", () => {
  it("le sol : 1 dehors, 1 defekt, 2 disponibles", async () => {
    const { stand } = await lage(await sol());
    expect([stand.bestand, stand.draussen, stand.defekt, stand.imLager]).toEqual([4, 1, 1, 2]);
  });

  it("« repariert » : la pièce redevient disponible, le patrimoine ne bouge pas", async () => {
    const artId = await sol();
    await materialRepository.defektErledigen({ artikelId: artId, menge: 1, art: "repariert",
      grund: "Getriebe getauscht", wer: "Nadja Lager", ...RECHT });
    const { u, stand } = await lage(artId);
    expect([stand.bestand, stand.draussen, stand.defekt, stand.imLager]).toEqual([4, 1, 0, 3]);
    expect(positionsTraeger(u.bewegungen, { artikelId: artId, baustelle: BS, menge: 1 })
      .traeger.map((t) => [t.name, t.menge]), "Bertil porte toujours sa pièce").toEqual([["Bertil", 1]]);
  });

  it("« verschrottet » : la pièce quitte defekt ET le Bestand, le disponible reste 2", async () => {
    const artId = await sol();
    await materialRepository.defektErledigen({ artikelId: artId, menge: 1, art: "verschrottet",
      grund: "Reparatur unwirtschaftlich", wer: "Nadja Lager", ...RECHT });
    const { art, stand } = await lage(artId);
    expect(art.bestand).toBe(3);
    expect([stand.bestand, stand.draussen, stand.defekt, stand.imLager]).toEqual([3, 1, 0, 2]);
  });

  it("les gardes : droit, motif, plafond du defekt, art inconnue", async () => {
    const artId = await sol();
    await expect(materialRepository.defektErledigen({ artikelId: artId, menge: 1, art: "repariert",
      grund: "x", wer: "Bertil", rolle: "mitarbeiter" })).rejects.toThrow(/Materialverwaltung/);
    await expect(materialRepository.defektErledigen({ artikelId: artId, menge: 1, art: "verschrottet",
      grund: "", wer: "Nadja Lager", ...RECHT })).rejects.toThrow(/Pflicht/);
    await expect(materialRepository.defektErledigen({ artikelId: artId, menge: 2, art: "repariert",
      grund: "beide", wer: "Nadja Lager", ...RECHT })).rejects.toThrow("So viele defekte Teile liegen nicht im Lager");
    await expect(materialRepository.defektErledigen({ artikelId: artId, menge: 1, art: "verkauft",
      grund: "x", wer: "Nadja Lager", ...RECHT })).rejects.toThrow("Unbekannte Bewegung");
    expect((await lage(artId)).stand.defekt, "aucun refus n'a écrit").toBe(1);
  });

  it("le même envoi deux fois (clientRequestId) n'écrit qu'un mouvement — et il est tracé", async () => {
    const artId = await sol();
    const a = { artikelId: artId, menge: 1, art: "verschrottet", grund: "Gehäuse gerissen",
      wer: "Nadja Lager", clientRequestId: "ruf-audit-12", ...RECHT };
    const [x, y] = await Promise.all([materialRepository.defektErledigen(a), materialRepository.defektErledigen(a)]);
    expect(x.id).toBe(y.id);
    const { u, art } = await lage(artId);
    expect(u.bewegungen.filter((b) => b.typ === "defekt_erledigt")).toHaveLength(1);
    expect(art.bestand, "un seul rebut, une seule pièce sortie du patrimoine").toBe(3);
    expect(u.audit.filter((e) => e.aktion === "material_defekt_erledigt")).toHaveLength(1);
    expect((await verlaufListe()).filter((e) => e.aktion === "material_defekt_erledigt")).toHaveLength(1);
  });

  it("le chemin de retour : retirer la mise au rebut rend la pièce au Bestand ET au defekt", async () => {
    const artId = await sol();
    const v = await materialRepository.defektErledigen({ artikelId: artId, menge: 1, art: "verschrottet",
      grund: "Reparatur unwirtschaftlich", wer: "Nadja Lager", ...RECHT });
    await materialRepository.bewegungLoeschen(v.id, "Nadja Lager", "doch reparierbar");
    const { art, stand } = await lage(artId);
    expect(art.bestand).toBe(4);
    expect([stand.draussen, stand.defekt, stand.imLager]).toEqual([1, 1, 2]);
  });

  it("retirer une réparation dont la pièce est RESSORTIE est refusé — on ne fabrique pas de stock", async () => {
    const artId = await sol();
    const r = await materialRepository.defektErledigen({ artikelId: artId, menge: 1, art: "repariert",
      grund: "Getriebe getauscht", wer: "Nadja Lager", ...RECHT });
    await materialRepository.bewegungBuchen({ artikelId: artId, typ: "ausgabe", menge: 3,
      baustelle: BS, wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris" });
    await expect(materialRepository.bewegungLoeschen(r.id, "Nadja Lager", "Irrtum"))
      .rejects.toThrow("Diese Menge ist nicht im Lager verfügbar");
  });
});
