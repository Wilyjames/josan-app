// ============================================================
//  A.l-p028 (11.11.2026) — rejoué de a/rev-lib-1111 (mod-lib T5, 6d12f7208),
//  partie fehlerKlartext seulement.
//
//  FAUTE : `\b` ne voit pas une lettre accentuée comme lettre de mot. Un
//  texte RAISE français qui commence ou finit par « é » (« clé non admise »,
//  « écriture refusé », « accès non autorisé », « clé déjà prise ») n'était
//  pas reconnu comme français et sortait tel quel à l'écran.
//  ATTENDU : une phrase allemande de la maison ; un texte allemand reste
//  inchangé (« Lektüre » n'est pas « lecture »).
// ============================================================
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

describe("T5 · aucun message français ne sort à l'écran", () => {
  for (const roh of ["entfernen : clé non admise state:foo", "écriture refusé", "accès non autorisé", "clé déjà prise"])
    it(`« ${roh} » est traduit`, () => {
      const t = fehlerKlartext(roh);
      expect(t).not.toBe(roh);
      expect(t).not.toMatch(/clé|écriture|refusé|autorisé|déjà|state:/);
    });
  it("témoin : un message allemand reste tel quel", () => {
    expect(fehlerKlartext("Bitte zuerst die Uhrzeit eintragen")).toBe("Bitte zuerst die Uhrzeit eintragen");
    expect(fehlerKlartext("Die Lektüre ist Pflicht")).toBe("Die Lektüre ist Pflicht");
  });
});
