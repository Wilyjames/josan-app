// D1 · 24.12.2026 — geschlossen, wieder geöffnet, wieder geschlossen, dann ein Nachtrag : wer noch nicht ausgezahlt hat, zahlt die erste Korrektur nicht zweimal zurück.
// Erfundene Welt ; die Beträge rechnet die Lohnrechnung selbst (`berechneLohnMonat`), der Folgemonat trägt den Ausgleich der Kette (`ausgleichFuer`).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
const AN = vi.hoisted(() => new Set());
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => AN.has(k) }));
const MAGAZIN = vi.hoisted(() => ({ w: {}, log: [] }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), sGet: async (k, d) => structuredClone(MAGAZIN.w[k] ?? d), sSet: async (k, v) => { MAGAZIN.w[k] = structuredClone(v); return true; } }));
vi.mock("../../../lib/verlauf.js", async (o) => ({ ...(await o()), logEreignis: async (e) => { MAGAZIN.log.push(e); } }));
vi.mock("../../../lib/backup.js", async (o) => ({ ...(await o()), monatOeffnenSicherung: async () => ({ backup: { erstelltAm: "2026-12-01T00:00:00.000Z" } }) }));
vi.mock("../../notifications/repository.js", async (o) => ({ ...(await o()), notificationsRepository: { sende: async () => {} } }));
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { berechneLohnMonat } from "../logic.js";
import { schnappschuss } from "../../abschluss/logic.js";
import { ausgleichFuer, abschlussVorher, ausgezahltFrageNoetig, naechsterMonat } from "../lohnAusgleich.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import MonatsAbschluss from "../../abschluss/components/MonatsAbschluss.jsx";
import { queryClient } from "../../../data/queryClient.js";

const KEY = "lohn:schon_ausgezahlt_frage_1224", MA = { id: "m0", name: "Nora Erfunden", vertrag: "vollzeit_168" }, cent = (x) => Math.round(x * 100), p2 = (n) => String(n).padStart(2, "0");
let saat; const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
beforeEach(() => { saat = 1224; AN.clear(); MAGAZIN.w = {}; MAGAZIN.log = []; queryClient.clear(); });
afterEach(() => vi.useRealTimers());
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
/** Schließen wie der Schirm : abschlussVorher → schnappschuss. */
const zu = (ab, monat, res) => ({ ...(ab || {}), monat, status: "geschlossen", schnappschuss: schnappschuss({ monat, lohnRes: res, vorher: abschlussVorher({ monat, abschluss: ab }).vorher }), verlauf: [...((ab && ab.verlauf) || []), { aktion: "geschlossen" }] });
const auf = (ab, ausgezahlt) => ({ ...ab, status: "offen", wiedergeoeffnetAm: "x", ...(ausgezahlt ? { ausgezahlt } : {}), verlauf: [...ab.verlauf, { aktion: "geoeffnet" }] });
/** Der Folgemonat, wie er ausgezahlt wird : `n` = der Stand des Monats, `ab` = sein Abschluss. */
const folgemonat = (W, ab, n) => { const a = ausgleichFuer({ monat: W.folge, abschluesse: { [W.monat]: ab }, rechne: W.rechne(n), sd: W.sd }); return summe(W.rechne(n)(W.folge, a ? a.jeMa : null)); };

