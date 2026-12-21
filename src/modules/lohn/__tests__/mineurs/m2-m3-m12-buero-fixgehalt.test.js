// 07.11.2026 · MINEURS PAIE m2, m3, m12 (AUDIT-lohn volet-buero-absences + rejeu f624d86e3). MONDE INVENTÉ (MA-1…).
// m2  : une fiche Büro SANS `vertrag` était rangée sous la pseudo-clé « vollzeit », absente de la grille (qui connaît
//       vollzeit_168) : Urlaub payé quoi qu'on règle. → elle lit la ligne vollzeit_168 de la grille.
// m3  : en Fixgehalt, la grille et « Unbezahlt frei » ne retiraient rien. Décision (esprit de n°179 + F0 R354) : le
//       Fixgehalt COUVRE les absences PAYÉES (rien en plus) ; une journée NON payée (grille, « Unbezahlt frei »,
//       Wartezeit) se retire au prorata des jours ouvrés du mois : Fixgehalt ÷ Arbeitstage × jours non payés.
// m12 : un Krank pendant la Wartezeit (EFZG § 3 Abs. 3) gardait le Fixgehalt entier → il se retire comme ci-dessus.
import { describe, it, expect } from "vitest";
import { lohnMineureAlleSetzen } from "../../../../lib/lohnMineurs.js";
lohnMineureAlleSetzen(true);   // D1 (13.11) : ces bancs jugent le lot ALLUMÉ (toutes les clés lohn:… sur « an ») ; AUS : mineurs/d1-aus-identique
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu } from "../../buero.js";

const lohn = (sd, monat, antraege, konfig) => bueroAbwesenheitDazu(bueroLohnMonat([], sd, monat, konfig), sd, monat,
  bueroKategorienJeMa({ sd, monat, antraege, konfig }));
const ma = (x) => ({ id: "b1", name: "MA-1", einsatzbereich: "buero", einsatzbereichAb: "2020-01-01", eintritt: "2020-01-01", ...x });
const sd = (m, regeln = {}) => ({ mitarbeiter: [m], loehne: { b1: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: regeln });
const antrag = (typ, von, bis, x = {}) => ({ id: `${typ}-${von}`, typ, status: "genehmigt", name: "MA-1", von, bis, ...x });
// Octobre 2026 : 22 jours ouvrés (lun.–ven., aucun férié dans ce monde).
const FIX = { b1: { modus: "fix", fixgehalt: 2200 } };

describe("m2 · fiche Büro sans contrat : la grille vollzeit_168 s'applique", () => {
  it("grille vollzeit_168.urlaub = false, Stundenlohn, 1 jour d'Urlaub → 0 €", () => {
    const r = lohn(sd(ma({}), { vollzeit_168: { urlaub: false } }), "2026-10", [antrag("urlaub", "2026-10-12", "2026-10-12")],
      { b1: { modus: "stunden", stundenTag: 8 } }).b1;
    expect(r && r.abwesenheit ? r.abwesenheit.betrag : 0).toBe(0);
  });
  it("témoin : grille vide → Urlaub payé 8 h × 20 € = 160 €", () => {
    const r = lohn(sd(ma({})), "2026-10", [antrag("urlaub", "2026-10-12", "2026-10-12")], { b1: { modus: "stunden", stundenTag: 8 } }).b1;
    expect(r.abwesenheit.betrag).toBe(160);
  });
});

describe("m3 · Fixgehalt : les absences payées sont couvertes, les journées non payées se retirent", () => {
  it("témoin : Vollzeit Fix, 2 jours d'Urlaub payé → 2200 € (rien en plus, rien en moins)", () => {
    expect(lohn(sd(ma({ vertrag: "vollzeit_168" })), "2026-10", [antrag("urlaub", "2026-10-12", "2026-10-13")], FIX).b1.betrag).toBe(2200);
  });
  it("Teilzeit Fix, grille teilzeit_80.urlaub = false, 2 jours d'Urlaub → 2200 − 2 × 100 = 2000 €", () => {
    const r = lohn(sd(ma({ vertrag: "teilzeit_80" }), { teilzeit_80: { urlaub: false } }), "2026-10", [antrag("urlaub", "2026-10-12", "2026-10-13")], FIX).b1;
    expect(r.betrag).toBe(2000);
    expect(r.fixAbzug).toMatchObject({ tage: ["2026-10-12", "2026-10-13"], betrag: 200 });
  });
  it("« Unbezahlt frei » 3 jours, Vollzeit Fix → 2200 − 300 = 1900 €", () => {
    expect(lohn(sd(ma({ vertrag: "vollzeit_168" })), "2026-10", [antrag("urlaub", "2026-10-19", "2026-10-21", { art: "Unbezahlt frei" })], FIX).b1.betrag).toBe(1900);
  });
});

describe("m12 · Fixgehalt et Wartezeit", () => {
  it("Eintritt 01.10, Krank 20–21.10 en Fixgehalt → 2200 − 200 = 2000 €", () => {
    const r = lohn(sd(ma({ vertrag: "vollzeit_168", eintritt: "2026-10-01", einsatzbereichAb: "2026-10-01" })), "2026-10",
      [antrag("krank", "2026-10-20", "2026-10-21")], FIX).b1;
    expect(r.betrag).toBe(2000);
  });
  it("témoin : Krank hors Wartezeit en Fixgehalt → 2200 €", () => {
    expect(lohn(sd(ma({ vertrag: "vollzeit_168" })), "2026-10", [antrag("krank", "2026-10-20", "2026-10-21")], FIX).b1.betrag).toBe(2200);
  });
});

describe("garde : une fiche Fixgehalt sans ligne fixe (Statistik hors mois entier) ne paie pas ses absences", () => {
  it("konfig fix lue par bueroKategorienJeMa, bueroLohnMonat sans le fixe → aucune ligne", () => {
    const s = sd(ma({ vertrag: "vollzeit_168" }));
    const kats = bueroKategorienJeMa({ sd: s, monat: "2026-10", antraege: [antrag("urlaub", "2026-10-12", "2026-10-13")], konfig: FIX });
    expect(bueroAbwesenheitDazu(bueroLohnMonat([], s, "2026-10", {}), s, "2026-10", kats).b1).toBeUndefined();
  });
});
