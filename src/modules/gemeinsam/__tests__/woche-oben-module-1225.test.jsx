// 25.12.2026 · A4 (Ordre du Chef : « changer les dates pour voir les changements dans chaque module ») — die gewählte Woche in Fuhrpark, Unterkunft und Fahrgemeinschaft.
// Laufende Woche : nichts gefiltert. Andere Woche : der Reiter zeigt sie, eine Zeile sagt es, « Alle Wochen zeigen » gibt den Rest zurück. Erfundene Welt.
import { describe, it, expect } from "vitest"; import { renderToStaticMarkup } from "react-dom/server"; import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { kopfWocheVon } from "../../kraftstoff/kopfWoche1225.js"; import { spanneInWoche, inWoche } from "../../unterkunft/wocheOben1225.js";
import FgStatistik from "../../fahrgemeinschaft/components/FgStatistik.jsx"; import FgProbleme from "../../fahrgemeinschaft/components/FgProbleme.jsx"; import UnterkunftVertraege from "../../unterkunft/components/UnterkunftVertraege.jsx";
import FahrzeugBedarf from "../../fuhrpark/components/FahrzeugBedarf.jsx"; import { bedarfWochen } from "../../fuhrpark/planBedarf.js";

const LAUFEND = bedarfWochen(new Date())[0];
const woche = (montag) => ({ tag: `KW ${montag}`, monday: `${montag}T00:00:00`, blocks: [] });
const vor = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const ANDERE = vor(LAUFEND, -21);
const zeig = (el) => renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}>{el}</QueryClientProvider>), alle = (h, re) => [...h.matchAll(re)].map((m) => m[1]);

describe("die gewählte Woche in den anderen Modulen", () => {
  it("ein Zeitraum zählt, wenn er die Woche berührt ; offenes Ende läuft weiter", () => {
    const wf = { an: true, kopf: { montag: "2026-11-02" } };
    expect(spanneInWoche(wf, { von: "2026-10-01", bis: "2026-11-02" })).toBe(true);
    expect(spanneInWoche(wf, { von: "2026-11-08" })).toBe(true);
    expect(spanneInWoche(wf, { von: "2026-11-09" })).toBe(false);
    expect(spanneInWoche(wf, { von: "2026-10-01", bis: "2026-11-01" })).toBe(false);
    expect(inWoche(wf, ["2026-11-01", "2026-11-09"])).toBe(false); expect(inWoche(wf, ["2026-11-08"])).toBe(true);
    expect(inWoche({ an: false }, [])).toBe(true); expect(spanneInWoche({ an: false }, { von: "2099-01-01" })).toBe(true);
  });
  it("Fahrgemeinschaft › Probleme : andere Woche, eine Zeile, die Zahl oben bleibt die ganze", () => {
    const probleme = [{ id: "a", status: "offen", typ: "sonstiges", text: "Fall Eins", ts: `${ANDERE}T10:00:00Z` }, { id: "b", status: "offen", typ: "sonstiges", text: "Fall Zwei", ts: `${LAUFEND}T10:00:00Z` }];
    let h = zeig(<FgProbleme probleme={probleme} kopf={kopfWocheVon(woche(LAUFEND))} />);
    expect(h).toContain("Fall Eins"); expect(h).toContain("Fall Zwei"); expect(h).not.toContain("Alle Wochen");
    h = zeig(<FgProbleme probleme={probleme} kopf={kopfWocheVon(woche(ANDERE))} />);
    expect(h).toContain("Fall Eins"); expect(h).not.toContain("Fall Zwei"); expect(h).toContain("1 von 2"); expect(h).toContain("Alle Wochen zeigen"); expect(h).toMatch(/\(2 (<[^>]*>)*offen/);
  });
  it("Fahrgemeinschaft › Statistik : eine andere Woche zeigt « Woche », die laufende den Tag", () => {
    const an = (kopf, datum) => alle(zeig(<FgStatistik datum={datum} kopf={kopf} />), /<button[^>]*class="on"[^>]*>([^<]+)/g);
    expect(an(kopfWocheVon(woche(LAUFEND)), LAUFEND)).toEqual(["Tag"]); expect(an(kopfWocheVon(woche(ANDERE)), ANDERE)).toEqual(["Woche"]);
  });
  it("Unterkunft › Verträge : nur die Verträge, die in der Woche laufen", () => {
    const u = [{ id: "u1", name: "Haus Eins" }], v = [{ id: "v1", unterkunftId: "u1", partner: "P1", von: "2020-01-01", betrag: 1 }, { id: "v2", unterkunftId: "u1", partner: "P2", von: LAUFEND, betrag: 1 }];
    const karten = (h) => alle(h, /data-anker="verwaltung-unterkunft-vertrag" data-id="([^"]+)"/g);
    expect(karten(zeig(<UnterkunftVertraege unterkuenfte={u} vertraege={v} kopf={kopfWocheVon(woche(LAUFEND))} />))).toEqual(["v1", "v2"]);
    expect(karten(zeig(<UnterkunftVertraege unterkuenfte={u} vertraege={v} kopf={kopfWocheVon(woche(ANDERE))} />))).toEqual(["v1"]);
  });
  it("Fuhrpark › Bedarf : die gewählte Woche und die nächste", () => {
    const wochen = (h) => alle(h, /data-anker="fzbedarf-woche" data-montag="([^"]+)"/g); const p = { fp: {}, data: { weeks: [woche(ANDERE), woche(LAUFEND)], stammdaten: { mitarbeiter: [] } } };
    expect(wochen(zeig(<FahrzeugBedarf {...p} kopf={kopfWocheVon(woche(LAUFEND))} />))).toEqual([LAUFEND, vor(LAUFEND, 7)]);
    expect(wochen(zeig(<FahrzeugBedarf {...p} kopf={kopfWocheVon(woche(ANDERE))} />))).toEqual([ANDERE, vor(ANDERE, 7)]);
  });
});
