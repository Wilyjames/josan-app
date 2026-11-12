// ============================================================
//  11.11.2026 · REVUE c-material — LA DETTE NOMMÉE DU 17.09 EST FERMÉE :
//  « UN TRANSFERT EST UNE OPÉRATION ÉCRITE EN DEUX LIGNES, ET CETTE PORTE
//  N'EN VOYAIT QU'UNE. »
//
//  LE FAIT (mesuré ici, ① ). `transferBuchen` écrit DEUX mouvements liés par
//  un même `transferId` et portant la MÊME Menge : une Rückgabe sur la
//  Baustelle source (la marchandise la quitte) et une Ausgabe sur la cible
//  (elle y arrive). Rien ne passe par le Lager.
//
//  LE TROU. `bewegungMengeKorrigieren` ne connaît qu'UN mouvement. Corriger
//  une seule des deux lignes laissait l'autre à l'ancien chiffre : le Lager
//  gagnait (ou perdait) la différence d'une marchandise qui n'y est jamais
//  entrée, et AUCUN écran ne le disait — les plafonds de la porte comptent la
//  ligne jumelle comme du stock ordinaire, ils ne peuvent pas voir le couple.
//
//  CE QUE LA PORTE FAIT MAINTENANT (② ③ ④). Elle REFUSE, en nommant sa
//  raison. Des deux voies que la dette nommait — « la paire se refuse » ou
//  « le delta s'applique AUX DEUX lignes » — la seconde est une règle neuve
//  (plafonds pesés des deux côtés, chaîne d'acceptation recalculée derrière)
//  et une erreur y ÉCRIT du stock ; le refus, lui, ne peut rien casser et il
//  DIT le fait. le propriétaire absent le 11.11, c'est la voie que je prends.
//
//  ET LA PORTE NE DÉBORDE PAS (⑤ ⑥) : une Ausgabe ordinaire et une Rückgabe
//  ordinaire se corrigent comme avant. Seul le couple se refuse.
//
//  SIGNALÉ, PAS RÉPARÉ (⑦) : il n'existe pas non plus de storno au niveau du
//  TRANSFERT. `ausgabeStornieren` ne tient qu'une jambe — stornoer l'Ausgabe
//  d'arrivée ramène la marchandise AU LAGER, pas sur la Baustelle source.
//  Le transfert n'est donc pas défaisable aujourd'hui. Mesuré ci-dessous tel
//  quel : le banc le CONSTATE, il ne le décide pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const VON = "DETTE-T-QUELLE";
const NACH = "DETTE-T-ZIEL";
const RECHT = { rolle: "material" };
const REFUS = "Ein Transfer besteht aus zwei Buchungen (Rückgabe auf der Quelle, Ausgabe auf dem Ziel) — eine davon allein lässt sich nicht korrigieren";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

const kegel = () => materialRepository.inventarSpeichern({ ...RECHT, name: "DETTE-Kegel",
  kategorie: "signalmittel", einheit: "Stück", bestand: 10, mindest: 0, preis: 12 });

const stand = async (artId) => {
  const u = await materialRepository.uebersicht();
  return artikelStand(u.inventar.find((a) => a.id === artId), u.bewegungen);
};

/** Un transfert posé : 6 Kegel sortis sur la source, 4 transférés vers la cible. */
async function transfert(menge = 4) {
  const art = await kegel();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 6,
    baustelle: VON, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
  const t = await materialRepository.transferBuchen({ artikelId: art.id, vonBaustelle: VON,
    nachBaustelle: NACH, menge, wer: "Nadja Lager", grund: "Kolonne zieht um",
    empfaenger: "Chris", empfaengerId: "p-chris" });
  return { art, t };
}

