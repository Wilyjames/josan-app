// P074-F2 (part App.jsx) — « Zustand bei Rückgabe: beschaedigt / unvollstaendig » s'affichait brut.
// Attendu : « beschädigt », « unvollständig » (zustandWort, module material).
import { describe, it, expect } from "vitest";
import { zeile, jsxAusfuehren } from "./_app.js";
import { zustandWort } from "../../modules/material/baustelleArtikelweise.js";

const z = zeile("{v.zustand?<b>{tt(");
const a = z.indexOf("{v.zustand?<b>");
const STUECK = z.slice(a + 1, z.indexOf(":null}", a) + 5);
const wort = (zustand) => jsxAusfuehren(STUECK, { v: { zustand }, tt: (x) => x, zustandWort }).then((el) => (el ? el.kinder.flat().join("") : null));

describe("LOT C · P074-F2 — l'état d'un retour se lit en allemand", () => {
  it("beschaedigt → beschädigt ; unvollstaendig → unvollständig", async () => {
    expect(await wort("beschaedigt")).toBe("beschädigt");
    expect(await wort("unvollstaendig")).toBe("unvollständig");
  });
  it("un mot déjà lisible reste ; sans état : rien", async () => {
    expect(await wort("defekt")).toBe("defekt");
    expect(await wort("einsatzbereit")).toBe(zustandWort("einsatzbereit"));
    expect(await wort("")).toBe(null);
  });
});
