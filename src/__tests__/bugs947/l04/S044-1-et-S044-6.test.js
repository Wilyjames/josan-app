// ============================================================
//  BUGS-947 · L04 · S044-1 / S044-6 — LA SEMAINE 1 PASSAIT DEVANT LA 52.
//  `src/lib/bedarfsprognose.js` planLesen (L173-175) et la boucle (L302).
//
//  Les semaines etaient rangees sous le NUMERO de KW seul et triees par
//  `a.kw - b.kw`. Une prevision a cheval sur le Nouvel An montrait donc KW 01
//  et KW 02 de 2027 AVANT la KW 52 de 2026 : celui qui lit le tableau voit son
//  besoin de janvier annonce avant celui de decembre. Et une fenetre de plus de
//  cinquante-deux semaines FUSIONNAIT deux annees dans la meme ligne.
//
//  Le banc joue la vraie porte, `bedarfsprognose`, avec deux semaines reelles
//  de part et d'autre du Nouvel An.
// ============================================================
import { describe, it, expect } from "vitest";
import { bedarfsprognose } from "../../../lib/bedarfsprognose.js";

const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "",
  status: "", kritisch: "", tp: "", ap: "" });
const leerPers = () => ({ perDay: Array(7).fill(null).map(() => (
  { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function kasten(titel, tage, zeilen) {
  const b = { addr: "", rechnr: "", titles: Array(7).fill(titel),
    days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: "06:00 - 14:00", kunde: "Musterkunde" };
  for (const z of zeilen) {
    const p = leerPers();
    for (const d of z.tage) p.perDay[d] = { funktion: z.funktion, gemeldet: z.name, abgerechnet: "", auto: "x" };
    b.pers.push(p);
  }
  return b;
}
const woche = (tag, monday, nom) => ({ tag, monday,
  blocks: [kasten("Musterstadt", [0, 1], [{ name: nom, funktion: "150 SA", tage: [0, 1] }])] });

// KW 52 de 2026 commence le lundi 21.12.2026 ; KW 01 de 2027 le lundi 04.01.2027.
const KW52 = woche("21.12-27.12.26", "2026-12-21T00:00:00.000Z", "A. Muster");
const KW53 = woche("28.12-03.01.27", "2026-12-28T00:00:00.000Z", "B. Beispiel");
const KW01 = woche("04.01-10.01.27", "2027-01-04T00:00:00.000Z", "C. Muster");

const MONDE = {
  weeks: [KW52, KW53, KW01],
  sd: { mitarbeiter: [
    { id: "m-a", name: "A. Muster", start: "Musterstadt" },
    { id: "m-b", name: "B. Beispiel", start: "Musterstadt" },
    { id: "m-c", name: "C. Muster", start: "Musterstadt" }] },
  verf: {}, antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
  qualis: [
    { id: "q-a", maId: "m-a", name: "Sakra-Schein", ablauf: "2028-06-30" },
    { id: "q-b", maId: "m-b", name: "Sakra-Schein", ablauf: "2028-06-30" },
    { id: "q-c", maId: "m-c", name: "Sakra-Schein", ablauf: "2028-06-30" }],
  dokumente: [], horizontKW: 4, jetzt: "2026-12-21T08:00:00.000Z",
};

describe("BUGS-947 L04 · S044-1 / S044-6 · le Nouvel An ne remonte pas les semaines", () => {
  it("① les lignes sortent dans l'ordre du CALENDRIER, pas du numero de KW", () => {
    const p = bedarfsprognose(MONDE);
    expect(p.zeilen, "la prevision a bien lu le plan").toBeTruthy();
    const ordre = p.zeilen.map((z) => `${z.isoJahr}-${String(z.kw).padStart(2, "0")}`);
    expect(ordre.length).toBeGreaterThanOrEqual(3);
    expect(ordre, "decembre 2026 avant janvier 2027").toEqual([...ordre].sort());
    expect(ordre[0]).toBe("2026-52");
    expect(ordre[ordre.length - 1]).toBe("2027-01");
  });

  it("② chaque ligne dit de quelle ANNEE elle parle — deux KW 01 ne se confondent plus", () => {
    const p = bedarfsprognose(MONDE);
    const janvier = p.zeilen.find((z) => z.kw === 1);
    expect(janvier.isoJahr, "l'annee ISO est celle du jeudi de la semaine").toBe(2027);
    expect(p.zeilen.filter((z) => z.kw === 52)[0].isoJahr).toBe(2026);
    expect(new Set(p.zeilen.map((z) => `${z.isoJahr}-${z.kw}`)).size,
      "une ligne par semaine du calendrier, jamais deux annees dans une ligne").toBe(p.zeilen.length);
  });
});
