// P081-1 — « + Material » dans un Kasten : la Materialwirtschaft se notifiait elle-même
// (« Material wurde vom Einsatzleiter geplant »). Attendu : aucun avis quand elle est l'auteur.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { materialGeplantNotif } from "../../modules/notifications/ereignisse.js";   // u-app1 : la garde compare le destinataire de l avis au profil (rollen-inventar-wache : pas de nom de rôle)

const code = zeile('&&f==="name"&&clean(v)){const m=week.blocks[bi]&&week.blocks[bi].mat[mi];meldeMaterial(');
function setMatMeldet({ drole, f = "name", v = "Kegel" }) {
  const rufe = [];
  ausfuehren(code, { materialGeplantNotif, kannMaterial: true, drole, f, v, bi: 0, mi: 0, clean: (s) => String(s || "").trim(),
    week: { blocks: [{ mat: [{ tag: 2 }] }] }, meldeMaterial: (bi, d) => rufe.push([bi, d]) });
  return rufe;
}
describe("LOT C · P081-1 — l'avis « Material geplant » ne sonne pas chez son auteur", () => {
  it("la Materialwirtschaft saisit un article : aucun avis", () => {
    expect(setMatMeldet({ drole: "material" })).toEqual([]);
  });
  it("un autre profil qui écrit le matériel : l'avis part, avec le jour de la ligne (inchangé)", () => {
    expect(setMatMeldet({ drole: "einsatzleiter" })).toEqual([[0, 2]]);
    expect(setMatMeldet({ drole: "master" })).toEqual([[0, 2]]);
  });
  it("un autre champ que le nom, ou un nom vide : aucun avis (inchangé)", () => {
    expect(setMatMeldet({ drole: "einsatzleiter", f: "menge", v: "5" })).toEqual([]);
    expect(setMatMeldet({ drole: "einsatzleiter", v: "  " })).toEqual([]);
  });
});
