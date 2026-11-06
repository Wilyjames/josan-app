// AUDIT ZEITERFASSUNG · ZF-06 (Bloquant, paie) — `delPersonenZeile` (App.jsx:9466)
// fait `pers.splice(pi, 1)` puis ne renumérote que `state:conf2` et
// `state:durchfuehrung` (schichtSpeicher.js:13, nachZeilenLoeschungReindexieren).
// `state:ist` (et `state:anwesen`) portent AUSSI la rangée dans leur clé
// `<semaine>_<bi>_<d>_<pi>` (woche.js:813) : après l'effacement, l'heure réelle
// confirmée de la rangée effacée se lit sur la personne qui monte à sa place,
// et celle du voisin glisse sur la suivante. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { weekEinsaetze } from "../../lib/woche.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { istEinsatz } from "../../lib/lohn.js";
import { nachZeilenLoeschungReindexieren, DUPLIKATION_SCHICHT_SPEICHER } from "../../lib/schichtSpeicher.js";

const zelle = (name, maId) => ({ gemeldet: name, maId, funktion: "100" });
const woche = (pers) => ({ tag: "2026-11-02", monday: new Date(2026, 10, 2),
  blocks: [{ titles: ["", "Musterstrecke"], days: [{}, { uhrzeit: "07:00-15:00" }],
    pers: pers.map((p) => ({ perDay: [null, p] })) }] });

const ANNA = zelle("Anna Muster", "m-1"), BERT = zelle("Bert Beispiel", "m-2"), CARL = zelle("Carl Clever", "m-3");
// Ist confirmés AVANT l'effacement : Anna 07–19 (heures sup.), Bert 07–13 (parti plus tôt), Carl rien (plan 07–15).
const IST = { "2026-11-02_0_1_0": { von: "07:00", bis: "19:00", st: "ok" },
              "2026-11-02_0_1_1": { von: "07:00", bis: "13:00", st: "ok" } };

function istVon(week, ist, name) {
  const e = weekEinsaetze(week).find((x) => x.name === name);
  const k = befundKarte({ ist, anwesen: {}, durchfuehrung: {}, conf: {}, antraege: [] });
  const r = k.istFuer({ ...e, date: new Date(2026, 10, 3) });
  return istEinsatz(e, r && { ...r, st: r.abgleich }, "2026-11-03").e;
}

describe("ZF-06 · Personenzeile löschen", () => {
  it("témoin : avant l'effacement, chacun a ses heures", () => {
    const w = woche([ANNA, BERT, CARL]);
    expect(istVon(w, IST, "Anna Muster").bis).toBe("19:00");
    expect(istVon(w, IST, "Bert Beispiel").bis).toBe("13:00");
    expect(istVon(w, IST, "Carl Clever").bis).toBe("15:00");
  });
  it("témoin : state:ist n'est pas dans les magasins renumérotés", () => {
    expect(DUPLIKATION_SCHICHT_SPEICHER).not.toContain("state:ist");
    const r = nachZeilenLoeschungReindexieren({ weekTag: "2026-11-02", speicher: { "state:ist": IST } }, 0, 0);
    expect(r.speicher["state:ist"]).toEqual(IST);   // rendu intact
  });
  it("après l'effacement de la rangée d'Anna, Bert garde SES heures (07–13)", () => {
    const w = woche([BERT, CARL]);                       // pers.splice(0, 1)
    const ist = nachZeilenLoeschungReindexieren({ weekTag: "2026-11-02", speicher: { "state:ist": IST } }, 0, 0).speicher["state:ist"];
    expect(istVon(w, ist, "Bert Beispiel").bis).toBe("13:00");   // prod : 19:00 — les heures d'Anna, payées à Bert
  });
  it("… et Carl n'hérite pas de celles de Bert", () => {
    const w = woche([BERT, CARL]);
    const ist = nachZeilenLoeschungReindexieren({ weekTag: "2026-11-02", speicher: { "state:ist": IST } }, 0, 0).speicher["state:ist"];
    expect(istVon(w, ist, "Carl Clever").bis).toBe("15:00");   // prod : 13:00 — Carl perd 2 h
  });
});
