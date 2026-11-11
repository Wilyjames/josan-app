// ============================================================
//  AUDIT DU DOMAINE zeitbefund · 11.11.2026 — ⑤ QUAND ? EN HEURE DE BERLIN.
//
//  L'audit du 10.11 (ln m6) a déjà corrigé l'horodatage du décompte
//  (`berlinZeit`). Trois autres endroits du même écran écrivaient encore
//  l'horodatage BRUT du magasin, ISO et UTC :
//    · la provenance d'une case dépliée (Entrée) ;
//    · « Herkunft » dans « Verlauf dieser Zelle » ;
//    · chaque ligne du « Journal ».
//  MESURÉ AVANT (rouge sur ee22ef58b5) : une présence qualifiée le 11.11.2026 à
//  00:13 (Berlin) se lisait « 2026-11-10T23:13:08.458Z » — la VEILLE, une heure
//  plus tôt, dans un format qu'aucun Einsatzleiter ne lit. Et la bande de la
//  clôture nommait le jour d'un décompte « 2026-10-25 » au lieu de « 25.10.2026 ».
//  MONDE INVENTÉ.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { leererZeitbefund } from "../logic.js";
import { zeilenAus, zellId } from "../zeiterfassung.js";
import Zeiterfassung, { HistorieTafel, ZeiterfassungZeile } from "../components/Zeiterfassung.jsx";

const WANN = "2026-11-10T23:13:08.458Z";     // = 11.11.2026, 00:13 à Berlin
const BERLIN = "11.11.2026, 00:13";
const quelle = { wer: "Einsatzleitung (erfunden)", wann: WANN, kanal: "einsatzleiter" };

function befund() {
  const zb = leererZeitbefund({ sid: "S-Z", tag: "2026-11-10", person: { name: "Testperson Fiktiv" },
    ort: { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 } });
  zb.plan = { von: "07:00", bis: "15:00", netto: 450, funktion: "100 SI", baustelle: "OT-PRÜFSTAND", kunde: null, status: null };
  zb.praesenz = { status: "anwesend", grund: null, quelle };
  zb.ist = { von: "07:00", bis: "15:00", pause: null, abgleich: "ok", planNetto: 450, ts: WANN, quelle };
  return zb;
}
const mitClient = (kind) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, kind));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("audit zeitbefund ⑤ · « Verlauf dieser Zelle » : Herkunft und Journal", () => {
  const zeile = () => zeilenAus({ zeitbefunde: [befund()], klaerungen: [] })[0];
  const verlauf = (z) => [{ ts: WANN, aktion: "zeitbefund_qualifiziert", akteur: "Einsatzleitung (erfunden)", ref: { id: z.id } }];

  it("die Herkunft nennt den Zeitpunkt in Berliner Zeit, nicht den rohen UTC-Stempel", () => {
    const z = zeile();
    const html = renderToStaticMarkup(h(HistorieTafel, { zeile: z, verlauf: verlauf(z), onSchliessen: () => {} }));
    expect(html).toContain(`Einsatzleitung (erfunden) · ${BERLIN}`);
    expect(html).not.toContain("2026-11-10T23:13");
  });

  it("jede Journalzeile ebenso — und ihr Tag ist der 11., nicht der 10.", () => {
    const z = zeile();
    const html = renderToStaticMarkup(h(HistorieTafel, { zeile: z, verlauf: verlauf(z), onSchliessen: () => {} }));
    const journal = html.slice(html.indexOf("Journal"));
    expect(journal).toContain(`<li>${BERLIN} · `);
    expect(journal).not.toContain("10.11.2026");
  });

  it("eine Journalzeile ohne Zeitstempel sagt « unbekannt », nie « — » oder leer", () => {
    const z = zeile();
    const html = renderToStaticMarkup(h(HistorieTafel, { zeile: z, verlauf: [{ aktion: "zeitbefund_qualifiziert", ref: { id: z.id } }], onSchliessen: () => {} }));
    expect(html.slice(html.indexOf("Journal"))).toContain("<li>unbekannt · ");
  });
});

describe("audit zeitbefund ⑤ · die aufgeklappte Zelle (Eingabetaste)", () => {
  it("die Herkunft der Spalte steht in Berliner Zeit", () => {
    const z = zeilenAus({ zeitbefunde: [befund()], klaerungen: [] })[0];
    const html = mitClient(h("table", null, h("tbody", null, h(ZeiterfassungZeile, { z, darf: true, refus: "", laeuft: false,
      sicht: "durchfuehrung", zelle: "", setZelle: () => {}, offen: zellId(z.id, "praesenz"), setOffen: () => {},
      onPraesenz: () => {}, onIst: () => {}, onDurchfuehrung: () => {}, onKorrektur: () => {}, onHistorie: () => {}, onKlaerung: null }))));
    const detail = html.slice(html.indexOf('data-anker="ze-detail"'));
    expect(detail).toContain(`Einsatzleitung (erfunden) · ${BERLIN}`);
    expect(html).not.toContain("2026-11-10T23:13");
  });
});

describe("audit zeitbefund ⑤ · die Leiste des Abschlusses nennt den Tag deutsch", () => {
  it("« 25.10.2026 », nicht « 2026-10-25 »", () => {
    const zb = befund();
    zb.tag = "2026-10-25";
    zb.korrekturen = [{ id: "a-1", art: "abrechnung", minuten: 420, kategorie: "sonstiges", text: "früher Schluss (erfunden)",
      vorschlagMinuten: 450, ts: "2026-10-26T08:00:00.000Z", akteur: "Lohn (erfunden)", rolle: "lohn", version: 1,
      gesehen: null, gesehenVon: null, zurueckgenommen: null }];
    const html = mitClient(h(Zeiterfassung, { zeitbefunde: [zb], monat: "2026-10", sicht: "lohn", drole: "lohn",
      klaerungen: [], anwesen: {}, ist: {}, durchfuehrung: {}, antraege: [], conf: {} }));
    const a = html.indexOf('data-anker="ze-abschluss-ungesehen-zeile"');
    expect(a).toBeGreaterThan(-1);
    const leiste = html.slice(a, html.indexOf("</li>", a));
    expect(leiste).toContain("25.10.2026");
    expect(leiste).not.toContain("2026-10-25");
  });
});

describe("audit zeitbefund ⑥ · der Satz ohne Herkunft ist richtiges Deutsch", () => {
  it("« Kein Wert dieser Zelle … » (vorher : « Keiner Wert … »)", () => {
    const zb = befund();
    zb.praesenz = { status: "offen", grund: null, quelle: null };
    zb.ist = null;
    const z = zeilenAus({ zeitbefunde: [zb], klaerungen: [] })[0];
    const html = renderToStaticMarkup(h(HistorieTafel, { zeile: z, verlauf: [], onSchliessen: () => {} }));
    expect(html).toContain("Kein Wert dieser Zelle trägt bisher eine Herkunft.");
    expect(html).not.toContain("Keiner Wert");
  });
});
