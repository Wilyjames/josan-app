// ============================================================
//  AUDIT plan-schicht · PS-04 (mineur, banc ROUGE sur a1f95e4a4)
//  L'effacement d'une rangée décale les clés de `conf2[..].schichten`, mais pas
//  `conf2[..].gedeckt.schluessel` (la liste de ce que « Ganze Woche » a couvert).
//  Le même défaut a été corrigé pour l'insertion d'un Kasten (S097-4,
//  repository.js bloeckeVerschieben) ; pas ici (lib/schichtSpeicher.js:62-100).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachZeilenLoeschungReindexieren } from "../../lib/schichtSpeicher.js";

const TAG = "09.11-15.11.26";
const conf2 = { [`${TAG}_udo probe`]: { ts: "2026-11-06T08:00:00.000Z",
  schichten: { "b0:t1:p1": { st: "bestaetigt", ts: "2026-11-06T08:00:00.000Z" } },
  gedeckt: { am: "2026-11-06T08:00:00.000Z", schluessel: ["b0:t1:p1", "b0:t2:p1"] } } };

describe("PS-04 · rangée effacée : la couverture §3.4 ne suit pas", () => {
  it("Udo passe de p1 à p0 : schichten ET gedeckt.schluessel sont décalés", () => {
    const r = nachZeilenLoeschungReindexieren({ weekTag: TAG, speicher: { "state:conf2": conf2 } }, 0, 0);
    const u = r.speicher["state:conf2"][`${TAG}_udo probe`];
    expect(Object.keys(u.schichten)).toEqual(["b0:t1:p0"]);           // vert : la clé suit
    expect(u.gedeckt.schluessel).toEqual(["b0:t1:p0", "b0:t2:p0"]);   // ROUGE : reste p1
  });
});

describe("PS-04 · la rangée effacée sort de la couverture", () => {
  it("Udo est la rangée effacée (p1) : ses clés sortent de schichten ET de gedeckt", () => {
    const r = nachZeilenLoeschungReindexieren({ weekTag: TAG, speicher: { "state:conf2": conf2 } }, 0, 1);
    const u = r.speicher["state:conf2"][`${TAG}_udo probe`];
    expect(Object.keys(u.schichten)).toEqual([]);
    expect(u.gedeckt.schluessel).toEqual([]);
    expect(r.geaendert).toEqual(["state:conf2"]);
  });
  it("une rangée au-dessus effacée (autre Kasten) : rien ne bouge", () => {
    const r = nachZeilenLoeschungReindexieren({ weekTag: TAG, speicher: { "state:conf2": conf2 } }, 1, 0);
    expect(r.speicher["state:conf2"][`${TAG}_udo probe`].gedeckt.schluessel).toEqual(["b0:t1:p1", "b0:t2:p1"]);
    expect(r.geaendert).toEqual([]);
  });
});