describe("dette 17.09 · un transfert est deux lignes — la porte de la Menge le dit", () => {
  it("① le fait : deux mouvements, un même transferId, la même Menge", async () => {
    const { t } = await transfert(4);
    expect(t.rueck.transferId).toBe(t.transferId);
    expect(t.aus.transferId).toBe(t.transferId);
    expect([t.rueck.typ, t.aus.typ]).toEqual(["rueckgabe", "ausgabe"]);
    expect([t.rueck.baustelle, t.aus.baustelle]).toEqual([VON, NACH]);
    expect([t.rueck.menge, t.aus.menge]).toEqual([4, 4]);
  });

  it("② corriger la jambe de la SOURCE (la Rückgabe) est refusé, et le refus nomme sa raison", async () => {
    const { t } = await transfert(4);
    await expect(materialRepository.bewegungMengeKorrigieren(t.rueck.id, 2,
      "es waren nur zwei", "Nadja Lager", RECHT)).rejects.toThrow(REFUS);
  });

  it("③ corriger la jambe du ZIEL (l'Ausgabe) est refusé de la même phrase", async () => {
    const { t } = await transfert(4);
    await expect(materialRepository.bewegungMengeKorrigieren(t.aus.id, 7,
      "es waren sieben", "Nadja Lager", RECHT)).rejects.toThrow(REFUS);
  });

  it("④ et APRÈS les deux refus, rien n'a bougé — c'est tout l'enjeu de la dette", async () => {
    const { art, t } = await transfert(4);
    const vorher = await stand(art.id);
    expect([vorher.draussen, vorher.imLager]).toEqual([6, 4]);
    expect([vorher.jeBaustelle[VON], vorher.jeBaustelle[NACH]]).toEqual([2, 4]);
    for (const id of [t.rueck.id, t.aus.id])
      await expect(materialRepository.bewegungMengeKorrigieren(id, 2, "Irrtum", "Nadja Lager", RECHT))
        .rejects.toThrow(REFUS);
    const nachher = await stand(art.id);
    expect([nachher.draussen, nachher.imLager]).toEqual([vorher.draussen, vorher.imLager]);
    expect([nachher.jeBaustelle[VON], nachher.jeBaustelle[NACH]])
      .toEqual([vorher.jeBaustelle[VON], vorher.jeBaustelle[NACH]]);
    // LE CHIFFRE QUE LE TROU AURAIT ÉCRIT, pour qu'on sache ce qu'il coûtait :
    // 4 → 2 sur la seule Rückgabe source aurait laissé l'Ausgabe cible à 4.
    // Le Lager serait passé de 4 à 6 : DEUX Kegel nés de rien, nulle part dits.
  });

  it("⑤ témoin — une Ausgabe ORDINAIRE se corrige toujours", async () => {
    const art = await kegel();
    const a = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 6,
      baustelle: VON, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    await materialRepository.bewegungMengeKorrigieren(a.id, 3, "drei genommen", "Nadja Lager", RECHT);
    const s = await stand(art.id);
    expect([s.draussen, s.imLager]).toEqual([3, 7]);
  });

  it("⑥ témoin — une Rückgabe ORDINAIRE se corrige toujours", async () => {
    const art = await kegel();
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 6,
      baustelle: VON, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
    const r = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe", menge: 4,
      baustelle: VON, wer: "Bertil" });
    await materialRepository.bewegungMengeKorrigieren(r.id, 2, "nur zwei kamen", "Nadja Lager", RECHT);
    const s = await stand(art.id);
    expect([s.draussen, s.imLager]).toEqual([4, 6]);
  });

  it("⑦ SIGNALEMENT mesuré — le storno ne défait pas le transfert, il ramène au Lager", async () => {
    const { art, t } = await transfert(4);
    await materialRepository.ausgabeStornieren(t.aus.id, "Nadja Lager", "Umzug abgeblasen", RECHT);
    const s = await stand(art.id);
    // La marchandise n'est PAS revenue sur la Baustelle source (elle y serait à 6).
    expect(s.jeBaustelle[VON]).toBe(2);
    expect(s.jeBaustelle[NACH] || 0).toBe(0);
    expect(s.imLager).toBe(8);
    // Et la jambe SOURCE du transfert reste telle quelle : le couple n'a pas
    // été défait, il a été complété d'un retour au comptoir.
    const u = await materialRepository.uebersicht();
    const jambes = u.bewegungen.filter((b) => b.transferId === t.transferId);
    expect(jambes).toHaveLength(2);
    expect(jambes.find((b) => b.id === t.rueck.id).storniert).toBeFalsy();
  });
});
