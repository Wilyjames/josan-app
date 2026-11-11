// AUDIT 1111 · aup-uk-01 — Un bail clos (Beendet / Storniert) rend la main au loyer
// de la FICHE (`kostenMonat`), qui court alors sans terme.
// logic.js vertragsZeitraum (écarte Beendet/Storniert → repli fiche sans
// vertragsEnde) puis monatsKostenAm (repli `u.kostenMonat`).
// Une maison créée par U4 garde `kostenMonat` sur sa fiche (anlegenMitVertrag).
import { describe, it, expect } from "vitest";
import { sollKostenMonat } from "../../modules/unterkunft/logic.js";

const haus = (kosten, beginn) => ({ id: "u1", name: "Haus Test", plaetze: 4, kostenMonat: kosten,
  vertragsBeginn: beginn, vertragsEnde: "", belegungen: [], zahlungen: [] });

describe("aup-uk-01 · après la fin du bail, la maison ne coûte plus rien", () => {
  it("bail Beendet au 27.10 : le Soll de novembre vaut 0", () => {
    const v = { id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "2026-10-27", betrag: 1000, status: "Beendet" };
    expect(sollKostenMonat(haus(1000, "2026-01-01"), [v], "2026-11")).toBe(0);
  });
  it("bail Storniert avant son début : le Soll de décembre vaut 0", () => {
    const v = { id: "v2", unterkunftId: "u1", von: "2026-12-01", bis: "2027-05-31", betrag: 900, status: "Storniert" };
    expect(sollKostenMonat(haus(900, "2026-12-01"), [v], "2026-12")).toBe(0);
  });
});
