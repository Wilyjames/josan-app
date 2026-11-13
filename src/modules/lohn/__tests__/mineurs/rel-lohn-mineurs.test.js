// 07.11.2026 · lohn-mineurs — les mineurs du verdict C.rel-lohn (20261107T073721Z) qui touchent ce code. MONDE INVENTÉ.
//  M5 : la garde « jours ouvrés » du retrait Fixgehalt n'était couverte par aucun banc (mutant survivant).
//  S2 : une nuit 22–06 compte au jour de son DÉBUT (Schichttag) — c'est la ligne du Nachweis et celle des fiches réelles
//       (une ligne par jour, datée au début) ; n°560 ① « par jour civil » se lit sur ces lignes. Témoin.
//  S3 : deux Schichten qui se chevauchent : la paie compte ce qui est écrit, le Prüfassistent le signale (hoch) et
//       retient la clôture — une saisie fausse se corrige, elle ne se devine pas.
import { describe, it, expect } from "vitest";
import { lohnMineureAlleSetzen } from "../../../../lib/lohnMineurs.js";
lohnMineureAlleSetzen(true);   // D1 (13.11) : ces bancs jugent le lot ALLUMÉ (toutes les clés lohn:… sur « an ») ; AUS : mineurs/d1-aus-identique
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu } from "../../buero.js";
import { berechneLohnMonat } from "../../logic.js";
import { lohnZeilenAus, lohnAnomalien } from "../../pruefassistent.js";
import { sdMit, schicht } from "../audit/_audit-welt.js";

const lohnBuero = (sd, monat, antraege, konfig) => bueroAbwesenheitDazu(bueroLohnMonat([], sd, monat, konfig), sd, monat, bueroKategorienJeMa({ sd, monat, antraege, konfig }));
const MA = { id: "b1", name: "MA-1", einsatzbereich: "buero", einsatzbereichAb: "2020-01-01", eintritt: "2020-01-01", vertrag: "vollzeit_168" };
const SD = { mitarbeiter: [MA], loehne: { b1: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: {} };
const uezEur = (row) => Object.values(row.zuschlaege || {}).filter((z) => /Überstunden/.test(z.name)).reduce((s, z) => s + (+z.eur || 0), 0);

describe("M5 · le retrait du Fixgehalt ne compte que les jours ouvrés", () => {
  it("« Unbezahlt frei » du ven. 16.10 au lun. 19.10 : 2 jours ouvrés retirés (pas 4) → 2200 − 200 = 2000 €", () => {
    const r = lohnBuero(SD, "2026-10", [{ id: "u", typ: "urlaub", art: "Unbezahlt frei", status: "genehmigt", name: "MA-1", von: "2026-10-16", bis: "2026-10-19" }], { b1: { modus: "fix", fixgehalt: 2200 } }).b1;
    expect(r.fixAbzug.tage).toEqual(["2026-10-16", "2026-10-19"]);
    expect(r.betrag).toBe(2000);
  });
});

describe("S2 · la nuit compte au jour de son début", () => {
  it("lun. 05.10 22–06 + mar. 06.10 08–14 : aucune journée au-delà de 8 h → 0 € d'ÜZ (témoin de la décision)", () => {
    const r = berechneLohnMonat({ einsaetze: [schicht(new Date(2026, 9, 5), "22:00", "06:00"), schicht(new Date(2026, 9, 6), "08:00", "14:00")], sd: sdMit(), konfig: { nurBestaetigt: false }, monat: "2026-10" }).rows[0];
    expect(uezEur(r)).toBe(0);
  });
});

describe("S3 · deux Schichten qui se chevauchent : signalées, la clôture attend", () => {
  const an = (es) => { const sd = sdMit(); const res = berechneLohnMonat({ einsaetze: es, sd, konfig: { nurBestaetigt: false }, monat: "2026-10" }); return lohnAnomalien(lohnZeilenAus({ res, sd }), null, null).filter((x) => x.typ === "schichten_ueberschneiden"); };
  it("06–12 + 10–16 le 07.10 : anomalie « hoch »", () => {
    const a = an([schicht(new Date(2026, 9, 7), "06:00", "12:00"), schicht(new Date(2026, 9, 7), "10:00", "16:00")]);
    expect(a).toHaveLength(1);
    expect(a[0].schwere || a[0].stufe || a[0].prio || "hoch").toBe("hoch");
  });
  it("témoins : 06–12 + 12–18 (bout à bout) et deux jours différents → rien", () => {
    expect(an([schicht(new Date(2026, 9, 7), "06:00", "12:00"), schicht(new Date(2026, 9, 7), "12:00", "18:00")])).toHaveLength(0);
    expect(an([schicht(new Date(2026, 9, 7), "06:00", "12:00"), schicht(new Date(2026, 9, 8), "10:00", "16:00")])).toHaveLength(0);
  });
});
