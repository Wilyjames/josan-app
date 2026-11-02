//  S053-1 (MEDIUM) — un champ obligatoire EFFACE ne bloquait plus la sortie.
//
//  `feldSetzen` retirait le champ de la liste « zu ergaenzen » QUELLE QUE SOIT
//  la valeur, `null` et la chaine vide comprises. Or `dokumentFeld` ne lit
//  qu'une valeur non vide : le champ redevenait INCONNU pour tout le monde, et
//  il sortait pourtant de la seule liste que lit `offenePflicht`. Un champ
//  obligatoire efface ne bloquait donc plus le passage a GESENDET — un faux
//  vert exactement de la forme que le damier du Nachweis avait deja coutee.
import { describe, it, expect } from "vitest";
import {
  feldSetzen, offenePflicht, offeneErgaenzungen, dokumentFeld, feldText, ZU_ERGAENZEN_TEXT,
} from "../../../lib/dokument/objekt.js";

const dok = () => ({
  id: "d-1", wurzel: "d-1", version: 1, vorlage: "ln", vorlageVersion: "1", zustand: "Entwurf",
  felder: {},
  zuErgaenzen: [
    { feld: "anr", label: "A-Nummer", pflicht: true, grund: "aus dem Plan" },
    { feld: "notiz", label: "Notiz", pflicht: false, grund: "" },
  ],
});
const setze = (d, wert) => {
  const r = feldSetzen(d, "anr", wert, "befund", "hand");
  expect(r.refus).toBeUndefined();
  return r.dokument;
};

describe("S053-1 — un champ vide n'est pas un champ renseigne", () => {
  it("renseigne, il sort de la liste", () => {
    const d = setze(dok(), "A-MUSTER-40");
    expect(offenePflicht(d)).toEqual([]);
    expect(dokumentFeld(d, "anr").wert).toBe("A-MUSTER-40");
  });

  it("pose a null, il RESTE dans la liste et bloque toujours", () => {
    const d = setze(dok(), null);
    expect(dokumentFeld(d, "anr").bekannt).toBe(false);
    expect(feldText(d, "anr")).toBe(ZU_ERGAENZEN_TEXT);
    expect(offenePflicht(d).map((z) => z.feld)).toEqual(["anr"]);
  });

  it("pose a la chaine vide, de meme", () => {
    const d = setze(dok(), "");
    expect(dokumentFeld(d, "anr").bekannt).toBe(false);
    expect(offenePflicht(d).map((z) => z.feld)).toEqual(["anr"]);
  });

  it("pose a des espaces, de meme : la maison ne lit pas un blanc comme une valeur", () => {
    const d = setze(dok(), "   ");
    expect(dokumentFeld(d, "anr").bekannt).toBe(false);
    expect(offenePflicht(d).map((z) => z.feld)).toEqual(["anr"]);
  });

  it("le champ facultatif n'est pas touche, ni dans un sens ni dans l'autre", () => {
    expect(offeneErgaenzungen(setze(dok(), null)).map((z) => z.feld).sort()).toEqual(["anr", "notiz"]);
    expect(offeneErgaenzungen(setze(dok(), "A-1")).map((z) => z.feld)).toEqual(["notiz"]);
  });

  it("un zero est une VALEUR, pas un vide", () => {
    const d = setze(dok(), 0);
    expect(dokumentFeld(d, "anr").wert).toBe(0);
    expect(offenePflicht(d)).toEqual([]);
  });
});
