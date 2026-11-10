// ============================================================
//  LOT C (11.11.2026) — LA CLÉ STABLE `sid` D'UN ÉLÉMENT DE LISTE.
//  Banc de COMPORTEMENT de lib/elementSid.js et de la fusion de
//  lib/storage.js (dreiWegeZusammenfuehren, zeilenVereinigen).
//  Mondes inventés ; aucun réseau, aucune base.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  neueElementSid, istElementSid, elementSidVon, mitElementSid, neueTechnischeId, elementKennung,
  elementSchluessel, gleichesElement, elementIndex, elementFinden, elementErsetzen,
  elementLogischEntfernen, istLogischEntfernt, idsEntkollidieren,
} from "../../lib/elementSid.js";
import { dreiWegeZusammenfuehren, zeilenVereinigen } from "../../lib/storage.js";

const ALT = { id: "L-0001", titel: "alt, ohne sid" };

describe("LOT C · elementSid — la clé", () => {
  it("naît une fois, ne se répète pas, se distingue de la sid d'une Schicht", () => {
    const menge = new Set(Array.from({ length: 500 }, neueElementSid));
    expect(menge.size).toBe(500);
    for (const s of menge) expect(istElementSid(s)).toBe(true);
    expect(istElementSid("s1-abc")).toBe(false);
    expect(istElementSid("s0-12345678")).toBe(false);
    expect(elementSidVon({ id: 1, sid: "s1-abc" })).toBe("");
    expect(elementKennung({ id: 1, sid: "s1-abc" }), "une sid de Schicht ne remplace pas l'id").toBe(1);
  });
  it("mitElementSid ne re-naît jamais un élément", () => {
    const a = mitElementSid({ id: 1 });
    expect(istElementSid(a.sid)).toBe(true);
    expect(mitElementSid(a)).toBe(a);
  });
  it("neueTechnischeId : 2000 naissances dans la même milliseconde, 2000 ids", () => {
    const menge = new Set(Array.from({ length: 2000 }, () => neueTechnischeId("h")));
    expect(menge.size).toBe(2000);
    for (const id of menge) expect(id.startsWith("h")).toBe(true);
  });
  it("un ancien élément SANS sid reste trouvable et modifiable par son id", () => {
    const liste = [ALT, { id: "L-0002", sid: neueElementSid(), titel: "neu" }];
    expect(elementFinden(liste, "L-0001")).toBe(ALT);
    expect(elementFinden(liste, ALT)).toBe(ALT);
    const n = elementErsetzen(liste, "L-0001", (x) => ({ ...x, titel: "geändert" }));
    expect(n[0]).toEqual({ id: "L-0001", titel: "geändert" });   // aucune sid ajoutée : pas de réécriture de l'ancien
    expect(n[1]).toBe(liste[1]);
  });
  it("deux éléments, la même id calculée, deux sid : la mise à jour vise le BON", () => {
    const a = { id: "L-0003", sid: neueElementSid(), titel: "A" };
    const b = { id: "L-0003", sid: neueElementSid(), titel: "B" };
    const liste = [ALT, a, b];
    expect(gleichesElement(a, b)).toBe(false);
    expect(elementIndex(liste, b)).toBe(2);
    expect(elementIndex(liste, b.sid)).toBe(2);
    const n = elementErsetzen(liste, b, { id: "L-0003", titel: "B2" });
    expect(n[1]).toBe(a);
    expect(n[2]).toEqual({ id: "L-0003", titel: "B2", sid: b.sid });   // la sid ne se perd pas à la mise à jour
  });
  it("suppression logique : l'élément reste, marqué ; une référence inconnue ne touche rien", () => {
    const a = { id: "x", sid: neueElementSid() };
    const liste = [ALT, a];
    const n = elementLogischEntfernen(liste, a.sid, { am: "2026-11-11T08:00:00.000Z", von: "Testperson" });
    expect(n).toHaveLength(2);
    expect(istLogischEntfernt(n[1])).toBe(true);
    expect(n[1].geloeschtVon).toBe("Testperson");
    expect(istLogischEntfernt(n[0])).toBe(false);
    const alt = elementLogischEntfernen(liste, "L-0001", { am: "2026-11-11T08:00:00.000Z" });
    expect(alt[0]).toEqual({ ...ALT, geloeschtAm: "2026-11-11T08:00:00.000Z" });
    expect(elementLogischEntfernen(liste, "gibt-es-nicht")).toBe(liste);
  });
  it("idsEntkollidieren : seule la naissance en attente change d'id, de façon déterministe", () => {
    const srv = { id: "L-0003", sid: "e1-aaaaaaaa-1111-4111-8111-111111111111", titel: "Server" };
    const meins = { id: "L-0003", sid: "e1-bbbbbbbb-2222-4222-8222-222222222222", titel: "meins" };
    const r1 = idsEntkollidieren([ALT, srv, meins], (e) => e === srv || e === ALT);
    const r2 = idsEntkollidieren([ALT, meins, srv], (e) => e === srv || e === ALT);
    expect(r1[1]).toBe(srv);
    expect(r1[2]).toEqual({ ...meins, id: "L-0003~bbbbbbbb" });
    expect(r2[1].id).toBe("L-0003~bbbbbbbb");
    expect(new Set(r1.map((e) => e.id)).size).toBe(3);
    // deux anciens éléments de même id (donnée d'hier) : on n'y touche pas
    const zwei = [{ id: 1, a: 1 }, { id: 1, a: 2 }];
    expect(idsEntkollidieren(zwei)).toBe(zwei);
  });
});

