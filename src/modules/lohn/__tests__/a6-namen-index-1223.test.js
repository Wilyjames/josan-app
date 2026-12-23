// A6 (23.12.2026) — fichenMitNamen lit un index : les mêmes ids qu'avec la recherche d'hier, aussi quand la liste change sur place.
import { describe, expect, it } from "vitest";
import { fichenMitNamen } from "../lohnGruppeMaId.js";
import { clean, gleicherName } from "../../../lib/format.js";

const gestern = (sd, name) => {   // die Suche bis 23.12.2026, Wort für Wort
  const S = sd || {}, lebende = Array.isArray(S.mitarbeiter) ? S.mitarbeiter : [], reg = S.austritte && typeof S.austritte === "object" ? S.austritte : {};
  const l = lebende.filter((m) => m && m.name && gleicherName(m.name, name)).map((m) => clean(m.id) || "");
  if (l.length) return l;
  return Object.entries(reg).filter(([, e]) => e && e.datum && e.name && gleicherName(e.name, name)).map(([id]) => id);
};
const NAMEN = ["Emil Probe", "emil probe", " Emil  Probe ", "Ida Übung", "IDA ÜBUNG", "Jaro", "", null, undefined, 0, "Weg Gegangen"];
let z = 7; const zufall = (n) => (z = (z * 1103515245 + 12345) % 2147483648) % n;

describe("fichenMitNamen", () => {
  it("2 000 listes au hasard, homonymes, fiches vides et départs : la même réponse, dans le même ordre", () => {
    for (let i = 0; i < 2000; i++) {
      const mitarbeiter = Array.from({ length: zufall(8) }, (_, k) => (zufall(9) ? { id: zufall(7) ? `m${k}` : null, name: NAMEN[zufall(NAMEN.length)] } : null));
      const sd = zufall(20) ? { mitarbeiter, austritte: { x1: { datum: "2026-05-01", name: "Weg gegangen" }, x2: { name: "Jaro" }, x3: { datum: "2026-06-01", name: "Jaro" } } } : zufall(2) ? null : {};
      for (const n of NAMEN) expect(fichenMitNamen(sd, n)).toEqual(gestern(sd, n));
    }
  });
  it("une liste changée sur place se relit : fiche ajoutée, retirée, renommée, id changé", () => {
    const sd = { mitarbeiter: [{ id: "a", name: "Emil" }, { id: "b", name: "Ida" }] }; expect(fichenMitNamen(sd, "emil")).toEqual(["a"]);
    sd.mitarbeiter.push({ id: "c", name: "EMIL" }); expect(fichenMitNamen(sd, "emil")).toEqual(["a", "c"]);
    sd.mitarbeiter[1].name = "Emil"; expect(fichenMitNamen(sd, "emil")).toEqual(["a", "b", "c"]);
    sd.mitarbeiter[0].id = "z"; sd.mitarbeiter.pop(); expect(fichenMitNamen(sd, "emil")).toEqual(["z", "b"]);
    fichenMitNamen(sd, "emil").push("fremd"); expect(fichenMitNamen(sd, "emil")).toEqual(["z", "b"]);
  });
});
