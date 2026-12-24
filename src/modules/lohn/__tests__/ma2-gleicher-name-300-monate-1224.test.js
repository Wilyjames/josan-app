// MA-2 · 24.12.2026 — 300 erfundene Monate, auf den Cent: lohn:gruppe_maid_1122 (die Lohnzeile folgt der Person, nicht dem Namen).
// Die Wahrheit ist derselbe Monat mit vier verschiedenen Namen. Dann bekommen zwei der vier denselben Namen, sonst ändert sich nichts.
//  ① ohne Namensgleiche: an = aus, die ganze Rechnung gleich; ② mit Namensgleichen, an: jede Person bekommt genau ihr Geld; ③ aus: der Fehler von heute, gezählt.
// Alle Namen, Sätze und Beträge sind erfunden.
import { describe, it, expect, vi, afterEach } from "vitest";
const schalter = vi.hoisted(() => ({ an: false }));
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => schalter.an && k === "lohn:gruppe_maid_1122" }));
import { lohnGruppeQuelleSetzen } from "../lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((k) => schalter.an && k === "lohn:gruppe_maid_1122");
import { normSd } from "../../../lib/lohn.js";
import { lohnEinsaetzeAus, lohnMonatKonfig, kategorienJeMaBauer } from "../lohnMonatQuelle.js";
import { azkAuszahlungJeMa } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat, abzuegeJeMitarbeiter, mitAbzuegen } from "../logic.js";

afterEach(() => { schalter.an = false; });
const p2 = (n) => String(n).padStart(2, "0"), cent = (x) => Math.round((+x || 0) * 100);
const IDS = ["g-1", "g-2", "g-3", "g-4"], VIER = ["Erfunden Eins", "Erfunden Zwei", "Erfunden Drei", "Erfunden Vier"], GLEICH = ["Erfunden Eins", "Erfunden Eins", "Erfunden Drei", "Erfunden Vier"];
const ZEITEN = ["06:00-14:00", "07:00-15:30", "06:00-18:00", "21:00-06:00", "08:00-12:00", "06:00-16:30"], VERTRAG = ["vollzeit_168", "vollzeit_168", "teilzeit_120", "minijob"];

