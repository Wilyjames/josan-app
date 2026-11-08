// AUDIT (adverse, 06.11.2026) — volet buero-absences. Données inventées (« P-Tina », « P-Ole », « P-Eva »).
import { describe, it, expect } from "vitest";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu } from "../../buero.js";
import { kalenderVorschlag } from "../../bueroKalender.js";

const lohn = (sd, monat, antraege, konfig) => bueroAbwesenheitDazu(bueroLohnMonat([], sd, monat, konfig), sd, monat,
  bueroKategorienJeMa({ sd, monat, antraege, konfig }));

describe("L-B2 (tranché par A, 06.11) : Krank Büro payé (EFZG §3), SAUF Wartezeit de 4 semaines (§3 Abs. 3)", () => {
  // Décision A : on ne retire PAS le paiement du Krank Büro (buero.js:1240 reste). À corriger : la Wartezeit.
  // Contrats sans droit : AUCUNE des VERTRAGSARTEN (lib/vertrag.js:21-30) — toutes sont des Arbeitnehmer
  // (Geringfügig, Teilzeit, Werkstudent, Vollzeit relèvent tous de l'EFZG) ; décision de l'auditeur, notée au RENDU.
  const regeln = { teilzeit_80: { krank: false, urlaub: false } };   // la grille de production (n°153/179)
  const KRANK = [{ id: "k", typ: "krank", status: "genehmigt", name: "P-Tina", von: "2026-10-20", bis: "2026-10-21" }];
  const konfig = { t1: { modus: "stunden", stundenWoche: 20 } };
  it("témoin : Teilzeit 80, entrée le 01.01, 2 jours Krank en octobre → 160 € (2 × 4 h × 20 €)", () => {
    const TINA = { id: "t1", name: "P-Tina", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01", vertrag: "teilzeit_80" };
    const SD = { mitarbeiter: [TINA], loehne: { t1: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: regeln };
    const r = lohn(SD, "2026-10", KRANK, konfig).t1;
    expect(r ? r.betrag : 0).toBe(160);
  });
  it("Wartezeit : entrée le 01.10, Krank les 20-21.10 (3e semaine) → 0 € de Krank", () => {
    const TINA = { id: "t1", name: "P-Tina", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01", eintritt: "2026-10-01", vertrag: "teilzeit_80" };
    const SD = { mitarbeiter: [TINA], loehne: { t1: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: regeln };
    const r = lohn(SD, "2026-10", KRANK, konfig).t1;
    expect(r && r.abwesenheit ? r.abwesenheit.betrag : 0).toBe(0);   // attendu 0 : Anspruch seulement après 4 semaines
  });
  it("Wartezeit (Vollzeit aussi) : entrée le 01.10, Krank les 20-21.10 → 0 € de Krank", () => {
    const V = { id: "t1", name: "P-Tina", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01", eintritt: "2026-10-01", vertrag: "vollzeit_168" };
    const SD = { mitarbeiter: [V], loehne: { t1: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: {} };
    const r = lohn(SD, "2026-10", KRANK, { t1: { modus: "stunden", stundenWoche: 40 } }).t1;
    expect(r && r.abwesenheit ? r.abwesenheit.betrag : 0).toBe(0);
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
