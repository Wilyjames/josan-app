// A3-app-T3-02 (audit métier, 13.11) — « Duplizieren » D'UN KASTEN ÉCRIT DANS UN MOIS CLOS.
// Wochenplan › Kasten ouvert › bouton copie (kasten.duplizieren) › « Duplizieren ».
// La copie retombe sur les MÊMES jours, garde l'heure et les noms (ceux que la porte laisse passer) :
// des Schichten neuves dans un mois déjà payé. addB / addForDay / setTitle / setAddr / delB / delSchicht
// demandent tous le mois (wocheSperrt, monatSperrt, kastenSperrt, planMonatsStopp) ; dupB, non.
// La garde serveur T14 est AUS par défaut. Rouge sur ee18 ; vert quand dupB demande le mois.
import { describe, it, expect } from "vitest";
import { quelle } from "../../_quelle.js";

function koerper(start, ende) {
  const src = quelle();
  const a = src.indexOf(start);
  expect(a, start).toBeGreaterThan(0);
  const b = src.indexOf(ende, a);
  expect(b, ende).toBeGreaterThan(a);
  return src.slice(a, b);
}

describe("A3-app-T3-02 · dupB respecte le mois clos", () => {
  it("dupB demande kastenSperrt/wocheSperrt/monatSperrt/planMonatsStopp", () => {
    const k = koerper("const dupB=async(bi)=>{", "  const delB=async(bi,{nurZeile=false}={})=>{");
    expect(k).toContain("duplikatAnlegen(");
    expect(/kastenSperrt\(|wocheSperrt\(|monatSperrt\(|kastenUrteil\(|planMonatsStopp\(/.test(k),
      "« Duplizieren » ne doit pas créer de Schichten dans un mois clôturé").toBe(true);
  });
});
