// ============================================================
//  AUDIT 3e tour (M1.a3-lib, groupe g1) — BEDARFSPROGNOSE.
//
//  FAUTE : le « Bestätigter Bedarf » ne compte que les lignes du Wochenplan
//  qui portent DÉJÀ un nom. Une ligne posée avec sa fonction mais sans
//  personne (le « trou de fonction » que planungsVorschlaege.js appelle « le
//  plus urgent ») ne demande personne : `weekEinsaetze` (woche.js) saute les
//  cellules sans nom, et bedarfsprognose.js:191 ne lit que lui. Comme chaque
//  personne déjà placée compte dans la capacité, le déficit d'une semaine
//  sous-pourvue reste à zéro.
//
//  Monde inventé : un Kasten, deux lignes BÜP sur un jour, une seule pourvue.
//  ATTENDU : besoin 2, capacité 1, déficit 1. Ce banc est ROUGE aujourd'hui.
// ============================================================
import { describe, it, expect } from "vitest";
import { bedarfsprognose } from "../../../lib/bedarfsprognose.js";

const MONTAG = "2026-10-12T00:00:00.000Z";
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "",
  ap: "", tp: "", hinweis: "", status: "" });
const zeile = (d, funktion, name) => {
  const perDay = Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: "" };
  return { perDay };
};
function woche() {
  const days = Array(7).fill(null).map(() => leerTag());
  days[0] = { ...days[0], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  return {
    tag: "12.10-18.10.26", monday: MONTAG,
    blocks: [{ addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), days, mat: [],
      pers: [zeile(0, "325 BÜP", "A. Muster"), zeile(0, "325 BÜP", "")] }],
  };
}

describe("g1 · Bedarfsprognose — une ligne ouverte est un besoin", () => {
  it("deux BÜP posés au plan, un seul pourvu : déficit 1", () => {
    const p = bedarfsprognose({
      weeks: [woche()],
      sd: { mitarbeiter: [{ id: "m-a", name: "A. Muster" }] },
      verf: {}, antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
      qualis: [{ id: "q-a", maId: "m-a", name: "BÜP-Prüfung", ablauf: "2027-06-30" }],
      projekte: [], jetzt: "2026-10-12T06:00:00.000Z", horizontKW: 1,
    });
    const z = p.zeilen.find((x) => x.funktion === "325");
    expect(z, "la ligne BÜP de la KW 42").toBeTruthy();
    expect(z.kapazitaet).toBe(1);
    expect(z.bedarf, "la ligne posée sans nom demande un BÜP").toBe(2);
    expect(z.defizit, "un BÜP manque").toBe(1);
  });
});
