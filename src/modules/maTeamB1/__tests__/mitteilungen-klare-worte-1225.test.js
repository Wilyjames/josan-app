// MA-TELEFON 25.12 — la liste « Mitteilungen » dit les mêmes mots clairs que la cloche (notifications/klareWorte1225.js, MA-3) ; genre et but ne changent pas.
import { expect, it } from "vitest";
import { mitteilungsZeilen } from "../chatsZeilen.js";
it("le titre clair, le genre d'origine ; un texte inconnu reste mot pour mot", () => {
  const [a, b] = mitteilungsZeilen([{ id: "1", typ: "tankbeleg_mahnung", titel: "Tankbeleg fehlt", text: "x" }, { id: "2", typ: "y", titel: "Etwas Neues", text: "Ein Satz." }], new Date("2026-12-25T08:00:00Z"));
  expect(a).toMatchObject({ titel: "Dein Tankbeleg fehlt", typ: "tankbeleg_mahnung", nid: "1" }); expect(b).toMatchObject({ titel: "Etwas Neues", vorschau: "Ein Satz." });
});
