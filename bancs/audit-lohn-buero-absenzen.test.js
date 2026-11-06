// AUDIT (adverse, 06.11.2026) — volet buero-absences. Données inventées (« P-Tina », « P-Ole », « P-Eva »).
import { describe, it, expect } from "vitest";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu } from "../../buero.js";
import { kalenderVorschlag } from "../../bueroKalender.js";

const lohn = (sd, monat, antraege, konfig) => bueroAbwesenheitDazu(bueroLohnMonat([], sd, monat, konfig), sd, monat,
  bueroKategorienJeMa({ sd, monat, antraege, konfig }));

describe("Wortlaut n°64 / n°179 : côté Büro, Krank payé SEULEMENT en Vollzeit", () => {
  // buero.js:1240 force `krank: true` pour toute Vertragsart (« R355 Nachtrag », consigne de coordination
  // #25 6480248442 — absente du Wortlaut ; n°179, mot de Wilfrid : « c'est le contrat, jamais le lieu »).
  const TINA = { id: "t1", name: "P-Tina", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01", vertrag: "teilzeit_80" };
  const SD = { mitarbeiter: [TINA], loehne: { t1: { std: 20 } }, zuschlaege: { feiertage: [] },
    absenzRegeln: { teilzeit_80: { krank: false, urlaub: false } } };   // la grille de production (n°153/179)
  const KRANK = [{ id: "k", typ: "krank", status: "genehmigt", name: "P-Tina", von: "2026-10-20", bis: "2026-10-21" }];
  it("Teilzeit 80 au Büro, 2 jours Krank, grille krank=false → 0 € de Krank", () => {
    const r = lohn(SD, "2026-10", KRANK, { t1: { modus: "stunden", stundenWoche: 20 } }).t1;
    expect(r ? r.betrag : 0).toBe(0);   // mesuré : 160 € (2 × 4 h × 20 €)
  });
});

describe("Büro Stundenlohn : aucun jour payé APRÈS l'Austritt", () => {
  // bueroKategorienJeMa → kategorienAusDaten ne lit ni eintritt ni austritt ; bueroNichtAbrechnen non plus.
  const OLE = { id: "o1", name: "P-Ole", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01", austritt: "2026-12-15", vertrag: "vollzeit_168" };
  const SD = { mitarbeiter: [OLE], loehne: { o1: { std: 20 } }, zuschlaege: { feiertage: ["2026-12-25"] } };
  it("sorti le 15.12, le férié du 25.12 (vendredi) ne se paie pas", () => {
    const r = lohn(SD, "2026-12", [], { o1: { modus: "stunden", stundenTag: 8 } }).o1;
    expect(r ? r.betrag : 0).toBe(0);   // mesuré : 160 € (8 h × 20 €)
  });
});

describe("Büro-Kalender : aucun jour « nach Vertrag » avant l'Eintritt", () => {
  // bueroKalender.js#kalenderVorschlag ne lit pas ma.eintritt / ma.austritt.
  const EVA = { id: "e1", name: "P-Eva", einsatzbereich: "buero", eintritt: "2026-10-15", vertrag: "vollzeit_168" };
  it("entrée le 15.10 : les jours ouvrés du 1er au 14.10 ne sont pas proposés comme travaillés", () => {
    const k = kalenderVorschlag({ ma: EVA, konfigMa: { stundenTag: 8 }, monat: "2026-10" });
    const avant = k.tage.filter((t) => t.datum < "2026-10-15" && t.art === "nach_vertrag");
    expect(avant.map((t) => t.datum)).toEqual([]);   // mesuré : 10 jours × 8 h = 80 h proposées
  });
});
