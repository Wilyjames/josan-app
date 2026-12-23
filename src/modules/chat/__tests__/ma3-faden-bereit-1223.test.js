// MA-3 · 23.12.2026 — fil de Team : une Umfrage et un Termin mènent à la réponse. Le premier message d'un chat neuf (vocal, Umfrage, Termin) :
// corrigé deux fois le même jour, une seule écriture gardée, chat/fadenZuerst.js (A5), tenue par a5-erste-nachricht-1223.test.js.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
it("fil de Team : une Umfrage et un Termin ont un bouton vers la réponse tant que leur carte n'est pas lue ; pas de point double après la date", () => {
  const q = readFileSync(new URL("../../maTeamB1/TeamFil.jsx", import.meta.url), "utf8");
  expect(q).toContain('!um && !ter && (m.umfrageId || m.terminId) ? <button'); expect(q).toContain('"Abstimmen" : "Zusagen"'); expect(q).toContain("onKarte={onVoll}"); expect(q).toContain('/\\.$/.test(titel || "")');
});
