// S1-FRAGEN · erfundene Welt WIRTSCHAFT : das Bild kommt aus wirtschaftBild (die echte Rechnung) über erfundene Jahreszeilen ; Kostenpositionen in der Form der Statistik.
import { wirtschaftBild } from "../../../../../modules/planspiel1215/host/wirtschaftModell1222.js";
import { betrieb } from "./welt-betrieb-1225.js";

const zeile = (baustelle, anr, kosten, erloes, art, mehr = {}) => ({ baustelle, anr, kunde: "Muster AG", anzahl: 10, kosten, erloes, eingegangen: erloes, margeBasis: "rechnung", arbeitFehlt: false,
  _ct: { kosten: kosten * 100, erloes: erloes * 100, kraftstoff: 0, material: 0, unterkunft: 0, kfz: 0, pauschal: 0, sonstigeRest: 0, ...art }, ...mehr });
export const jahre = () => [{ jahr: "2026", zeilen: [
  zeile("Bahnhof Muster", "A-9001", 6000, 10000, { kraftstoff: 50000, material: 30000 }),
  zeile("Gleis Beispiel", "A-9001", 9000, 8000, { kraftstoff: 250000, material: 30000 }),
  zeile("Halle Probe", "A-9002", 1500, 0, { kraftstoff: 60000 }, { arbeitFehlt: true, kunde: "Probe GmbH" }),
] }];
/** wi-f34 (24.12) : Umsatz, Kosten und Gewinn je Woche und Monat, wie statistik/zeitraumLesen1224.js sie rechnet. */
const zeit = (nord, sued, posten, mehr = {}) => { const zeilen = [["Bahnhof Muster", ...nord], ["Gleis Beispiel", ...sued]].map(([baustelle, erloes, k]) => ({ baustelle, erloes, kosten: k, gewinn: erloes - k, marge: erloes ? Math.round((erloes - k) / erloes * 1000) / 10 : null })), S = (f) => zeilen.reduce((a, z) => a + z[f], 0), erloes = S("erloes"), k = S("kosten");
  return { erloes, kosten: k, gewinn: erloes - k, marge: erloes ? Math.round((erloes - k) / erloes * 1000) / 10 : null, ohneLohn: false, anteilig: false, fehlt: [], posten: posten.map(([label, betrag]) => ({ label, betrag })), zeilen, ...mehr }; };
export const zeiten = () => ({
  "monat:2026-12": zeit([5000, 3000], [2000, 3500], [["Arbeitskosten", 4500], ["Kraftstoff", 1500], ["Material", 500]]), "monat:2026-11": zeit([6000, 3000], [4000, 2500], [["Arbeitskosten", 4000], ["Kraftstoff", 900], ["Material", 600]]), "monat:2026-10": zeit([4000, 3000], [3000, 2000], [["Arbeitskosten", 4000], ["Kraftstoff", 1000]]),
  "woche:2026-12-14": zeit([1500, 900], [500, 800], [["Arbeitskosten", 1300], ["Kraftstoff", 400]], { anteilig: true }), "woche:2026-12-07": zeit([2000, 800], [0, 300], [["Arbeitskosten", 900], ["Kraftstoff", 200]]),
});
/** wi-f35 (24.12) : die Zahlen der Statistik für jede Zeit, ausgerechnet aus einer kleinen Regel (Monat m : Muster AG m × 1.000 € Umsatz, Probe GmbH 500 €). Ein Schlüssel, den der Leser verlangt, ist immer da. */
const POSTEN = [["lohn", "Arbeitskosten", 0.5], ["kraftstoff", "Kraftstoff", 0.1], ["unterkunft", "Unterkunft", 0.05], ["material", "Material", 0.05], ["kfz", "Kfz-Kosten", 0.04]];
export const geldVon = (key) => { const [art, z] = key.split(":"), M = art === "monat" ? [+z.slice(5)] : art === "quartal" ? [0, 1, 2].map((i) => (+z.slice(5) - 1) * 3 + 1 + i) : art === "jahr" ? Array.from({ length: 12 }, (_, i) => i + 1) : [1], f = z.startsWith("2025") ? 0.5 : 1, u1 = M.reduce((a, m) => a + m * 1000, 0) * f, u2 = M.length * 500 * f;
  const zl = (baustelle, kunde, anr, erloes, kosten) => ({ baustelle, kunde, anr, erloes, kosten, gewinn: erloes - kosten, marge: null, kraftstoff: erloes * 0.08, material: erloes * 0.05, unterkunft: 0, kfz: 0 }), zeilen = [zl("Bahnhof Muster", "Muster AG", "A-9001", u1, u1 * 0.6), zl("Gleis Beispiel", "Probe GmbH", "A-9002", u2, u2 * 1.4)], erloes = u1 + u2, k = u1 * 0.6 + u2 * 1.4;
  return { erloes, kosten: k, gewinn: erloes - k, marge: null, ohneLohn: false, anteilig: false, fehlt: [], posten: POSTEN.map(([key2, label, q]) => ({ key: key2, label, betrag: erloes * q })), positionen: [{ label: "Hotel Probe", ort: "Bahnhof Muster", datum: "", betrag: 900 }, { label: "Muster-Kabel", ort: "", datum: "", betrag: 300 }], zeilen }; };
