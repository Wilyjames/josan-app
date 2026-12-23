// S2-HANDELN (23.12.2026) — RelaisVoll : éteint, rien ; allumé, il dit toujours quelque chose (pas lu, vide, une question). Noms inventés.
import { it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RelaisVoll from "../../modules/smart/components/RelaisVoll.jsx";

it("éteint : rien ; pas lu, vide et nourri : chacun son texte", () => {
  const m = (r) => renderToStaticMarkup(<RelaisVoll r={r} />);
  expect(m(undefined)).toBe("");
  expect(m(null)).toContain("nicht gelesen");
  expect(m({ wartet: [], meine: [] })).toContain("Keine Frage wartet auf dich.");
  const voll = m({ wartet: [{ id: "r1", frage: "Welche Adresse hat Hanau?", von_name: "Eva Einsatz", von_profil: "einsatzleiter", angelegt_am: "2026-12-23T08:00:00Z", fakten: ["Woche: KW 52"] }], meine: [] });
  for (const w of ["Welche Adresse hat Hanau?", "Eva Einsatz", "Woche: KW 52", "Antwort senden"]) expect(voll).toContain(w);
});
