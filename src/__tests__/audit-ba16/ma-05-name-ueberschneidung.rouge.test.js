// ============================================================
//  AUDIT MÉTIER ba-16 (12.11.2026) — FAUTE-MA-05, banc ROUGE, aucun correctif.
//  « Même personne » a deux définitions : gleicherName (lib/format.js:105, celle de
//  la liste du MA, via clean = espaces intérieurs réduits) et la comparaison nue
//  trim().toLowerCase() de abwesenheitUeberschneidung (logic.js:675/683) et de
//  zurueckziehen (repository.js:217-218). Un nom saisi avec un double espace :
//  la liste du MA montre la demande comme la sienne, mais le chevauchement ne
//  la voit pas (deux Urlaub sur les mêmes jours), et le retrait répond « gehört nicht dir ».
//  CORRIGÉ (m1/fix-ma05-1112), sans interrupteur : les deux portes prennent namensSchluessel
//  (= gleicherName). Pour un nom d'aujourd'hui SANS espace multiple, résultat identique
//  (preuve ci-dessous) : aucun refus nouveau hors du cas fautif.
//  Pur JS, noms inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { gleicherName } from "../../lib/format.js";
import { abwesenheitUeberschneidung } from "../../modules/abwesenheit/logic.js";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../modules/abwesenheit/repository.js";

const ALT = { id: "a1", typ: "urlaub", name: "P-Audit  Anna", status: "genehmigt", von: "2026-12-01", bis: "2026-12-05" };
describe("FAUTE-MA-05 · le chevauchement juge la personne comme la liste du MA", () => {
  it("la liste dit « même personne »", () => { expect(gleicherName(ALT.name, "P-Audit Anna")).toBe(true); });
  it("le chevauchement doit voir l'Urlaub accordé (aujourd'hui : null, la 2e demande passe)", () => {
    expect(abwesenheitUeberschneidung([ALT], { typ: "urlaub", name: "P-Audit Anna", von: "2026-12-02", bis: "2026-12-03" })).not.toBeNull();
  });
  it("noms d'aujourd'hui (un espace, casse, bords) : verdict identique à l'ancienne règle trim().toLowerCase()", () => {
    const alt = (liste, neu) => { const w = String(neu.name).trim().toLowerCase(); return liste.filter((a) => String(a.name).trim().toLowerCase() === w); };
    const namen = ["P-Audit Anna", "p-audit anna", " P-Audit Anna ", "P-Audit Bert", "Ünal Çelik", "Anna-Lena Probe", "X"];
    for (const a of namen) for (const b of namen) {
      const liste = [{ ...ALT, name: a }];
      const neu = { typ: "urlaub", name: b, von: "2026-12-02", bis: "2026-12-03" };
      expect(!!abwesenheitUeberschneidung(liste, neu), `${a} / ${b}`).toBe(alt(liste, neu).length > 0);
    }
  });
  it("le retrait par le MA : sa demande à double espace est la sienne (aujourd'hui : « fremd »)", async () => {
    setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k];
    await sSet(ABWESENHEIT_KEY, [{ id: "z1", typ: "urlaub", name: "P-Audit  Anna", status: "eingereicht", von: "2026-12-01", bis: "2026-12-02" }]);
    const schreibe = async (l) => { await sSet(ABWESENHEIT_KEY, l); return true; };
    const r = await abwesenheitTor.zurueckziehen({ id: "z1", wer: "P-Audit Anna", grund: "doch nicht", schalter: true, schreibe });
    expect(r.fremd).toBe(false);
    expect(r.ok).toBe(true);
    expect((await sGet(ABWESENHEIT_KEY, []))[0].status).toBe("storniert");
  });
});
