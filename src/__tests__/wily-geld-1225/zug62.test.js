// Z2, 26.12.2026 — vor Zug 62 gefunden : Sätze zum Leistungsnachweis und zu den Ausgaben gingen in « Nachricht senden », « Erinnern », « Öffnen » oder « Preis eintragen ». Erfundene Namen.
import { it, expect, vi, beforeEach } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { istAusgabe } from "../../modules/assistent/voll1224/ausgabe1226.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "assistent:handeln_1221": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
schalterLeserSetzen(() => KARTE); beforeEach(() => schalterLeserSetzen(() => KARTE));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { weg } = await import("./_banc.js");
const L = [
  ["lnb", "Mail Kunde Zwei, alle Nachweis, bitte schicken.", "lnmail_senden"], ["chefin", "Schick den Nachweis vom Bahnhof Beispielhausen an die Sakra.", "dk_senden"], ["chefin", "Leite den Nachweis Probeheim an die Sakra weiter und erinnere sie ans Unterschreiben.", "dk_senden"],
  ["lnb", "KW 51 wieder öffnen", "ln_woche_auf"], ["lnb", "Wily, informier den AG, dass wir am Gbf wegen Glatteis erst um zehn anfangen.", "meldungag"], ["lnb", "ag informiren testdorf arbeit abgebrochn", "meldungag"], ["chefin", "Bericht ganze Monat Dezember machen und schicken.", "monatsbericht"],
  ["chefin", "Warnleuchte neu, 45 Euro", "kosten_neu"], ["chefin", "kosten 72 euro absperbaken reperatur", "kosten_neu"], ["chefin", "Zwei neue Warnwesten, zusammen 22 Euro, das soll in die Ausgaben.", "kosten_neu"],
];
it("jeder Satz kommt an seiner Karte an", () => { expect(L.map(([d, s]) => [s, String(weg(s, d, { unterwegs, bueroBefehl }).id)])).toEqual(L.map(([, s, id]) => [s, id])); });
it("ein Preis bleibt ein Preis", () => {
  for (const s of ["Setz den Preis von Warnweste auf 12 Euro", "Helm neuer Preis 19,50", "Laut neuem Katalog zahlen wir pro Weste jetzt 8 Euro", "Gitter kostet ab jetzt 45 Euro", "neu gekauft, der Preis pro Stück ist 9 Euro"]) expect(istAusgabe(s), s).toBe(false);
  for (const s of ["Ich kaufen Helm 35 Euro", "15 Euro ausgegeben für Klebeband", "9,80 Euro aus eigener Tasche für Streusalz"]) expect(istAusgabe(s), s).toBe(true);
});
