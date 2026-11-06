// ============================================================
//  AUDIT PAIE (06.11.2026) · volet RESTE ⑥ — Statistik : coût Lohn par chantier
//  lu sur `ist` brut, la paie sur la carte des Zeitbefunde (`befund`).
//  StatistikBereich.jsx:266 → lib/geld.js#buildGeld:488 : lohnVoll(sd, e, date, ist[e.id])
//  — sans le décompte du Lohn-Manager (Wortlaut 222/223 : « le décompte commande
//  la paie », zeitbefund/leser.js#istFuer → istMitAbrechnung). `befund` n'est
//  passé qu'à l'AZK-Geld (commentaire l.2048).
//  Cas : Schicht 07:00–15:00 (7,5 h nettes), Ist identique ; le Lohn-Manager
//  décompte 6 h (abrechnung, minuten 360). Paie = 6 h × 20 € = 120 €.
//  La Lohnkosten du chantier doit dire 120 €. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { buildGeld } from "../../../../lib/geld.js";
import { emptyBlock } from "../../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../../lib/stammdaten.js";
import { lohnVoll, statusWirkung } from "../../../../lib/lohn.js";
import { berechneLohnMonat, lohnkostenJeBaustelle } from "../../logic.js";
import { baustellenBasis } from "../../../statistik/logic.js";
import { befundKarte } from "../../../zeitbefund/leser.js";
import { zeitbefundId } from "../../../zeitbefund/logic.js";

const NAME = "P-AUDIT-ABR";
const SD = { mitarbeiter: [{ id: "a1", name: NAME, vertrag: "vollzeit_168" }], loehne: { a1: { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } };
const d = new Date(2026, 8, 8);
const E = [{ id: "s1", sid: "SID-1", weekTag: "KW37", block: 0, pi: 0, name: NAME, date: d, monday: new Date(2026, 8, 7), tag: 1,
  funktion: "100 SI", von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00", baustelle: "B-AUDIT", status: "", wirk: statusWirkung("") }];
const IST = { s1: { von: "07:00", bis: "15:00", pause: 30, ts: "2026-09-08T16:00:00Z" } };
const ZID = zeitbefundId({ sid: "SID-1", person: { name: NAME } });
const ZUSATZ = { [ZID]: { korrekturen: [{ id: "k1", art: "abrechnung", minuten: 360, kategorie: "schicht_vor_ort_geaendert", text: "früher Schluss", akteur: "Lohnbüro", ts: "2026-09-30T10:00:00Z" }] } };
const befund = befundKarte({ ist: IST, zusatz: ZUSATZ });

describe("AUDIT reste ⑥ · Statistik-Lohnkosten = Paie (décompte du Lohn-Manager)", () => {
  it("témoin : la carte porte le décompte, la paie paie 6 h = 120 €", () => {
    expect(ZID).not.toBe("");
    expect(befund.istFuer(E[0]).abrechnung.minuten).toBe(360);
    const res = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: { nurBestaetigt: false }, monat: "2026-09", ist: IST, befund });
    expect(res.summe.brutto).toBe(120);
    const proj = lohnkostenJeBaustelle({ einsaetze: E, sd: SD, konfig: { nurBestaetigt: false }, vonMonat: "2026-09", bisMonat: "2026-09", ist: IST, befund });
    expect(proj.summe.gesamt).toBe(120);
  });
  it("la Statistik (buildGeld:488 → baustellenBasis) dit le même coût Lohn du chantier", () => {
    const lohnBy = {}, lohnTeile = {};
    for (const e of E) { const L = lohnVoll(SD, e, e.date, befund.istFuer(e)); lohnBy[e.id] = L.total;   // L-M12 (06.11, B.paie) : ce que buildGeld lit désormais (`O.befund.istFuer`), banc réel ci-dessous
      lohnTeile[e.id] = { grund: L.grund, zu: (L.zu.list || []).map((z) => ({ lohnart: z.lohnart, name: z.name, eur: z.eur })), vma: 0 }; }
    const bs = baustellenBasis({ einsaetze: E, lohnBy, lohnTeile, periode: "monat", ankerIso: "2026-09-15" });
    expect(bs.get("B-AUDIT").lohnCt / 100).toBe(120);   // mesuré : 150 (7,5 h de l'Ist brut)
  });
});

describe("L-M12 · buildGeld lit la carte des Zeitbefunde quand on la lui donne", () => {
  const b = emptyBlock();
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.titles[1] = "B-AUDIT"; b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "K", anr: "A-1" };
  b.pers[0].perDay[1] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  const data = { stammdaten: mitStandardStammdaten({ ...SD }), weeks: [{ tag: "07.09-13.09.26", monday: new Date(2026, 8, 7).toISOString(), blocks: [b] }] };
  it("sans carte : 7,5 h = 150 € ; avec la carte (décompte 360 min) : 120 €", () => {
    const summe = (g) => Math.round(g.all.reduce((s, e) => s + (g.lohnBy[e.id] || 0), 0) * 100) / 100;
    expect(summe(buildGeld(data, {}, {}))).toBe(150);
    const karte = { istFuer: () => ({ von: "07:00", bis: "15:00", abrechnung: { minuten: 360 } }) };
    expect(summe(buildGeld(data, {}, { befund: karte }))).toBe(120);
  });
  it("la Statistik et les périodes du Cockpit passent `befund` à buildGeld", () => {
    expect(readFileSync("src/modules/statistik/components/StatistikBereich.jsx", "utf8")).toMatch(/buildGeld\(data, fin, \{[^}]*lohnZaehlt, befund \}\)/);
    expect(readFileSync("src/modules/statistik/firmenkosten.js", "utf8").match(/buildGeld\(data, fin, \{[^}]*lohnZaehlt, befund \}\)/g)).toHaveLength(2);
  });
});
