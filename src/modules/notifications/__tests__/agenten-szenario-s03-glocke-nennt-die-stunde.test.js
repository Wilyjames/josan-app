// ============================================================
//  S03 — « Der Kasten, der sich nach der Bestaetigung bewegt » (05.09.2026)
//
//  Le terrain : mardi 08.09 16:42, Nadine change la Schicht du jeudi de
//  06:00–16:00 à 13:00–23:00. Quatre hommes étaient déjà confirmés.
//  Impact attendu, ligne `Notifications` : « 4 cloches "erneut bestätigen" —
//  TEXTE QUI DIT LE FAIT : ancienne heure → nouvelle heure ».
//  Signature d'échec, nommée par le scénario : « une cloche qui dit "Schicht
//  geändert" sans dire quelle heure ».
//
//  C'était le texte envoyé, mot pour mot : « Zeit/Ort/Datum wurde geändert ».
//  Trois champs sous un seul mot, aucune valeur. L'homme dont le train de
//  05:00 ne sert plus ne pouvait pas l'apprendre de sa cloche.
//
//  Les morceaux suivent la règle du n°163 (`textAusTeilen`) : les MOTS se
//  traduisent chez le lecteur, les VALEURS se recopient. Marek lit en
//  polonais, Hasan en turc — et les deux voient les mêmes chiffres.
// ============================================================
import { describe, it, expect } from "vitest";
import { schichtAenderungNotif, textAusTeilen } from "../ereignisse.js";

const ZIEL = { wi: 1, weekTag: "07.09-13.09.26", block: 0, tag: 3 };
const AENDERUNG = { feld: "uhrzeit", alt: "06:00-16:00", neu: "13:00-23:00" };

describe("S03 · la cloche dit QUELLE heure", () => {
  it("① ⭐ le texte porte l'ancienne heure ET la nouvelle", () => {
    const n = schichtAenderungNotif("p-kette-voll", "BS-KETTE-NORD", ZIEL, AENDERUNG);
    expect(n.text).toContain("06:00-16:00");
    expect(n.text).toContain("13:00-23:00");
    expect(n.text, "l'ordre du fait : d'où l'on vient → où l'on va")
      .toMatch(/06:00-16:00\s*→\s*13:00-23:00/);
  });

  it("② ⭐ …et il ne se rabat plus sur les trois champs sous un mot", () => {
    const n = schichtAenderungNotif("p-kette-voll", "BS-KETTE-NORD", ZIEL, AENDERUNG);
    expect(n.text).not.toContain("Zeit/Ort/Datum");
  });

  it("③ ⭐ le lecteur turc voit son mot et les MÊMES chiffres (n°163)", () => {
    const n = schichtAenderungNotif("p-kette-gering36", "BS-KETTE-NORD", ZIEL, AENDERUNG);
    const tr = (s) => (s === "Uhrzeit" ? "Saat"
      : s === "bitte diesen Tag erneut bestätigen." ? "lütfen bu günü tekrar onaylayın." : s);
    const lu = textAusTeilen(n.textTeile, tr);
    expect(lu).toContain("Saat");
    expect(lu, "le chantier ne se traduit jamais").toContain("BS-KETTE-NORD");
    expect(lu).toContain("06:00-16:00 → 13:00-23:00");
    expect(lu).toContain("lütfen bu günü tekrar onaylayın.");
    expect(lu, "aucun mot allemand ne reste chez le lecteur turc")
      .not.toContain("Uhrzeit");
  });

  it("④ le Treffpunkt a son mot à lui — `tp` n'est pas une heure", () => {
    const n = schichtAenderungNotif("x", "BS-KETTE-NORD", ZIEL,
      { feld: "tp", alt: "Bahnhof Linden", neu: "UK-KETTE-01" });
    expect(n.text).toContain("Treffpunkt");
    expect(n.text).toContain("Bahnhof Linden → UK-KETTE-01");
    expect(n.textTeile.some((p) => p.t === "Treffpunkt")).toBe(true);
  });

  it("⑤ une première saisie (rien → 13:00-23:00) se dit quand même", () => {
    const n = schichtAenderungNotif("x", "BS-KETTE-NORD", ZIEL,
      { feld: "uhrzeit", alt: "", neu: "13:00-23:00" });
    expect(n.text).toMatch(/—\s*→\s*13:00-23:00/);
  });

  it("⑥ ⭐ SANS ce qui a bougé, l'ancienne phrase reste — on n'invente pas", () => {
    // Un appelant qui ne sait pas ce qui a changé ne doit pas se mettre à le
    // deviner : « Uhrzeit : — → — » serait un fait fabriqué.
    for (const a of [undefined, null, {}, { feld: "uhrzeit" }, { alt: "06:00-16:00" },
      { feld: "farbe", alt: "a", neu: "b" }]) {
      const n = schichtAenderungNotif("x", "BS-KETTE-NORD", ZIEL, a);
      expect(n.text, JSON.stringify(a)).toBe(
        "BS-KETTE-NORD — Zeit/Ort/Datum wurde geändert. Bitte erneut bestätigen.");
    }
  });

  it("⑦ le reste du payload ne bouge pas : ciblage, priorité, titre", () => {
    const n = schichtAenderungNotif("p-kette-voll", "BS-KETTE-NORD", ZIEL, AENDERUNG);
    expect(n).toMatchObject({ an: "ma:p-kette-voll", typ: "schicht_aenderung",
      prioritaet: "kritisch", titel: "Schicht geändert — neu bestätigen",
      ziel: { tab: "plan", weekTag: "07.09-13.09.26", block: 0, tag: 3 } });
  });

  it("⑧ un chantier sans nom ne casse rien", () => {
    const n = schichtAenderungNotif("x", "", ZIEL, AENDERUNG);
    expect(n.text.startsWith("—")).toBe(true);
    expect(textAusTeilen(n.textTeile, (s) => s)).toContain("06:00-16:00 → 13:00-23:00");
  });
});
