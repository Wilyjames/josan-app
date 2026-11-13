// A3-app-T5-01 (audit métier, 13.11) — UNE KRANKMELDUNG ACCORDÉE PAR « → genehmigen »
// NE REMET PAS LES IST À « offen ».
// Anträge › groupe « Abgelehnt » › Krankmeldung › « → genehmigen ». Le bouton principal
// (groupes Offen / In Prüfung / Rückfrage) passe par krankIstKonflikte + krankIstZuruecksetzen
// (AUD-D06-G2-009/-010) : les Ist déjà saisis ces jours-là repassent à « offen », sinon le jour
// est payé deux fois (Entgeltfortzahlung + Ist). Le lien « → genehmigen » des décisions déjà
// prises appelle setStatus(a.id,"genehmigt") directement : ni boîte des conséquences, ni remise
// des Ist. Rouge sur ee18 ; vert quand ce chemin passe par la même règle Krank.
import { describe, it, expect } from "vitest";
import { quelle } from "../../_quelle.js";

function genehmigenLink() {
  const src = quelle();
  const f = src.indexOf("function Antraege(");
  expect(f).toBeGreaterThan(0);
  const ende = src.indexOf("{tt(\"→ genehmigen\")}", f);
  expect(ende).toBeGreaterThan(f);
  const start = src.lastIndexOf("st!==\"genehmigt\"&&st!==\"storniert\"&&<button", ende);
  expect(start).toBeGreaterThan(f);
  return src.slice(start, ende);
}

describe("A3-app-T5-01 · « → genehmigen » d'une Krankmeldung = même règle Ist que « Bestätigen »", () => {
  it("le lien « → genehmigen » traite la Krankmeldung (krankIst…)", () => {
    const k = genehmigenLink();
    expect(/krankIst|krank/i.test(k), "« → genehmigen » doit remettre les Ist des jours malades à « offen » comme le bouton principal").toBe(true);
  });
});
