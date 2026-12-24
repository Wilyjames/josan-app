// 17.11.2026 · décision du propriétaire (question 1 = A) : l'Istzeit libérée fait d'elle-même les étapes qui manquent —
// la Schicht non « bestätigt » compte à la paie, comme si elle l'était. Clé lohn:ist_gilt_bestaetigt_1117 —
// AUS = la carte des confirmations telle quelle. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { berechneLohnMonat, statusMapAlle } from "../../modules/lohn/logic.js";
import { lohnZaehltMarkiert } from "../../modules/lohn/lohnMonatQuelle.js";
import { lohnZeilenAus, lohnAnomalien } from "../../modules/lohn/pruefassistent.js";
import { IST_GILT_SCHALTER, statusMapMitIst, istFreigegeben } from "../../modules/lohn/istGilt.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const TAG = "12.10-18.10.26", A = "Testperson Alpha", B = "Testperson Beta", C = "Testperson Gamma";
function woche() {
  const b = emptyBlock();
  b.titles[0] = "BANK-IST";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde (erfunden)", anr: "A-0001" };
  const zeile = (n) => ({ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d === 0 ? "100 SI" : "", gemeldet: d === 0 ? n : "", abgerechnet: "", auto: "" })) });
  b.pers = [zeile(A), zeile(B), zeile(C)];
  return { tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: [b] };
}
const sd = { mitarbeiter: [{ id: "m1", name: A }, { id: "m2", name: B }, { id: "m3", name: C }], loehne: { m1: { std: 20 }, m2: { std: 20 }, m3: { std: 20 } } };
const w = woche(), data = { weeks: [w], stammdaten: sd };
const einsaetze = weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag), monday: w.monday }));
const K = { nurBestaetigt: true };
const id = (pi) => `${TAG}_0_0_${pi}`;
// A : Istzeit libérée, jamais confirmée · B : Istzeit seulement annoncée (pas libérée) · C : rien
const IST = { [id(0)]: { von: "07:00", bis: "15:30", st: "ok" }, [id(1)]: { von: "07:00", bis: "15:30" } };
const karte = () => statusMapMitIst(statusMapAlle(data, {}, {}), IST);
const paie = (statusMap) => berechneLohnMonat({ einsaetze, sd, konfig: K, ist: IST, monat: "2026-10", statusMap, befund: befundKarte({ ist: IST }) });
const namen = (res) => res.rows.map((r) => r.name).sort();
const quelle = (pfad) => readFileSync(new URL("../../" + pfad, import.meta.url), "utf8");

afterEach(() => lohnEntscheidSetzen(IST_GILT_SCHALTER, null));

