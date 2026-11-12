// ============================================================
//  07.10.2026 · Wortlaut 410 ④ — HELFER ET ARBEITER N'ENTRENT JAMAIS DANS LE
//  LEISTUNGSNACHWEIS.
//
//  « dans le leistungsnachweis la fonction Helfer ( correspondant a arbeiter
//  (arb) ne doit jamais entrer ou etre note...le mitarbeiter qui est arbeiter
//  ou helfer ne doit pas sortir dansle leistungsnachweis..son payement est
//  deja pauschal et n est plus taxer.. » (le propriétaire, 07.10.2026).
//
//  Ce que ce banc défend : la règle se juge sur le CODE (200, 225), pas sur un
//  libellé ; elle l'emporte sur la lettre posée à la main ; la ligne exclue ne
//  bloque rien et ne réclame rien ; les autres fonctions entrent comme avant ;
//  la marque de la maison ne porte aucun chiffre. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { lnwZeile, lnwZeilen, HELFER_CODES, HELFER_MARKE } from "../lnw.js";
import { FUNKTIONS_KATALOG } from "../funktionen.js";

const KUNDE = { name: "Musterbahn", lnwTyp: "infrago", rollenCodes: null };
const einsatz = (funktion, extra = {}) => ({
  id: `e-${funktion}`, sid: `s-${funktion}`, datum: "2026-10-05", name: "Malik Probe",
  funktion, von: "07:00", bis: "15:00", status: "", ...extra,
});

describe("Wortlaut 410 ④ · Arbeiter et Helfer hors du Leistungsnachweis", () => {
  it("les codes exclus sont ceux du catalogue pour Arbeiter et Arbeiter Weiche", () => {
    // 21.10.2026, Wortlaut 552 : le sigle du 200 est devenu HELFER, le code reste.
    const arb = FUNKTIONS_KATALOG.filter((f) => /^(ARB|HELFER)/.test(f.kuerzel)).map((f) => f.code);
    expect([...HELFER_CODES].sort()).toEqual(arb.sort());
    expect(HELFER_MARKE).not.toMatch(/\d/);
  });

  it("« 200 ARB » n'entre pas : aufnehmen faux, rien à compléter, rien de bloqué, la marque de la maison", () => {
    const r = lnwZeile(einsatz("200 ARB"), { kunde: KUNDE });
    expect(r.zeile.aufnehmen).toBe(false);
    expect(r.zeile.helfer).toBe(true);
    expect(r.zeile.marke).toBe(HELFER_MARKE);
    expect(r.offen).toEqual([]);
    expect(r.blockiert).toBe(false);
  });

  it("la règle lit le CODE : « ARB », « Arbeiter », « 225 ARB W » sont tous exclus", () => {
    for (const f of ["ARB", "Arbeiter", "225 ARB W", "arb w"]) {
      expect(lnwZeile(einsatz(f), { kunde: KUNDE }).zeile.aufnehmen, f).toBe(false);
    }
  });

  it("une lettre posée à la main sur la Schicht ne rouvre pas la porte : « jamais » est le mot", () => {
    const r = lnwZeile(einsatz("200 ARB", { lnwBuchstabe: "H" }), { kunde: KUNDE });
    expect(r.zeile.aufnehmen).toBe(false);
  });

  it("les autres fonctions entrent comme avant", () => {
    for (const f of ["100 SI", "150 SA", "300 SAS", "400 ATWS BED"]) {
      const r = lnwZeile(einsatz(f), { kunde: KUNDE });
      expect(r.zeile.aufnehmen, f).toBe(true);
      expect(r.zeile.helfer).toBeUndefined();
    }
  });

  it("dans la feuille d'un jour, l'Arbeiter disparaît et la Sakra garde sa ligne", () => {
    const tag = [einsatz("150 SA", { id: "e-sa", name: "Anna Beispiel" }), einsatz("200 ARB", { id: "e-arb", name: "Malik Probe" })];
    const r = lnwZeilen(tag, { kunde: KUNDE });
    const nurSakra = lnwZeilen([tag[0]], { kunde: KUNDE });
    expect(r.zeilen.map((z) => z.name)).toEqual(["Anna Beispiel"]);
    // L'Arbeiter n'ajoute ni blocage ni manque : la feuille est exactement
    // celle qu'elle serait sans lui (ce qui bloque la Sakra, s'il y a lieu,
    // tient à SON code, pas à lui).
    expect(r.blockiert).toBe(nurSakra.blockiert);
    expect(r.offen.map((o) => o.feld)).toEqual(nurSakra.offen.map((o) => o.feld));
    expect(r.offen.filter((o) => /Malik/.test(o.label))).toEqual([]);
  });
});
