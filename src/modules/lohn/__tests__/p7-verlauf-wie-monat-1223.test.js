// P7-LOHN · 23.12.2026 — ce que le Verlauf, le Monats-Detail, le Prüfassistent et le DATEV disent AUTREMENT que le Lohn-Monat.
// Aucun montant PAYÉ ne change : le Lohn-Monat est le témoin, identique avant et après. Monde inventé.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { lohnMineureAlleSetzen } from "../../../lib/lohnMineurs.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
const K = { "lohn:uez_je_tag": "an", "lohn:doppelzeile_einmal_1117": "an", "lohn:ist_gilt_bestaetigt_1117": "an", "lohn:gruppe_maid_1122": "an" };
lohnMineureAlleSetzen(true); _readFromFuerBank(K); schalterLeserSetzen(() => K);
vi.setSystemTime(new Date("2026-12-31T20:00:00+01:00"));
import { berechneLohnMonat, maVerlauf, maMonatDetail, csvDatev } from "../logic.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { sdMit, schicht, NAME, MA } from "./audit/_audit-welt.js";

const konfig = { nurBestaetigt: false }, monat = "2026-12", D = (t) => new Date(2026, 11, t);
const zeile = (es, x = {}) => berechneLohnMonat({ einsaetze: es, sd: sdMit(), konfig, monat, ...x });

describe("P7 · une seule paie, quel que soit l'écran", () => {
  it("① deux Einsätze le même jour (5 h + 6 h) : le Verlauf et le Detail portent l'ÜZ du jour, comme le Lohn-Monat", () => {
    const es = [schicht(D(7), "06:00", "11:00"), schicht(D(7), "12:00", "18:00")];
    const A = zeile(es).rows[0];
    expect(A.zuschlagSum).toBeGreaterThan(0);   // témoin : 3 h d'ÜZ
    const v = maVerlauf({ einsaetze: es, sd: sdMit(), konfig, name: NAME });
    expect(v.rows[0].brutto).toBe(A.brutto);
    expect(maVerlauf({ einsaetze: es, sd: sdMit(), konfig, name: NAME, periode: "jahr" }).rows[0].brutto).toBe(A.brutto);
    const d = maMonatDetail({ einsaetze: es, sd: sdMit(), konfig, name: NAME, monat });
    expect(d.reduce((s, r) => s + r.L.zuschlaege.sum, 0)).toBeCloseTo(A.zuschlagSum, 6);
  });

  it("② la ligne saisie deux fois et la Schicht refusée avec Istzeit restent impayées, mais se SIGNALENT", () => {
    const a = schicht(D(8), "07:00", "15:30", { id: "KW50_0_1_0", weekTag: "KW50", tag: 1, maId: MA });
    const b = { ...a, id: "KW50_0_1_1", pi: 1, funktion: "150 SA" };
    const c = schicht(D(9), "07:00", "15:30", { maId: MA });
    const befund = { ...befundKarte({ ist: {} }), istFuer: (e) => (e.id === c.id ? { von: "07:00", bis: "15:30", ok: true, st: "ok" } : null) };
    const statusMap = new Map([[a.id, { st: "bestaetigt" }], [b.id, { st: "bestaetigt" }], [c.id, { st: "abgelehnt" }]]);
    const r = berechneLohnMonat({ einsaetze: [a, b, c], sd: sdMit(), konfig: { nurBestaetigt: true }, monat, befund, statusMap });
    expect(r.rows[0].count).toBe(1);   // témoin : une seule est payée, avant comme après
    expect((r.rows[0].doppelzeilen || []).map((x) => x.id)).toEqual([b.id]);
    expect((r.abgelehntMitIst || []).map((x) => x.id)).toEqual([c.id]);
  });

  it("③ le décompte du Lohn-Manager (10 h sur un plan de 8 h) se lit dans le Detail ; l'écran le lui donne aux deux appels", () => {
    const e = schicht(D(7), "07:00", "15:30");
    const befund = { ...befundKarte({ ist: {} }), istFuer: () => ({ abrechnung: { minuten: 600 } }) };
    const A = zeile([e], { befund }).rows[0];
    const d = maMonatDetail({ einsaetze: [e], sd: sdMit(), konfig, name: NAME, monat, befund });
    expect(d[0].L.brutto).toBeCloseTo(A.grund + A.zuschlagSum, 6);
    const q = fs.readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    const rufe = q.match(/maMonatDetail\(\{[^}]*\}\)/g) || [];
    expect(rufe.length).toBeGreaterThan(0);
    for (const x of rufe) expect(x, x).toMatch(/\bbefund\b/);
  });

  it("④ DATEV : deux homonymes, un seul Nachtrag — il reste sur SA ligne", () => {
    const sd = sdMit({ mitarbeiter: [{ id: "h1", name: "Max Muster", vertrag: "vollzeit_168", datevPersonalnr: "1" }, { id: "h2", name: "Max Muster", vertrag: "vollzeit_168", datevPersonalnr: "2" }], loehne: { h1: { std: 20 }, h2: { std: 20 } } });
    const res = { monat, summe: {}, rows: [{ name: "Max Muster", maId: "h1", count: 1, grund: 160, einsatzStd: 8, nachtraege: 1, zuschlaege: {} }, { name: "Max Muster", maId: "h2", count: 1, grund: 160, einsatzStd: 8, nachtraege: 0, zuschlaege: {} }] };
    const z = csvDatev(res, sd, null).split(/\r?\n/).filter((l) => /Grundlohn/.test(l)).map((l) => l.split(";")[8]);
    expect(z).toEqual(["1", "0"]);
  });
});