describe("Istzeit libérée = Schicht confirmée (« nur bestätigt »)", () => {
  it("AN : A (Istzeit libérée, non bestätigt) est payé, aux heures de l'Istzeit", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const res = paie(karte());
    expect(namen(res)).toEqual([A]);
    expect(res.rows[0]).toMatchObject({ count: 1, istCount: 1 });
    expect(res.rows[0].netMin).toBeGreaterThan(0);
  });
  it("AN : B (Istzeit non libérée) et C (sans Istzeit) restent hors paie", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const k = karte();
    expect((k.get(id(0)) || {}).st).toBe("bestaetigt");
    expect((k.get(id(0)) || {}).durchIst).toBe(true);
    expect((k.get(id(1)) || {}).st).not.toBe("bestaetigt");
    expect((k.get(id(2)) || {}).st).not.toBe("bestaetigt");
  });
  it("AN : Nachweis et AZK suivent — la Schicht de A n'est plus marquée lohnZaehltNicht", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const m = lohnZaehltMarkiert(einsaetze, K, karte());
    expect(m.filter((e) => e.lohnZaehltNicht).map((e) => e.name).sort()).toEqual([B, C]);
  });
  it("AN : le Prüfassistent ne réclame plus la Bestätigung de A", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const k = karte();
    const typen = lohnAnomalien(lohnZeilenAus({ res: paie(k), statusMap: k, sd }), null, "2026-10-31").map((a) => a.typ);
    expect(typen).not.toContain("nicht_bestaetigt");
  });
  it("AN : une Schicht déjà bestätigt garde sa propre entrée ; sans « nur bestätigt » (carte null) rien ne change", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const schon = new Map([[id(0), { st: "bestaetigt", wer: "x" }]]);
    expect(statusMapMitIst(schon, IST)).toBe(schon);
    expect(statusMapMitIst(null, IST)).toBe(null);
  });
  it("AN : LE REFUS D'UN HUMAIN GAGNE — une Schicht « abgelehnt » avec Istzeit libérée reste refusée et hors paie, et le Prüfassistent la signale", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const refus = new Map([[id(0), { st: "abgelehnt", grund: "erfunden" }], [id(1), { st: "offen" }], [id(2), { st: "offen" }]]);
    const k = statusMapMitIst(refus, IST);
    expect(k).toBe(refus);
    expect(k.get(id(0))).toEqual({ st: "abgelehnt", grund: "erfunden" });
    const res = paie(k);
    expect(namen(res)).toEqual([]);
    expect(res.abgelehntMitIst.map((x) => [x.name, x.datum])).toEqual([[A, "2026-10-12"]]);
    const an = lohnAnomalien(lohnZeilenAus({ res, statusMap: k, sd }), null, "2026-10-31");
    expect(an.map((a) => [a.name, a.typ, a.schwere])).toContainEqual([A, "abgelehnt_mit_istzeit", "mittel"]);
  });
  it("AN : « geaendert » (plan changé après confirmation) n'est pas levé non plus — seul « offen » ou un état absent l'est", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const k = statusMapMitIst(new Map([[id(0), { st: "geaendert" }]]), IST);
    expect(k.get(id(0)).st).toBe("geaendert");
    expect(statusMapMitIst(new Map(), IST).get(id(0))).toMatchObject({ st: "bestaetigt", durchIst: true });
  });
  it("AN : « geaendert » + Istzeit libérée → hors paie, mais SIGNALÉ (« Schicht geändert, aber Istzeit freigegeben — bitte bestätigen »)", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const k = statusMapMitIst(new Map([[id(0), { st: "geaendert" }], [id(1), { st: "geaendert" }]]), IST);
    const res = paie(k);
    expect(namen(res)).toEqual([]);
    expect(res.abgelehntMitIst.map((x) => [x.name, x.stand])).toEqual([[A, "geaendert"]]);   // B : Istzeit non libérée → pas de signal
    const an = lohnAnomalien(lohnZeilenAus({ res, statusMap: k, sd }), null, "2026-10-31").filter((a) => a.typ === "abgelehnt_mit_istzeit");
    expect(an.map((a) => [a.name, a.schwere, a.text])).toEqual([[A, "mittel", "2026-10-12: Schicht geändert, aber Istzeit freigegeben — bitte bestätigen"]]);
  });
  it("le signal ne se perd pas : les appels de lohnAnomalien du module Lohn reçoivent la liste NON FILTRÉE de lohnZeilenAus", () => {
    const panel = quelle("modules/lohn/components/PruefassistentPanel.jsx"), bereich = quelle("modules/lohn/components/LohnBereich.jsx");
    // ① le panneau : `zeilen` est exactement le résultat de lohnZeilenAus, et lohnAnomalien le reçoit tel quel
    expect(panel).toMatch(/const zeilen = useMemo\(\s*\(\) => lohnZeilenAus\(\{ res, vorschuesse, kraftstoff, statusMap, sd, azkStand \}\),/);
    expect(panel).toMatch(/\[\.\.\.lohnAnomalien\(zeilen, null, heuteIso\(\)\),/);
    // A5 (49c63c75548) : les mois passés reçoivent aussi leur `res` (le taux manquant n'est pas une anomalie) ; deux pas au lieu d'un, la même liste entière
    expect(panel).toMatch(/res: v\.res, anomalien: lohnAnomalien\(lohnZeilenAus\(\{ res: v\.res,/);
    expect(panel).toMatch(/anomalien: pruefPunkte\(v\.anomalien, v\.res\)/);
    // ② le verrou de clôture (LohnBereich)
    expect(bereich).toMatch(/lohnAnomalien\(\s*lohnZeilenAus\(\{ res, vorschuesse: vorschuesseOffen,/);
    // ③ aucun autre appel dans le module Lohn, et aucun `.filter(` / `.slice(` / `.map(` entre lohnZeilenAus et lohnAnomalien
    const alle = [panel, bereich].flatMap((s) => [...s.matchAll(/lohnAnomalien\(([^;]{0,160})/g)].map((m) => m[1]));
    expect(alle).toHaveLength(3);
    for (const arg of alle) expect(arg.split(/, null,|,\s*null,/)[0]).not.toMatch(/\.(filter|slice|map|concat)\(/);
    // la vue par personne (lib/smart/verbunden.js) ne filtre plus à nu : lohnZeilenDerPerson garde le signal de CETTE personne (banc signal-verbunden)
    expect(quelle("lib/smart/verbunden.js")).toMatch(/const meine = lohnZeilenDerPerson\(zeilen, \(n\) => gleicherName\(n, name\)\);[^\n]*\n\s*const anomalien = lohnAnomalien\(meine,/);
  });
  it("un filtre posé avant lohnAnomalien perd le signal — c'est ce que le cas précédent interdit", () => {
    lohnEntscheidSetzen(IST_GILT_SCHALTER, true);
    const res = paie(statusMapMitIst(new Map([[id(0), { st: "abgelehnt" }]]), IST));
    const zeilen = lohnZeilenAus({ res, statusMap: null, sd });
    expect(lohnAnomalien(zeilen, null, "2026-10-31").some((a) => a.typ === "abgelehnt_mit_istzeit")).toBe(true);
    expect(lohnAnomalien(zeilen.filter(() => true), null, "2026-10-31").some((a) => a.typ === "abgelehnt_mit_istzeit")).toBe(false);
  });
  it("AUS : une Schicht refusée avec Istzeit n'est pas signalée (rien ne change)", () => {
    const res = paie(new Map([[id(0), { st: "abgelehnt" }]]));
    expect(res.abgelehntMitIst).toBeUndefined();
    expect(Object.keys(res).sort()).toEqual(["monat", "rows", "rundung", "summe"]);
  });
  it("AUS (défaut) : comme avant — personne n'est payé, la carte est rendue telle quelle", () => {
    const roh = statusMapAlle(data, {}, {});
    expect(statusMapMitIst(roh, IST)).toBe(roh);
    expect(namen(paie(roh))).toEqual([]);
  });
  it("istFreigegeben : la même condition que la paie (marque « ok », von, bis)", () => {
    expect(istFreigegeben({ von: "07:00", bis: "15:00", st: "ok" })).toBe(true);
    expect(istFreigegeben({ von: "07:00", bis: "15:00", abgleich: "ok" })).toBe(true);
    expect(istFreigegeben({ von: "07:00", bis: "15:00" })).toBe(false);
    expect(istFreigegeben({ von: "07:00", st: "ok" })).toBe(false);
    expect(istFreigegeben(null)).toBe(false);
  });
  it("les cinq portes qui fabriquent la carte sont câblées", () => {
    for (const f of ["modules/lohn/lohnMonatQuelle.js", "modules/lohn/bueroEinsaetze.js", "modules/statistik/lohnPforte.js", "modules/lohn/lnAbgleichVergleich.js", "modules/dokumentation/repository.js"])
      expect(quelle(f), f).toMatch(/statusMapMitIst\(statusMapOhneAbwesende\(statusMapAlle\(/);
  });
});