describe("LOT C · la fusion (file hors ligne) porte sur la sid", () => {
  const basis = [ALT];
  const geburtA = { id: "L-0002", sid: neueElementSid(), titel: "Gerät A" };
  const geburtB = { id: "L-0002", sid: neueElementSid(), titel: "Gerät B" };

  it("TÉMOIN — sans sid (comportement d'avant) : deux naissances de même id = UN élément, l'autre cède", () => {
    const a = { id: "L-0002", titel: "Gerät A" }, b = { id: "L-0002", titel: "Gerät B" };
    const { wert, konflikte } = dreiWegeZusammenfuehren(basis, [...basis, a], [...basis, b]);
    expect(wert).toHaveLength(2);
    expect(konflikte.length).toBeGreaterThan(0);
  });
  for (const meinsGewinnt of [true, false]) {
    it(`trois voies, meinsGewinnt=${meinsGewinnt} : deux naissances simultanées → deux éléments distincts, aucun conflit`, () => {
      const { wert, konflikte } = dreiWegeZusammenfuehren(basis, [...basis, geburtA], [...basis, geburtB], { meinsGewinnt });
      expect(konflikte).toEqual([]);
      expect(wert).toHaveLength(3);
      expect(wert.map((e) => e.titel).sort()).toEqual(["Gerät A", "Gerät B", "alt, ohne sid"]);
      expect(new Set(wert.map((e) => e.id)).size, "les ids restent uniques pour tout ce qui cherche par id").toBe(3);
      expect(wert.find((e) => e.titel === "Gerät B").id, "ce que le serveur porte garde son id").toBe("L-0002");
      expect(wert.find((e) => e.titel === "Gerät A").sid, "la sid ne change jamais").toBe(geburtA.sid);
      expect(wert[0], "l'ancien élément n'est pas réécrit").toBe(ALT);
    });
    it(`union sans lecture de départ, meinsGewinnt=${meinsGewinnt} : idem`, () => {
      const { wert, konflikte } = zeilenVereinigen([...basis, geburtA], [...basis, geburtB], { meinsGewinnt });
      expect(konflikte).toEqual([]);
      expect(wert.map((e) => e.titel).sort()).toEqual(["Gerät A", "Gerät B", "alt, ohne sid"]);
      expect(new Set(wert.map((e) => e.id)).size).toBe(3);
    });
  }
  it("la même naissance rejouée deux fois (même sid) reste UN élément", () => {
    const { wert, konflikte } = dreiWegeZusammenfuehren(basis, [...basis, geburtA], [...basis, { ...geburtA }]);
    expect(konflikte).toEqual([]);
    expect(wert).toHaveLength(2);
  });
  it("un ancien élément sans sid se fusionne champ par champ, comme avant", () => {
    const b = [{ id: "L-0001", titel: "t", notiz: "n" }];
    const { wert, konflikte } = dreiWegeZusammenfuehren(b, [{ ...b[0], titel: "t2" }], [{ ...b[0], notiz: "n2" }]);
    expect(konflikte).toEqual([]);
    expect(wert).toEqual([{ id: "L-0001", titel: "t2", notiz: "n2" }]);
  });
  it("deux sid changées chacune d'un côté : chaque élément garde SA modification", () => {
    const b = [geburtA, { ...geburtB, id: "L-0002~x" }];
    const meins = [{ ...b[0], titel: "A2" }, b[1]];
    const server = [b[0], { ...b[1], titel: "B2" }];
    const { wert, konflikte } = dreiWegeZusammenfuehren(b, meins, server);
    expect(konflikte).toEqual([]);
    expect(wert.map((e) => e.titel)).toEqual(["A2", "B2"]);
  });
  it("REPLI — un ancien client a réécrit l'élément sans sa sid : c'est toujours le même élément (par id), pas un doublon", () => {
    const b = [ALT, geburtA];
    const meins = [ALT, { ...geburtA, titel: "A, hors ligne" }];
    const ohne = { id: geburtA.id, titel: "A, alter Client" };   // la sid est tombée
    const { wert } = dreiWegeZusammenfuehren(b, meins, [ALT, ohne], { meinsGewinnt: false });
    expect(wert).toHaveLength(2);
    expect(wert.filter((e) => e.id === geburtA.id)).toHaveLength(1);
    const k = elementSchluessel(b, meins, [ALT, ohne]);
    expect(k(meins[1])).toBe(geburtA.id);
  });
  it("une liste où la sid désigne la Schicht (s1-…) se fusionne par id, comme avant", () => {
    const b = [{ id: "bw-1", sid: "s1-x", menge: 1 }, { id: "bw-2", sid: "s1-x", menge: 1 }];
    const { wert, konflikte } = dreiWegeZusammenfuehren(b, [{ ...b[0], menge: 2 }, b[1]], [b[0], { ...b[1], menge: 3 }]);
    expect(konflikte).toEqual([]);
    expect(wert.map((e) => e.menge)).toEqual([2, 3]);
  });
});
