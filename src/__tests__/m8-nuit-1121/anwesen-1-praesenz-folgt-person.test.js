// ============================================================
//  M8.conf2 · nuit 21.11.2026 · n°19 ANWESEN-1 — LA PRÉSENCE SUIT LA CASE, PAS LA PERSONNE
//  (OUI de M3, cmdi / 607w : « garde personne = occupant sur la présence, même forme que
//  ist_folgt_person »).
//
//  `state:anwesen` range la présence sous l'id POSITIONNEL de la case (`<weekTag>_<bi>_<d>_<pi>`,
//  adapter.js `eKey`). Quand la Disposition donne la case à une autre personne, le nouvel occupant
//  hérite de la présence de l'ancien : « abwesend · krank » de Ma Eins devient l'absence de Ma Zwei ;
//  la paie lit la case par le miroir (lohnMonatRezept → befundKarte → adapter). L'entrée porte le
//  NOM de qui elle concerne (melden / qualifizieren l'écrivent) : c'est lui qui tranche.
//  Clé neuve AUS `zeitbefund:anwesen_folgt_person_1121` : AUS = l'app d'hier (témoin des cartes).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
const karteWert = vi.hoisted(() => ({ k: {} }));
vi.mock("../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karteWert.k[d] === "an", readFromKarte: () => karteWert.k }));
import { karteOder } from "../../modules/zeitbefund/leser.js";

const KLE = "zeitbefund:anwesen_folgt_person_1121";
const ID = "2026-11-09_0_1_0";
const e = (name, maId = null) => ({ id: ID, name, maId, weekTag: "2026-11-09", block: 0, tag: 1, pi: 0,
  date: new Date(2026, 10, 10), von: "07:00", bis: "15:00", net: 480, funktion: "100 SI", status: "" });
const karte = (eintrag) => karteOder(null, { anwesen: { [ID]: eintrag } });
const ABS = { st: "abwesend", grund: "krank", ts: "2026-11-10T06:00:00.000Z", name: "Ma Eins" };
beforeEach(() => { karteWert.k = { [KLE]: "an" }; });

describe("ANWESEN-1 · clé \"an\" : la présence suit la PERSONNE", () => {
  it("Ma Zwei, mis dans la case de Ma Eins, n'hérite pas de son « abwesend · krank »", () => {
    expect(karte(ABS).praesenzFuer(e("Ma Zwei"))).toMatchObject({ status: "offen", grund: null });
  });
  it("Ma Eins garde sa présence", () => {
    expect(karte(ABS).praesenzFuer(e("Ma Eins"))).toMatchObject({ status: "abwesend", grund: "krank" });
  });
  it("une entrée sans nom (ancienne, ou chaîne nue) reste lue comme hier", () => {
    expect(karte({ st: "anwesend" }).praesenzFuer(e("Ma Zwei")).status).toBe("anwesend");
    expect(karte("anwesend").praesenzFuer(e("Ma Zwei")).status).toBe("anwesend");
  });
  it("le maId tranche avant le nom (homonymes)", () => {
    expect(karte({ ...ABS, name: "Ma Eins", maId: "a" }).praesenzFuer(e("Ma Eins", "b")).status).toBe("offen");
    expect(karte({ ...ABS, name: "Ma Eins", maId: "a" }).praesenzFuer(e("Ma Eins", "a")).status).toBe("abwesend");
  });
  it("le déplacement du téléphone (branche fahrt) suit la personne aussi", () => {
    karteWert.k = { [KLE]: "an", "zeit:schicht_fahrt_nachtrag": "an" };
    const K = karte({ st: "unterwegs", ts: "2026-11-10T05:00:00.000Z", name: "Ma Eins" });
    expect(K.fuerEinsatz(e("Ma Zwei")).fahrt).toBe(null);
    expect(K.fuerEinsatz(e("Ma Eins")).fahrt).toMatchObject({ status: "unterwegs" });
  });
});

describe("ANWESEN-1 · TÉMOIN de l'interrupteur : AUS = la case rend sa présence à qui l'occupe (l'app d'hier)", () => {
  for (const wert of [undefined, "", "aus", "ein", true, "AN"]) {
    it(`carte ${JSON.stringify(wert) ?? "absente"} → AUS`, () => {
      karteWert.k = wert === undefined ? {} : { [KLE]: wert };
      expect(karte(ABS).praesenzFuer(e("Ma Zwei"))).toMatchObject({ status: "abwesend", grund: "krank" });
    });
  }
});
