// ============================================================
//  06.11.2026 · hotfix Schicht — point a) de la coordinatrice (scénario du
//  relecteur) : « une écriture du MA ne doit jamais cacher sa propre Schicht ».
//
//  Le chemin : le Mitarbeiter change la quantité de son matériel
//  (MaterialMaBereich.jsx → updateWeek) → `planungRepository.writeWeek`
//  → `planStandStempeln` réestampe le jour du Kasten (le matériel du jour est
//  dans `schichtInhalt`) → `stand.am` > l'heure d'envoi → `zelleBestaetigbar`
//  vide SA case (et celle de ses collègues du même jour), et `planSendenLage`
//  le compte « veraltet ».
//
//  La règle posée : le tampon d'une écriture de Mitarbeiter garde l'heure
//  (le « dernier état » de la clause 410 reste vrai pour le LN), mais il
//  porte `ma: true` et la date du dernier changement du PLANIFICATEUR
//  (`plan`). La visibilité et « veraltet » ne lisent que cette date-là
//  (`planAm`). Le grain (jour du Kasten, M1) ne change pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { planStandStempeln } from "../../../lib/planStand.js";
import { standNormalisieren, planAm } from "../../../lib/schichtStand.js";
import { packWeek, unpackWeek } from "../../../lib/woche.js";
import { zelleBestaetigbar, weltFuerMa, planSendenLage } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ANNA = "Anna Muster";
const BERND = "Bernd Beispiel";
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: ANNA }, { id: "ma-bernd", name: BERND }] };
const HEUTE = "2026-11-04";
const GESENDET = "2026-11-03T18:00:00.000Z";

const woche = (menge = 2) => ({
  tag: "02.11-08.11.26", monday: "2026-11-01T23:00:00.000Z",
  blocks: [{
    titles: Array(7).fill("Baustelle Muster"),
    mat: [{ tag: 4, name: "Leitbake", menge, status: "", standort: "" }],
    days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: "07:00-15:00" })),
    pers: [
      { perDay: Array(7).fill(null).map(() => ({ gemeldet: ANNA })) },
      { perDay: Array(7).fill(null).map(() => ({ gemeldet: BERND })) },
    ],
  }],
});
const wa = (w) => ({ [wKey(w.tag, ANNA)]: GESENDET, [wKey(w.tag, BERND)]: GESENDET });
const sichtbar = (w, name, d = 4) => zelleBestaetigbar({ week: w, block: w.blocks[0], d, zellName: name, waState: wa(w), heute: HEUTE });

describe("a) écriture du Mitarbeiter après l'envoi", () => {
  const alt = woche(2);
  const nachMa = planStandStempeln(alt, woche(5), { jetzt: "2026-11-04T09:00:00.000Z", von: ANNA, ma: true }).woche;

  it("le tampon garde l'heure (clause 410) et dit qu'un Mitarbeiter l'a posé", () => {
    const st = nachMa.blocks[0].days[4].stand;
    expect(st.am).toBe("2026-11-04T09:00:00.000Z");
    expect(st.ma).toBe(true);
    expect(planAm(st)).toBe(null);
  });
  it("SA Schicht reste visible pour lui", () => {
    expect(sichtbar(nachMa, ANNA)).toBe(true);
  });
  it("la Schicht du collègue du même jour reste visible aussi", () => {
    expect(sichtbar(nachMa, BERND)).toBe(true);
  });
  it("weltFuerMa ne vide pas sa case", () => {
    const m = weltFuerMa({ stammdaten: STAMM, weeks: [nachMa] }, ANNA, wa(nachMa), HEUTE);
    expect(m.weeks[0].blocks[0].pers[0].perDay[4]).toEqual({ gemeldet: ANNA });
  });
  it("il ne passe pas « veraltet » (pas de renvoi demandé pour sa propre saisie)", () => {
    const lage = planSendenLage({ week: nachMa, waState: wa(nachMa), stammdaten: STAMM });
    expect(lage.veraltet).toEqual([]);
  });

  it("témoin : la MÊME écriture par le planificateur cache encore la Schicht", () => {
    const nachPlan = planStandStempeln(alt, woche(5), { jetzt: "2026-11-04T09:00:00.000Z", von: "Dispo Eins" }).woche;
    expect(nachPlan.blocks[0].days[4].stand.ma).toBeUndefined();
    expect(sichtbar(nachPlan, ANNA)).toBe(false);
    expect(planSendenLage({ week: nachPlan, waState: wa(nachPlan), stammdaten: STAMM }).veraltet).toEqual([ANNA, BERND]);
  });

  it("un changement du planificateur non envoyé n'est PAS blanchi par une écriture du MA qui suit", () => {
    const p = planStandStempeln(alt, woche(5), { jetzt: "2026-11-04T08:00:00.000Z", von: "Dispo Eins" }).woche;
    const m = planStandStempeln(p, woche(7), { jetzt: "2026-11-04T09:00:00.000Z", von: ANNA, ma: true }).woche;
    const st = m.blocks[0].days[4].stand;
    expect(st.ma).toBe(true);
    expect(planAm(st)).toBe("2026-11-04T08:00:00.000Z");
    expect(sichtbar(m, ANNA)).toBe(false);
    //  et deux écritures du MA de suite gardent la date du planificateur
    const m2 = planStandStempeln(m, woche(8), { jetzt: "2026-11-04T10:00:00.000Z", von: ANNA, ma: true }).woche;
    expect(planAm(m2.blocks[0].days[4].stand)).toBe("2026-11-04T08:00:00.000Z");
  });

  it("le planificateur réécrit après le MA : sa date reprend la main", () => {
    const m = planStandStempeln(alt, woche(5), { jetzt: "2026-11-04T09:00:00.000Z", von: ANNA, ma: true }).woche;
    const p = planStandStempeln(m, woche(6), { jetzt: "2026-11-04T10:00:00.000Z", von: "Dispo Eins" }).woche;
    const st = p.blocks[0].days[4].stand;
    expect(st).toEqual({ am: "2026-11-04T10:00:00.000Z", von: "Dispo Eins" });
    expect(sichtbar(p, ANNA)).toBe(false);
  });

  it("le marqueur survit au stockage (packWeek → unpackWeek, index 16)", () => {
    const rt = unpackWeek(JSON.parse(JSON.stringify(packWeek(nachMa))));
    expect(rt.blocks[0].days[4].stand).toEqual({ am: "2026-11-04T09:00:00.000Z", von: ANNA, ma: true, plan: null });
    expect(sichtbar(rt, ANNA)).toBe(true);
  });
  it("standNormalisieren : `plan` illisible → null ; sans `ma`, rien n'est ajouté", () => {
    expect(standNormalisieren({ am: "2026-11-04T09:00:00.000Z", von: "X", ma: true, plan: "hier" }))
      .toEqual({ am: "2026-11-04T09:00:00.000Z", von: "X", ma: true, plan: null });
    expect(standNormalisieren({ am: "2026-11-04T09:00:00.000Z", von: "X", plan: "2026-11-01T00:00:00Z" }))
      .toEqual({ am: "2026-11-04T09:00:00.000Z", von: "X" });
  });
});

describe("a) la porte d'écriture sait qui écrit", () => {
  it("planungRepository passe `ma` depuis le rôle de l'acteur de session", () => {
    const src = lies("../../../data/repositories/planung.js");
    expect(src).toMatch(/planStandStempeln\(vorher, roh, \{[^}]*ma:\s*!!a\s*&&\s*a\.rolle\s*===\s*"mitarbeiter"/);
  });
});
