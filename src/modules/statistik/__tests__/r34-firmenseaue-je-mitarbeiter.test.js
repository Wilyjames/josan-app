// ============================================================
//  R3.4 · PERF (27.10.2026) — COCKPIT : firmenSeaue triait TOUS les Einsätze
//  et TOUS les Anträge pour chaque Mitarbeiter ET chaque mois de la période
//  (profil CPU×4, banc 100 MA : firmenkosten.js 300–650 ms par ouverture).
//  Désormais la part de chaque homme est triée UNE fois, puis chaque mois ne
//  lit qu'elle.
//   ① kategorienAusDaten ne reçoit que les lignes de CET homme (ROUGE SANS LE
//     CORRECTIF : il recevait toute la liste) ;
//   ② et rend exactement les mêmes catégories qu'avec la liste entière
//     (Urlaub, Krank, UP, Feiertag, Urlaubsentgelt 13 semaines, graphies) ;
//   ③ la somme de la période : celle de l'algorithme d'avant, au centime.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const aufrufe = [];
vi.mock("../../lohn/nachweis.js", async (orig) => {
  const echt = await orig();
  return { ...echt, kategorienAusDaten: (arg) => { aufrufe.push(arg); return echt.kategorienAusDaten(arg); } };
});
const { firmenSeaue } = await import("../firmenkosten.js");
const { kategorienAusDaten: echt } = await vi.importActual("../../lohn/nachweis.js");
const { gleicherName } = await import("../../../lib/format.js");
const { tageDerPeriode } = await import("../firmenkosten.js");
const { lohnStamm, kategorienLohn, geldLinie } = await import("../../../lib/lohn.js");

const SD = {
  mitarbeiter: [{ id: "u1", name: "P-R34-Anna" }, { id: "u2", name: "P-R34-Bert" }, { id: "u3", name: "P-R34-Cem" }],
  loehne: { u1: { std: 15 }, u2: { std: 16 }, u3: { std: 17 } },
  zuschlaege: { feiertage: ["2026-10-03", "2026-12-25"] },
  urlaubsentgelt13Wochen: true,
};
const einsatz = (name, iso) => ({ name, date: new Date(iso + "T08:00:00"), tag: 0, von: "07:00", bis: "15:00", net: 480, wirk: { zaehlt: true } });
const EINSAETZE = [
  einsatz("P-R34-Anna", "2026-08-03"), einsatz("P-R34-Anna", "2026-10-02"), einsatz("P-R34-Bert", "2026-10-03"),
  einsatz("p-r34-bert ", "2026-09-14"), einsatz("P-R34-Cem", "2026-11-20"), null,
];
const ANTRAEGE = [
  { name: "P-R34-Anna", typ: "urlaub", status: "genehmigt", von: "2026-10-05", bis: "2026-10-09" },
  { name: "P-R34-Anna", typ: "krank", status: "genehmigt", von: "2026-10-07", bis: "2026-10-08" },
  { name: "P-R34-Bert ", typ: "krank", status: "genehmigt", von: "2026-11-02", bis: "2026-11-03" },
  { name: "P-R34-Cem", typ: "urlaub", status: "genehmigt", von: "2026-12-28", bis: "2027-01-04" },
  { name: "P-R34-Cem", typ: "urlaub", status: "abgelehnt", von: "2026-07-01", bis: "2026-07-03" },
];
const SCHULUNGEN = [{ mitarbeiterId: "u2", von: "2026-10-12", bis: "2026-10-13", stundenProTag: 6 }];
const ARG = { geld: null, sd: SD, einsaetze: EINSAETZE, antraege: ANTRAEGE, schulungen: SCHULUNGEN, buero: [], bueroKonfig: {} };

beforeEach(() => { aufrufe.length = 0; });

describe("R3.4 · firmenSeaue : la part de chaque homme, triée une fois", () => {
  it("① chaque appel ne porte que les lignes de cet homme", () => {
    firmenSeaue({ ...ARG, periode: "jahr", anker: "2026-10-20" });
    expect(aufrufe.length).toBeGreaterThan(0);
    for (const a of aufrufe) {
      expect(a.einsaetze.every((e) => e && gleicherName(e.name, a.ma.name))).toBe(true);
      expect(a.antraege.every((x) => x && gleicherName(x.name, a.ma.name))).toBe(true);
      expect(a.einsaetze.length).toBeLessThan(EINSAETZE.length);
    }
  });

  it("② mêmes catégories qu'avec la liste entière", () => {
    for (const [periode, anker] of [["jahr", "2026-10-20"], ["monat", "2026-10-20"], ["woche", "2026-10-06"], ["jahr", "2027-01-02"]]) {
      aufrufe.length = 0;
      firmenSeaue({ ...ARG, periode, anker });
      let mitInhalt = 0;
      for (const a of aufrufe) {
        const ganz = echt({ ...a, einsaetze: EINSAETZE, antraege: ANTRAEGE });
        expect(echt(a), `${periode} ${a.monat} ${a.ma.name}`).toEqual(ganz);
        if (ganz.length) mitInhalt++;
      }
      if (periode === "jahr" && anker === "2026-10-20") expect(mitInhalt).toBeGreaterThan(2);
    }
  });

  it("③ la somme : celle de l'algorithme d'avant (lohnStamm par nom, listes entières), au centime", () => {
    const vorher = (periode, anker) => {   // le calcul d'avant, mot pour mot (firmenkosten.js, R3.3)
      const tage = new Set(tageDerPeriode(periode, anker));
      const drin = (iso) => tage.has(String(iso || "").slice(0, 10));
      const monate = [...new Set([...tage].map((t) => t.slice(0, 7)))];
      const namen = new Set([...SD.mitarbeiter.map((m) => m && m.name), ...ANTRAEGE.filter((a) => a && a.status === "genehmigt").map((a) => a.name)].filter(Boolean));
      let summe = 0; const gesehen = new Set();
      for (const name of namen) {
        const st = lohnStamm(SD, name);
        if (!st || !st.ma || gesehen.has(st.ma.id || st.ma.name)) continue;
        gesehen.add(st.ma.id || st.ma.name);
        for (const monat of monate) {
          const kats = echt({ monat, ma: st.ma, antraege: ANTRAEGE, schulungen: SCHULUNGEN, feiertage: SD.zuschlaege.feiertage, einsaetze: EINSAETZE, sd: st.sd || SD }).filter((k) => drin(k.datum));
          if (kats.length) summe += geldLinie(kategorienLohn(st.sd || SD, st.ma, kats).betrag);
        }
      }
      return summe;
    };
    for (const [periode, anker] of [["jahr", "2026-10-20"], ["monat", "2026-11-02"], ["woche", "2026-10-06"]]) {
      const r = firmenSeaue({ ...ARG, periode, anker });
      expect(r.kategorien, `${periode} ${anker}`).toBe(vorher(periode, anker));
    }
    expect(firmenSeaue({ ...ARG, periode: "jahr", anker: "2026-10-20" }).kategorien).toBeGreaterThan(0);   // les données comptent
  });
});
