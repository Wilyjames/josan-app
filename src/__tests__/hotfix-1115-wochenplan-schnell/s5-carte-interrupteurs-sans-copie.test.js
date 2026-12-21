// ============================================================
//  HOTFIX 15.11.2026 · lenteur A2/A3 — LA CARTE DES INTERRUPTEURS NE SE RECOPIE
//  PLUS À CHAQUE QUESTION.
//  Mesuré (profil CPU, app locale, 430 clés read_from comme en prod, CPU ×4) :
//  au clic « Schichten anlegen », 363 ms sur 678 ms de calcul se passent dans
//  `readFromKarte` (data/backendFlag.js l.306-309) : `{ ...konfig }`, une copie
//  de 430 clés à CHAQUE appel, et les règles du plan (maPlanbar → strengFuer →
//  rollenSchalterAn …) la demandent des milliers de fois par rendu.
//   ① carte inchangée : le MÊME objet est rendu (aucune copie par appel) ;
//   ② nouvelle carte lue : un nouvel objet, au contenu de la nouvelle carte ;
//      l'ancien objet rendu n'a pas bougé ;
//   ③ l'objet rendu ne peut pas modifier la carte de l'app (gelé) ;
//   ④ sans carte : {} comme avant.
//  ROUGE SANS LE FIX : ① (deux objets différents).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFromKarte, schalterAn, _readFromFuerBank } from "../../data/backendFlag.js";

const karte = (n, extra = {}) => ({ ...Object.fromEntries(Array.from({ length: n }, (_, i) => ["schalter:bank_" + i, i % 2 ? "an" : "aus"])), ...extra });
afterEach(() => { _readFromFuerBank(null); });

describe("hotfix 15.11 · la carte read_from sans copie par appel", () => {
  it("① carte inchangée : le même objet à chaque appel, au bon contenu", () => {
    const k = karte(430, { "plan:bank": "an" });
    _readFromFuerBank(k);
    const a = readFromKarte(), b = readFromKarte();
    expect(a).toBe(b);
    expect(a).toEqual(k);
    expect(a).not.toBe(k);   // toujours une copie de la carte de l'app, jamais la carte elle-même
    expect(schalterAn("plan:bank")).toBe(true);
  });

  it("② une nouvelle carte : un nouvel objet ; l'ancien rendu ne bouge pas", () => {
    _readFromFuerBank(karte(10, { "plan:bank": "an" }));
    const alt = readFromKarte();
    _readFromFuerBank(karte(10, { "plan:bank": "aus", "neu:bank": "ein" }));
    const neu = readFromKarte();
    expect(neu).not.toBe(alt);
    expect(neu["plan:bank"]).toBe("aus"); expect(neu["neu:bank"]).toBe("ein");
    expect(alt["plan:bank"]).toBe("an"); expect(alt["neu:bank"]).toBeUndefined();
    expect(readFromKarte()).toBe(neu);
  });

  it("③ l'objet rendu ne modifie pas la carte de l'app", () => {
    _readFromFuerBank(karte(10, { "plan:bank": "an" }));
    const k = readFromKarte();
    expect(Object.isFrozen(k)).toBe(true);
    expect(() => { k["plan:bank"] = "aus"; }).toThrow();
    expect(schalterAn("plan:bank")).toBe(true);
    expect(readFromKarte()["plan:bank"]).toBe("an");
  });

  it("④ sans carte : {}", () => {
    _readFromFuerBank(null);
    expect(readFromKarte()).toEqual({});
  });
});
