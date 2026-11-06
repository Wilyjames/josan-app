// AUDIT rejeu (06.11) — cas adverses sur coord/lohn-buero. Données inventées.
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, netMinutes } from "../../../../lib/lohn.js";
import { nachweisMonat } from "../../nachweis.js";
import { bueroLohnMonat, bueroKategorienJeMa, bueroAbwesenheitDazu } from "../../buero.js";

const MA = { id: "p-wes", name: "P-Wes", vertrag: "werkstudent_80" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
const montag = (iso) => { const d = new Date(iso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const ein = (iso, i) => { const d = new Date(iso + "T00:00:00.000Z"); return { id: "e" + i, name: MA.name, maId: MA.id, monday: montag(iso) + "T00:00:00.000Z", tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: netMinutes("07:00", "15:30", d), baustelle: "P", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };

describe("L-B1 rejeu : Krank non payé SOUS le Soll", () => {
  const TAGE = ["01", "02", "05", "06", "07", "08", "09", "12"].map((d) => ein(`2026-10-${d}`, d));   // 8 × 8 h = 64 h < Soll 80
  const KRANK = [{ datum: "2026-10-26", kuerzel: "Krank", stunden: 8 }, { datum: "2026-10-27", kuerzel: "Krank", stunden: 8 }];
  const ohne = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: TAGE, azkVormonat: 40 });
  const mit = nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: TAGE, kategorien: KRANK, azkVormonat: 40 });
  it("mesure (n°104 : Krank non payé reste dans l'Ist, l'argent ne suit pas)", () => {
    console.log("RESULTAT", JSON.stringify({ ohne: { g: ohne.lohnkosten.gesamt, azk: ohne.azk }, mit: { g: mit.lohnkosten.gesamt, azk: mit.azk } }));
    expect(true).toBe(true);
  });
});

const lohn = (sd, monat, antraege, konfig) => bueroAbwesenheitDazu(bueroLohnMonat([], sd, monat, konfig), sd, monat, bueroKategorienJeMa({ sd, monat, antraege, konfig }));
describe("L-B2 rejeu : Wartezeit à cheval (EFZG §3 Abs. 3)", () => {
  const T = { id: "t1", name: "P-Tina", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01", eintritt: "2026-10-01", vertrag: "teilzeit_80" };
  const SDB = { mitarbeiter: [T], loehne: { t1: { std: 20 } }, zuschlaege: { feiertage: [] }, absenzRegeln: { teilzeit_80: { krank: false } } };
  const K = [{ id: "k", typ: "krank", status: "genehmigt", name: "P-Tina", von: "2026-10-27", bis: "2026-10-30" }];   // Di-Fr ; droit né le 29.10
  it("27-28.10 non payés, 29-30.10 payés → 2 × 4 h × 20 € = 160 €", () => {
    const r = lohn(SDB, "2026-10", K, { t1: { modus: "stunden", stundenWoche: 20 } }).t1;
    expect(r && r.abwesenheit ? r.abwesenheit.betrag : 0).toBe(160);
  });
  it("Fixgehalt pendant la Wartezeit : mesure", () => {
    const r = lohn(SDB, "2026-10", [{ ...K[0], von: "2026-10-20", bis: "2026-10-21" }], { t1: { modus: "fix", fixgehalt: 1600 } }).t1;
    const r0 = lohn(SDB, "2026-10", [], { t1: { modus: "fix", fixgehalt: 1600 } }).t1;
    console.log("FIX", JSON.stringify({ avec: r && r.betrag, sans: r0 && r0.betrag }));
    expect(true).toBe(true);
  });
});
