// ============================================================
//  COCKPIT-TEST · Kapitel 09 — K09.13 « Die zuständigen Bearbeiter verfolgen
//  offene Anträge und Unterlagen » (Josan_Cockpit_Beschreibung_DE.pdf, S. 09/32).
//
//  Am Schirm (Staging, Verwaltung, 30.10.2026, 390 px und Desktop) stehen im
//  Radar « WER IST NICHT PLANBAR » unter einer gesperrten Person bis zu
//  sechzehn gleiche Knöpfe « 📨 Dokument anfordern ». Welcher Knopf welches
//  Dokument anfordert, sagt erst der Dialog ; am Handy gibt es keinen Tooltip.
//  Der Code verspricht es anders (VerwaltungBereich.jsx, n°483) : « un bouton
//  par motif qui nomme un type … et chacun porte le nom du sien ».
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import VerwaltungBereich from "../../modules/verwaltung/components/VerwaltungBereich.jsx";

const TYPEN = [
  { id: "t-ba", name: "TEST-COCKPIT Bahnarzt", kategorie: "schein", pflicht: true, warnungTage: [30, 7] },
  { id: "t-hib", name: "TEST-COCKPIT Schein HIB", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["375"], warnungTage: [30, 7] },
];
const MA = { id: "ma-t", name: "TEST-COCKPIT MA", funktionen: ["375 HIB"], aktiv: true };
const LEER = {
  kostenPositionen: [], kostenPapierkorb: [], schulungen: [], urlaubKonto: {}, maFunktionen: { "ma-t": ["375 HIB"] },
  medizinischZugriffe: [], psaArtikel: [], psaBestellungen: [], schulungenPapierkorb: [], dokumentTypenPapierkorb: [],
  psaArtikelPapierkorb: [], psaBestellungenPapierkorb: [], uebertragVerfallGebucht: {},
  dokumentTypenStandardVersion: 99,
};

function radar() {
  queryClient.setQueryData(["verwaltung", "uebersicht"], { ...LEER, dokumentTypen: TYPEN, maDokumente: [] });
  queryClient.setQueryData(["fuhrpark", "uebersicht"],
    { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [] });
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(VerwaltungBereich, { view: "dokumente", mitarbeiter: [MA], toast: () => {}, akteur: "Verwaltung",
      drole: "verwaltung", einstellungen: { dokumentRegel: "auch_fehlend", mitarbeiter: [MA] } })));
}

beforeAll(() => { setActiveLang("de"); setVerlaufAkteur({ name: "Verwaltung", rolle: "verwaltung", drole: "verwaltung" }); });

describe("K09.13 · Jeder « Dokument anfordern »-Knopf sagt, welches Dokument er anfordert", () => {
  it("die gesperrte Person steht im Radar, mit beiden fehlenden Dokumenten", () => {
    const h = radar();
    expect(h).toContain("TEST-COCKPIT Bahnarzt (fehlt)");
    expect(h).toContain("TEST-COCKPIT Schein HIB (fehlt)");
  });
  it("die zwei Knöpfe tragen sichtbar den Namen ihres Dokuments, nicht zweimal denselben Text", () => {
    const knoepfe = [...radar().matchAll(/<button[^>]*data-anker="verwaltung\.dokument-anfordern"[^>]*>([\s\S]*?)<\/button>/g)]
      .map((m) => m[1].replace(/<[^>]+>/g, ""));
    expect(knoepfe.length).toBeGreaterThanOrEqual(2);
    expect(knoepfe.some((t) => t.includes("TEST-COCKPIT Bahnarzt"))).toBe(true);
    expect(knoepfe.some((t) => t.includes("TEST-COCKPIT Schein HIB"))).toBe(true);
    expect(new Set(knoepfe).size).toBe(knoepfe.length);
  });
});
