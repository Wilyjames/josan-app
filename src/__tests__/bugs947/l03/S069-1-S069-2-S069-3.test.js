// BUGS-947 / L03 — S069-1, S069-2 et S069-3 (meme defaut, ligne 568)
//
// `const namen = eindeutig([...tg.map((d) => titel[d]), ...titel])` versait
// les titres de TOUS les jours du Kasten apres ceux des jours retenus. Quand
// les jours de la visite n avaient pas de nom, le nom d un AUTRE jour
// remplissait « Baustelle » sur la feuille de controle, au lieu que le manque
// soit signale a l inspecteur.
import { describe, it, expect } from "vitest";
import {
  kontrolleVorbereiten, UMFANG_SCHICHT, UMFANG_BESUCH,
} from "../../../lib/kontrolle.js";

const MONTAG = new Date(2026, 8, 28).toISOString();     // lundi 28.09.2026
const tag = (extra) => ({
  uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "",
  kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "", ...extra,
});
const leerePerson = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Un Kasten dont LUNDI porte un nom et MARDI non — mardi a bien une Schicht
 *  (horaire et Kunde), il n a simplement pas de titre. */
function welt() {
  return {
    tag: "P-KW40", monday: MONTAG,
    blocks: [{
      addr: "", rechnr: "",
      titles: ["P-Baustelle Nordfeld", "", "", "", "", "", ""],
      days: [
        tag({ uhrzeit: "07:00-15:30", kunde: "P-Kunde Musterbahn", anr: "A-9001", sid: "s1-s069-mo",
          z: { eigentum: { massnahme: "josan" } } }),
        tag({ uhrzeit: "07:00-15:30", kunde: "P-Kunde Musterbahn", anr: "A-9001", sid: "s1-s069-di",
          z: { eigentum: { massnahme: "josan" } } }),
        tag({}), tag({}), tag({}), tag({}), tag({}),
      ],
      pers: [leerePerson()],
      mat: [],
    }],
  };
}

const bereite = (tage, umfang) => kontrolleVorbereiten({
  week: welt(), bi: 0, tage, umfang, sd: { mitarbeiter: [] },
  akte: "AKTE-S069", vorbereitetVon: "P-Dispo Muster",
});

describe("S069-1/2/3 — le nom de la Baustelle vient des jours CHOISIS", () => {
  it("le jour qui porte un nom le garde", () => {
    const e = bereite([0], UMFANG_SCHICHT).entwurf;
    expect(e.felder.baustelle.wert).toBe("P-Baustelle Nordfeld");
  });

  it("un jour SANS nom ne vole pas celui du lundi : le manque est signale", () => {
    const e = bereite([1], UMFANG_SCHICHT).entwurf;
    // Le champ n entre pas dans `felder` : la maison n a pas la source.
    expect(e.felder.baustelle).toBeUndefined();
    // Et le manque est NOMME dans la liste a completer.
    expect(e.zuErgaenzen.some((m) => m.feld === "baustelle")).toBe(true);
  });

  it("une visite sur deux jours dont un seul porte un nom garde CE nom", () => {
    const e = bereite([0, 1], UMFANG_BESUCH).entwurf;
    expect(e.felder.baustelle.wert).toBe("P-Baustelle Nordfeld");
  });
});