export const stundenVon = (key) => { const n = key.startsWith("jahr") ? 10 : key.startsWith("quartal") ? 3 : key.startsWith("woche") || key.startsWith("tag") ? 0.25 : 1, g = (name, h, s, nacht = 0) => ({ name, min: h * 60 * n, n: s * n, nacht: nacht * n, nachtMin: nacht * 240 * n });
  return { min: 6000 * n, plan: 6000 * n, dann: /2026-12|2026-4|jahr:2026/.test(key) ? 600 * n : 0, ohneIst: 0, schichten: 12 * n, schichtenDann: /2026-12|2026-4|jahr:2026/.test(key) ? 4 : 0, nacht: 1200 * n, nachtschichten: 5 * n, nachtDann: /2026-12|2026-4|jahr:2026/.test(key) ? 2 : 0, wochenende: 600 * n, tage: 10 * n, kopfTage: 25 * n, je: { person: [g("Max Muster", 60, 7), g("Beispiel Ben", 40, 5)], baustelle: [g("Bahnhof Muster", 70, 8, 5), g("Gleis Beispiel", 30, 4)], kunde: [g("Muster AG", 70, 8, 5), g("Probe GmbH", 30, 4)], funktion: [g("150 SA", 55, 6), g("200 SIPO", 45, 6, 5)], auftrag: [g("A-9001", 70, 8), g("A-9002", 30, 4)] } }; };
export const zahlen = () => ({ geld: new Proxy({}, { get: (_, k) => geldVon(String(k)) }), stunden: new Proxy({}, { get: (_, k) => stundenVon(String(k)) }) });
const kosten = (id, kategorie, betrag, datum, mehr = {}) => ({ id, kategorie, betrag, datum, bezeichnung: "", quelle: "Kraftstoff", ...mehr });
export const quellen = () => {
  const b = wirtschaftBild({ projekte: [], jahre: jahre(), forderungen: [], registerGelesen: true, heute: "2026-12-16", weeks: [], nachtraege: [], entscheidungen: [], kataloge: {}, lvDaten: null });
  return {
    wirtschaftBild: { baustellen: b.baustellen, jahre: b.jahre, wochenFehlen: 0, gesamt: b.gesamt, quellen: b.quellen },
statistikZeit: { zeiten: zeiten() }, statistikZahlen: zahlen(),
mietmaterial: [{ id: "x1", bezeichnung: "Bagger", menge: 2, beginn: "2026-12-07", preisArt: "tag", preis: 10, nebenkosten: [{ art: "lieferung", betrag: 50 }] }, { id: "x2", bezeichnung: "Zaun", menge: 3, beginn: "2026-11-20", rueckgabeIst: "2026-11-30", preisArt: "pauschal", preis: 300, nebenkosten: [] }, { id: "x3", bezeichnung: "Lampe", menge: 1, beginn: "2026-12-01", preisArt: "tag" }],
    // FONCTIONS-1 24.12 : zwei erfundene Zeilen der Rentabilität
    betriebZahlen: new Proxy({}, { get: (_, k) => (betrieb.krank[k] ? { ...betrieb.krank[k], ...betrieb.nurWagen[k] } : undefined) }),
    zahlDetail: { periode: "jahr", fuer: (periode, anker) => ({ periode, anker, weeks: [], alleKosten: [], geld: { all: [], forderungen: [] }, res: { pauschal: {}, zeilen: [{ baustelle: "Bahnhof Muster", erloes: 100, kosten: 150, material: 150, gewinn: -50, marge: -50, herkunft: [] }], summe: { erloes: 100, kosten: 150, material: 150, gewinn: -50, marge: -50, seaue: [] } } }) },
    kostenFehlen: [{ key: "material", name: "Material", view: "material", stand: "fehlt", da: 2, eintraege: [{ art: "preis", id: "a", name: "Warnweste", einheit: "Stück", raus: 0 }], teile: ["1 Artikel ohne Preis"], text: "1 Artikel ohne Preis" }, { key: "psa", name: "PSA", view: "psakleidung", stand: "leer", da: 0, eintraege: [], teile: [], text: "noch nichts eingetragen" }],
    wirtschaftKosten: {
      positionen: [
        ...[["06", 400], ["07", 410], ["08", 390], ["09", 405], ["10", 400], ["11", 900], ["12", 200]].map(([m, n]) => kosten(`k${m}`, "kraftstoff", n, `2026-${m}-10`, { baustelle: "Gleis Beispiel", zuordnung: "automatisch" })),
        kosten("p1", "material", 300, "2026-11-12", { bezeichnung: "Muster-Kabel", quelle: "Material" }),
        kosten("p2", "verwaltung", 120, "2026-10-05", { bezeichnung: "Muster-Porto", quelle: "" }),
      ], zuordnungen: { p2: { status: "abgelehnt" } }, einstellungen: { kostenmodell: {} },
    },
    wirtschaftBilanz: { wochen: [
      { woche: "2026-W51", montag: "2026-12-14", kw: 51, zeit: "2026-12-14T07:00:00Z", file: [{ id: "ln_fehlt:x1", regel: "ln_fehlt", text: "Leistungsnachweis Bahnhof Muster fehlt", schwere: "rot", anzahl: 1 }, { id: "lohn_ist_abweichung:x2", regel: "lohn_ist_abweichung", text: "GEHEIMER-LOHN", schwere: "rot", anzahl: 1 }] },
      { woche: "2026-W50", montag: "2026-12-07", kw: 50, zeit: "2026-12-07T07:00:00Z", file: [{ id: "tuev:x3", regel: "tuev", text: "TÜV Muster-Fahrzeug fällig", schwere: "rot", anzahl: 1 }, { id: "ln_fehlt:x1", regel: "ln_fehlt", text: "Leistungsnachweis Bahnhof Muster fehlt", schwere: "rot", anzahl: 1 }] },
    ] },
  };
};