describe("D1 · der Ausgleich zählt ab dem Abschluss, der ausgezahlt wurde", () => {
  it("300 Monate, noch nicht ausgezahlt : gezahlt = verdient ; mit der ersten Photo fehlte die erste Korrektur ein zweites Mal", () => {
    let zuviel = 0, faelle = 0;
    for (let i = 0; i < 300; i++) {
      const W = welt(i), [b1, b2, b3] = [0, 1, 2].map((n) => summe(W.rechne(n)(W.monat))), nur = summe(W.rechne(2)(W.folge));
      expect(b2, W.monat).toBeLessThan(b1); expect(b3, W.monat).toBeLessThan(b2);
      const erst = zu(null, W.monat, W.rechne(0)(W.monat)), schluss = (antwort) => zu(auf(erst, antwort), W.monat, W.rechne(1)(W.monat));
      expect(b2 + folgemonat(W, schluss("nein"), 2), W.monat).toBe(b3 + nur);                       // Nein : auf den Cent
      const heute = folgemonat(W, schluss(null), 2); expect(b2 + heute, W.monat).toBe(b3 + nur - (b1 - b2)); zuviel += b1 - b2; faelle++;   // ohne Antwort : wie bisher, einmal zu viel abgezogen
      expect(folgemonat(W, schluss("ja"), 2), W.monat).toBe(heute); expect(b1 + heute, W.monat).toBe(b3 + nur);   // Ja (die erste Summe IST ausgezahlt) : wie bisher, und richtig
      expect(folgemonat(W, auf(erst, "nein"), 1), W.monat).toBe(nur);                               // noch offen : der Monat zahlt sich selbst
      expect(folgemonat(W, schluss("nein"), 1), W.monat).toBe(nur);                                 // geschlossen, kein Nachtrag : nichts auszugleichen
    }
    expect(faelle).toBe(300); /* 19.331,86 € wären ein zweites Mal abgezogen worden */ expect(zuviel).toBe(1933186);
  }, 120000);

  it("das Beispiel : 3.064,50 → 3.028,50, Nachtrag −36,00 : 36,00 statt 72,00", () => {
    const res = (b) => ({ rows: [{ name: MA.name, maId: MA.id, brutto: b }], summe: { brutto: b } }), M = "2026-11";
    const mit = (antwort) => { const ab = zu(auf(zu(null, M, res(3064.5)), antwort), M, res(3028.5)); return ausgleichFuer({ monat: "2026-12", abschluesse: { [M]: ab }, rechne: () => res(2992.5) }).summe.ausgleich; };
    expect(mit(null)).toBe(-72); expect(mit("ja")).toBe(-72); expect(mit("nein")).toBe(-36);
  });

  it("zweimal geöffnet : ein « Ja » bleibt und wird nicht mehr gefragt ; nach « Nein » wird wieder gefragt ; « alte Regel » nie", () => {
    const res = { rows: [{ name: MA.name, maId: MA.id, brutto: 100 }], summe: { brutto: 100 } }, a = zu(null, "2026-11", res);
    expect(ausgezahltFrageNoetig(a)).toBe(true); expect(ausgezahltFrageNoetig(auf(a, "nein"))).toBe(true); expect(ausgezahltFrageNoetig(auf(a, "ja"))).toBe(false);
    expect(ausgezahltFrageNoetig({ ...a, schnappschuss: { ...a.schnappschuss, bereitsAusgezahlt: { alteRegel: true, jeMitarbeiter: [] } } })).toBe(false);
    expect(ausgezahltFrageNoetig({ status: "geschlossen", schnappschuss: null })).toBe(false);
  });

  it("das Magazin : die Antwort steht im Monat, im Verlauf und im Journal ; ein « Ja » wird nie zu « Nein »", async () => {
    vi.useFakeTimers({ now: new Date("2027-01-10T09:00:00Z"), toFake: ["Date"] });
    const S = () => MAGAZIN.w[ABSCHLUSS_KEY]["2026-11"], photo = schnappschuss({ monat: "2026-11", lohnRes: { rows: [{ name: MA.name, maId: MA.id, brutto: 100 }], summe: { brutto: 100 } } });
    MAGAZIN.w[ABSCHLUSS_KEY] = { "2026-11": { monat: "2026-11", status: "geschlossen", schnappschuss: photo, verlauf: [] } };
    const oeffne = (ausgezahlt) => abschlussRepository.oeffnen({ monat: "2026-11", grund: "Probe", akteur: "Chefin", rolle: "chefin", ausgezahlt });
    await oeffne("nein"); expect(S()).toMatchObject({ status: "offen", ausgezahlt: "nein" }); expect(S().verlauf.at(-1).ausgezahlt).toBe("nein"); expect(MAGAZIN.log.at(-1).details.ausgezahlt).toBe("nein");
    MAGAZIN.w[ABSCHLUSS_KEY]["2026-11"].status = "geschlossen"; await oeffne("ja"); expect(S().ausgezahlt).toBe("ja");
    MAGAZIN.w[ABSCHLUSS_KEY]["2026-11"].status = "geschlossen"; await oeffne("nein"); expect(S().ausgezahlt).toBe("ja");
    MAGAZIN.w[ABSCHLUSS_KEY] = { "2026-11": { monat: "2026-11", status: "geschlossen", schnappschuss: photo, verlauf: [] } }; await oeffne(undefined); expect("ausgezahlt" in S()).toBe(false);   // ohne Frage : Byte für Byte wie bisher
  });

  it("der Schirm bleibt ohne die Clé wie er war", () => {
    queryClient.setQueryData(["abschluss", "2026-08"], { status: "geschlossen", schnappschuss: null, verlauf: [] });
    const html = () => renderToStaticMarkup(<QueryClientProvider client={queryClient}><MonatsAbschluss monat="2026-08" monatLabel="August 2026" pruefung={null} lohnRes={null} drole="master" /></QueryClientProvider>);
    const aus = html(); AN.add(KEY); expect(html()).toBe(aus); expect(aus).toContain("Monat wieder öffnen");   // die Frage steht erst im geöffneten Formular
  });
});