/** Derselbe Monat für jede Namensliste: der Zufall hängt nur an der Nummer. */
function monatErfinden(i, namen) {
  let saat = 7919 * (i + 1); const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; }, ganz = (n) => Math.floor(zufall() * n);
  const jahr = 2027 + Math.floor(i / 12) % 3, mon = i % 12, monat = `${jahr}-${p2(mon + 1)}`, erster = new Date(jahr, mon, 1), montag1 = new Date(jahr, mon, 1 + ((8 - erster.getDay()) % 7));
  const tagVon = (w, d) => { const x = new Date(montag1); x.setDate(x.getDate() + 7 * w + d); return `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}`; };
  const weeks = [0, 1, 2].map((w) => ({ tag: `GN-${i}-${w}`, monday: tagVon(w, 0) + "T00:00:00.000Z", blocks: [0, 1].map((b) => {
    const wer = b === 0 ? [0, 2] : [1, 3], frei = IDS.map(() => Array.from({ length: 7 }, () => zufall() < 0.35));   // 1 und 2 nie im selben Kasten, 3 und 4 auch nicht
    return { titles: Array(7).fill("Musterbaustelle " + b), days: Array.from({ length: 7 }, () => ({ uhrzeit: ZEITEN[ganz(ZEITEN.length)], status: "Erfolgreich" })),
      pers: wer.map((k) => ({ perDay: Array.from({ length: 7 }, (_, d) => (frei[k][d] || d > 5 ? { funktion: "", gemeldet: "", abgerechnet: "", auto: "" } : { funktion: k === 0 ? "300 SAS" : "100 SI", gemeldet: namen[k], maId: IDS[k], abgerechnet: "", auto: "" })) })) };
  }) }));
  const sd = normSd({ mitarbeiter: IDS.map((id, k) => ({ id, name: namen[k], vertrag: VERTRAG[k] })), loehne: Object.fromEntries(IDS.map((id) => [id, { std: 14 + ganz(1200) / 100 }])) });
  const antraege = [], schulungen = [], vorschuss = [], kraftstoff = [];
  IDS.forEach((id, k) => {
    const w = ganz(3), d = ganz(4), von = tagVon(w, d), bis = tagVon(w, d + 1);
    if (zufall() < 0.5) antraege.push({ id: `u-${k}`, typ: zufall() < 0.6 ? "urlaub" : "krank", status: "genehmigt", name: namen[k], maId: id, mitarbeiterId: id, von, bis });
    if (zufall() < 0.3) schulungen.push({ mitarbeiterId: id, von: tagVon((w + 1) % 3, d), bis: tagVon((w + 1) % 3, d), stundenProTag: 8 });
    if (zufall() < 0.4) vorschuss.push({ typ: "vorschuss", name: namen[k], mitarbeiterId: id, status: "abgezogen", abzugMonat: monat, betrag: 20 + ganz(200) });
    if (zufall() < 0.3) kraftstoff.push({ status: "bestaetigt", monat, maName: namen[k], maId: id, betrag: 5 + ganz(60), grund: "Beleg" });
  });
  return { monat, sd, data: { weeks, stammdaten: sd }, antraege, schulungen, vorschuss, kraftstoff };
}
function rechnen(i, namen, an) {
  schalter.an = an;
  const M = monatErfinden(i, namen), einsaetze = lohnEinsaetzeAus(M.data).map((e) => ({ ...e })), fuer = kategorienJeMaBauer({ antraege: M.antraege, verwaltung: { schulungen: M.schulungen }, sd: M.sd, einsaetze });
  const azk = azkAuszahlungJeMa({ monat: M.monat, sd: M.sd, einsaetze, kategorienJeMaFuer: fuer });
  const res = berechneLohnMonat({ einsaetze, sd: M.sd, konfig: { ...lohnMonatKonfig({ nurBestaetigt: false }, null), bisTag: null, bisJetzt: null }, ist: {}, monat: M.monat, kategorienJeMa: fuer(M.monat), azkAuszahlungJeMa: azk });
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: M.vorschuss, kraftstoff: M.kraftstoff, monat: M.monat, fuhrpark: [], sd: M.sd }));
}
/** Je Person: Brutto, Abzüge, Auszahlung, bezahlte Abwesenheit, Schichten. */
const jePerson = (res) => Object.fromEntries(IDS.map((id) => { const z = res.rows.filter((A) => A.maId === id), s = (f) => cent(z.reduce((n, A) => n + (+f(A) || 0), 0)); return [id, [s((A) => A.brutto), s((A) => A.abzuege), s((A) => (A.auszahlung == null ? A.brutto : A.auszahlung)), s((A) => A.katStunden), z.reduce((n, A) => n + (A.count || 0), 0)]]; }));
const flach = (res) => JSON.stringify([res.rows, res.summe]);

describe("300 Monate: zwei Personen mit gleichem Namen", () => {
  it("① vier verschiedene Namen: eingeschaltet bewegt sich kein Cent, die Zeilen sind dieselben", () => {
    let brutto = 0, abzug = 0, abwesend = 0;
    for (let i = 0; i < 300; i++) { const a = rechnen(i, VIER, false), b = rechnen(i, VIER, true); expect(flach(b), `Monat ${i}`).toBe(flach(a));
      for (const w of Object.values(jePerson(a))) { brutto += w[0] > 0; abzug += w[1] > 0; abwesend += w[3] > 0; } }
    expect(Math.min(brutto, abzug, abwesend)).toBeGreaterThan(200);   // die Monate prüfen wirklich etwas
  }, 240000);
  it("② und ③ zwei gleiche Namen: an = die Wahrheit für jede Person; aus = der Fehler von heute", () => {
    let falschHeute = 0;
    for (let i = 0; i < 300; i++) {
      const wahr = jePerson(rechnen(i, VIER, false)); expect(jePerson(rechnen(i, GLEICH, true)), `Monat ${i}`).toEqual(wahr);
      if (JSON.stringify(jePerson(rechnen(i, GLEICH, false))) !== JSON.stringify(wahr)) falschHeute++;
    }
    expect(falschHeute).toBe(300);
  }, 240000);
});
