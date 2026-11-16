// ============================================================
//  A tlca (09.11.2026, tri des « refus attendu, ok obtenu ») :
//  projekteRepository.nachtragStatus(id, status, akteur, notiz, { istGf }) est
//  POSITIONNELLE. Jouée en « objet », elle recevait l'eingabe en `id` et un
//  `status` vide → « Unbekannter Status » sur tous ses essais (10 FAIL). Et la
//  phrase « <id du Nachtrag N-001 du projet …> » se résolvait dans la liste des
//  PROJETS (l'id d'un projet), pas dans celle des Nachträge.
//  ① l'appel est positionnel ; ② la phrase brute → le Nachtrag N-xxx de CE
//  projet ; ③ un geste sans id ni status est injouable, sans Nachtrag : monde.
//  Mutant : l'adaptateur retiré → ① ROUGE (aucun AUFRUFER pour la porte).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { AUFRUFER } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";
import { sSet, setGlobalDemo } from "../../lib/storage.js";

const A = () => AUFRUFER["projekteRepository.nachtragStatus"];
const SATZ = "<id du Nachtrag N-001 du projet VT2609-B03 LAUF 4 Nachträge, rendu par projekteRepository.nachtragErfassen>";

describe("banc · l'appel de nachtragStatus", () => {
  beforeAll(async () => {
    setGlobalDemo(false);
    await sSet("state:projekte", [{ id: "p-a", name: "VT2609-B03 LAUF 4 Nachträge" }, { id: "p-b", name: "Autre projet" }]);
    await sSet("state:nachtraege", [
      { id: "n-b1", projektId: "p-b", nr: "N-001", status: "erfasst" },
      { id: "n-a1", projektId: "p-a", nr: "N-001", status: "erfasst" },
      { id: "n-a2", projektId: "p-a", nr: "N-002", status: "erfasst" },
    ]);
  });
  it("① positionnel : (id, status, akteur, notiz, optionen)", async () => {
    expect(typeof A()).toBe("function");
    const r = await A()({ id: "n-a2", status: "pruefung", akteur: "Ruben Alt", notiz: "n", optionen: { istGf: false } }, { akteur: {} });
    expect(r.args).toEqual(["n-a2", "pruefung", "Ruben Alt", "n", { istGf: false }]);
  });
  it("② la phrase brute du geste vise le Nachtrag N-001 du projet nommé (pas l'id d'un projet)", async () => {
    const r = await A()({ id: "p-a", status: "pruefung" }, { akteur: { name: "Ruben Alt" }, geste: { eingabe: { id: SATZ } } });
    expect(r.args[0]).toBe("n-a1");
    expect(r.args[2]).toBe("Ruben Alt");
    expect(r.aufgeloest).toMatch(/N-001 du projet « VT2609-B03 LAUF 4 Nachträge »/);
  });
  it("③ sans id ni status : injouable ; un N-009 absent : monde", async () => {
    expect((await A()({ status: "pruefung" }, {})).unspielbar).toMatch(/« id »/);
    expect((await A()({ id: "n-a1" }, {})).unspielbar).toMatch(/« status »/);
    const m = await A()({ id: "x", status: "pruefung" }, { geste: { eingabe: { id: "<id du Nachtrag N-009 du projet VT2609-B03 LAUF 4 Nachträge>" } } });
    expect(m.monde).toMatch(/N-009/);
  });
});
