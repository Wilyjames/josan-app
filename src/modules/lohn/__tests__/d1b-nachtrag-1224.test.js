// D1b · 24.12.2026 — ein Nachtrag in einem geschlossenen, nie geöffneten Monat : der Folgemonat gleicht aus, wenn die Photo das Zeichen trägt (lohn:nachtrag_ausgleich_1224).
// Erfundene Welt, gerechnet mit der Lohnrechnung selbst.
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { berechneLohnMonat } from "../logic.js";
import { schnappschuss } from "../../abschluss/logic.js";
import { ausgleichFuer, lohnAusgleich, naechsterMonat } from "../lohnAusgleich.js";

const MA = { id: "m0", name: "Nora Erfunden", vertrag: "vollzeit_168" }, cent = (x) => Math.round(x * 100), p2 = (n) => String(n).padStart(2, "0");
let saat = 1225; const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
/** `tage` Schichten im Monat, je `min` Minuten (hier nie unter 8 Stunden : darunter füllt die Tagesgarantie auf). */
const einsaetze = (monat, tage, min) => Array.from({ length: tage }, (_, i) => { const n = min(i), bis = `${p2(8 + Math.floor(n / 60))}:${p2(n % 60)}`, d = new Date(`${monat}-${p2(i + 1)}T00:00:00.000Z`), mo = new Date(d); mo.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return { id: `${monat}-${i}`, name: MA.name, maId: MA.id, monday: mo.toISOString(), tag: (d.getUTCDay() + 6) % 7, date: d, funktion: "100 SI", von: "08:00", bis, net: n, uhrzeit: `08:00-${bis}`, baustelle: "Probe", anr: "P-1", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; });
const summe = (r) => r.rows.reduce((s, z) => s + cent(z.brutto), 0);
/** Ein erfundener Monat und sein Folgemonat : drei Stände (Abschluss 1, Abschluss 2, nach dem Nachtrag). */
function welt(i) {
  const monat = `${2027 + Math.floor(i / 12)}-${p2((i % 12) + 1)}`, folge = naechsterMonat(monat), tage = 6 + (i % 8), sd = normSd({ mitarbeiter: [MA], loehne: { m0: { std: 15 + Math.floor(zufall() * 900) / 100 } } });
  const k1 = 15 * (1 + Math.floor(zufall() * 16)), k2 = 15 * (1 + Math.floor(zufall() * 16)), konfig = { nurBestaetigt: false };
  const stand = [einsaetze(monat, tage, () => 720), einsaetze(monat, tage, (j) => 720 - (j === 0 ? k1 : 0)), einsaetze(monat, tage, (j) => 720 - (j === 0 ? k1 : j === 1 ? k2 : 0))];
  const rechne = (n) => (m, ausgleichJeMa) => berechneLohnMonat({ einsaetze: m === monat ? stand[n] : einsaetze(m, 8, () => 480), sd, konfig, monat: m, ...(ausgleichJeMa ? { ausgleichJeMa } : {}) });
  return { monat, folge, rechne, sd };
}
const zu = (monat, res, zaehlt) => ({ monat, status: "geschlossen", schnappschuss: schnappschuss({ monat, lohnRes: res, nachtragZaehlt: !!zaehlt }), verlauf: [{ aktion: "geschlossen" }] });
const folge = (W, abschluesse, n) => { const a = ausgleichFuer({ monat: W.folge, abschluesse, rechne: W.rechne(n), sd: W.sd }); return { a, cent: summe(W.rechne(n)(W.folge, a ? a.jeMa : null)) }; };

describe("D1b · ein Nachtrag nach dem Abschluss", () => {
  it("300 Monate : gezahlt = verdient, auf den Cent ; ohne das Zeichen blieb der Unterschied liegen ; ohne Nachtrag ändert sich nichts", () => {
    let verloren = 0;
    for (let i = 0; i < 300; i++) {
      const W = welt(i), rauf = i % 2, vor = rauf ? 2 : 0, nach = rauf ? 0 : 2;   // jeder zweite Nachtrag gibt Stunden dazu
      const b1 = summe(W.rechne(vor)(W.monat)), b2 = summe(W.rechne(nach)(W.monat)), nur = summe(W.rechne(nach)(W.folge)), ab = (z) => ({ [W.monat]: zu(W.monat, W.rechne(vor)(W.monat), z) });
      expect(b1, W.monat).not.toBe(b2);
      const mit = folge(W, ab(true), nach), ohne = folge(W, ab(false), nach);
      expect(b1 + mit.cent, W.monat).toBe(b2 + nur); expect(mit.a.nachtrag).toBe(true);
      expect(ohne, W.monat).toEqual({ a: null, cent: nur }); verloren += Math.abs(b2 - b1);
      expect(folge(W, ab(true), vor), W.monat).toEqual({ a: null, cent: nur });   // nichts geändert : byteweise wie ohne
    }
    expect(verloren).toBe(3544625);   // 35.446,25 € blieben ohne das Zeichen liegen (mal der Person, mal dem Haus)
  }, 120000);

  it("auch der Folgemonat ist schon zu : der Unterschied wandert in den ersten offenen", () => {
    const res = (b) => ({ rows: [{ name: MA.name, maId: MA.id, brutto: b }], summe: { brutto: b } });
    const abschluesse = { "2026-10": zu("2026-10", res(1000), true), "2026-11": zu("2026-11", res(2000), true) }, heute = { "2026-10": 964, "2026-11": 2000 };
    const rechne = (m, je) => res(heute[m] + (je ? [...je.values()].reduce((s, z) => s + z.ausgleich, 0) : 0));
    expect(ausgleichFuer({ monat: "2026-12", abschluesse, rechne }).summe.ausgleich).toBe(-36);
  });

  it("nicht geladen ist nicht « alles zurück » ; eine Photo ohne Zeichen bleibt, was sie war", () => {
    const ab = zu("2026-11", { rows: [{ name: MA.name, maId: MA.id, brutto: 100 }], summe: { brutto: 100 } }, true);
    expect(lohnAusgleich({ monat: "2026-11", abschluss: ab, res: { rows: [] } })).toBe(null);
    const { nachtragZaehlt, ...alt } = ab.schnappschuss; expect(nachtragZaehlt).toBe(true);
    expect(lohnAusgleich({ monat: "2026-11", abschluss: { ...ab, schnappschuss: alt }, res: { rows: [{ name: MA.name, maId: MA.id, brutto: 64 }] } })).toBe(null);
  });
});
