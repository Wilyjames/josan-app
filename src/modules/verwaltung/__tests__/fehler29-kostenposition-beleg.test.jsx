// ============================================================
//  FEHLER 29 · K19.8b (30.10.2026) — EINE KOSTENPOSITION KONNTE KEINEN
//  BELEG TRAGEN.
//
//  GEMESSEN AM SCHIRM (Cockpit-Test K19, Staging r363, 1440 px, Verwaltung ›
//  Kosten › „+ Kostenposition“): Das Formular hat Kategorie, Bezeichnung,
//  Betrag, Datum, Verteilung, Baustelle, Fahrzeug, Mitarbeiter, Speichern und
//  Abbrechen — und **kein Beleg- und kein Dateifeld**. Auch der Datenweg
//  kannte keines. Ein Beleg war also nicht bloß freiwillig, er war
//  **unmöglich**, während QCM **K19.8b = a** sagt: möglich, aber nicht
//  Pflicht. (Auslöser 6531502575, Fall 6531614253.)
//
//  KEINE REGRESSION, EINE LÜCKE. Das Feld hat es nie gegeben; ein
//  Verdachts-Commit gibt es darum nicht.
//
//  WAS DIESE BANK HÄLT:
//   ① der Datenweg: ein Beleg wird behalten und ist wieder lesbar;
//   ② er ist NICHT Pflicht — ohne Beleg speichert es wie bisher;
//   ③ R1, und das ist der Fallstrick: eine Änderung, die den Beleg nicht
//     nennt, hängt ihn nicht ab — und eine, die ihn nennt, darf ihn lösen;
//   ④ der Schirm zeigt den Beleg an der Position, mit einer Geste zum Öffnen;
//   ⑤ das Formular trägt das Feld, und „Speichern“ hängt nicht daran.
//
//  Die Welt ist erfunden. Kein Netz: der Speicher ist MEM (Demo-Pfad).
// ============================================================
import { describe, it, expect, beforeEach, beforeAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verwaltungRepository } from "../repository.js";
import { kostenFehler } from "../logic.js";
import VerwaltungBereich from "../components/VerwaltungBereich.jsx";

const SRC = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
/** Das Gebiet „4) KOSTEN“, mit dem Messer geschnitten — wie im Formatier-Banc. */
const KOSTEN_QUELLE = SRC.slice(SRC.indexOf("//  4) KOSTEN"), SRC.indexOf("//  5) MEDIZINISCHE UNTERLAGEN"));
const KOSTEN_CODE = KOSTEN_QUELLE.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");

const VERWALTUNG_LEER = {
  dokumentTypen: [], maDokumente: [], schulungen: [], urlaubKonto: {}, maFunktionen: {},
  medizinischZugriffe: [], psaArtikel: [], psaBestellungen: [],
  schulungenPapierkorb: [], dokumentTypenPapierkorb: [],
  psaArtikelPapierkorb: [], psaBestellungenPapierkorb: [],
  uebertragVerfallGebucht: {},
};

const MIT_BELEG = {
  id: "k-beleg", kategorie: "steuern", kategorieFrei: "", bezeichnung: "Kfz-Steuer 2026 (erfunden)",
  betrag: 1234.5, datum: "2026-03-14", baustelle: "", fahrzeugId: "", mitarbeiterId: "",
  verteilungsregel: "pro_kopf_tag", dateiId: "file-erfunden-1", fname: "steuerbescheid-erfunden.pdf",
};
const OHNE_BELEG = {
  id: "k-ohne", kategorie: "verpflegung", kategorieFrei: "", bezeichnung: "Verpflegung Nordbau (erfunden)",
  betrag: 365.25, datum: "2026-04-02", baustelle: "Nordbau (erfunden)", fahrzeugId: "", mitarbeiterId: "",
  verteilungsregel: "direkt",
};

function rendre(positionen) {
  queryClient.setQueryData(["verwaltung", "uebersicht"],
    { ...VERWALTUNG_LEER, kostenPositionen: positionen, kostenPapierkorb: [] });
  queryClient.setQueryData(["fuhrpark", "uebersicht"],
    { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [] });
  return renderToStaticMarkup(
    createElement(QueryClientProvider, { client: queryClient },
      createElement(VerwaltungBereich, {
        view: "kosten", mitarbeiter: [], toast: () => {}, akteur: "Verwaltung (erfunden)",
        baustellen: ["Nordbau (erfunden)"], drole: "verwaltung",
      })));
}

beforeAll(() => { setActiveLang("de"); });
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("① der Datenweg behält den Beleg", () => {
  it("ein Beleg, der mitgegeben wird, steht nachher an der Position", async () => {
    const k = await verwaltungRepository.kostenSpeichern({
      kategorie: "steuern", betrag: 1000, datum: "2026-03-14",
      dateiId: "file-erfunden-1", fname: "steuerbescheid-erfunden.pdf" });
    expect(k.dateiId).toBe("file-erfunden-1");
    expect(k.fname).toBe("steuerbescheid-erfunden.pdf");
    const u = await verwaltungRepository.uebersicht();
    const da = u.kostenPositionen.find((x) => x.id === k.id);
    expect(da.dateiId, "er ist auch nach dem Lesen noch da").toBe("file-erfunden-1");
    expect(da.fname).toBe("steuerbescheid-erfunden.pdf");
  });
});

describe("② er ist nicht Pflicht", () => {
  it("ohne Beleg speichert es wie bisher, und die Prüfung verlangt keinen", async () => {
    expect(kostenFehler({ kategorie: "steuern", betrag: 1000 }), "kein Beleg = kein Fehler").toBeNull();
    const k = await verwaltungRepository.kostenSpeichern({ kategorie: "steuern", betrag: 1000 });
    expect(k.id).toBeTruthy();
    expect(k.betrag).toBe(1000);
    // Drei Zustände: „kein Beleg“ wird GESCHRIEBEN, nicht geraten.
    expect(k.dateiId).toBeNull();
    expect(k.fname).toBeNull();
  });
});

describe("③ R1 — ein Beleg geht nicht beim Ändern verloren", () => {
  it("eine Änderung, die den Beleg nicht nennt, hängt ihn nicht ab", async () => {
    const k = await verwaltungRepository.kostenSpeichern({
      kategorie: "steuern", betrag: 1000, dateiId: "file-erfunden-1", fname: "steuerbescheid-erfunden.pdf" });
    const neu = await verwaltungRepository.kostenSpeichern({ id: k.id, kategorie: "steuern", betrag: 1200 });
    expect(neu.betrag).toBe(1200);
    expect(neu.dateiId, "der Beleg bleibt").toBe("file-erfunden-1");
    expect(neu.fname).toBe("steuerbescheid-erfunden.pdf");
  });
  it("wer ihn ausdrücklich leert, darf ihn lösen", async () => {
    const k = await verwaltungRepository.kostenSpeichern({
      kategorie: "steuern", betrag: 1000, dateiId: "file-erfunden-1", fname: "steuerbescheid-erfunden.pdf" });
    const leer = await verwaltungRepository.kostenSpeichern({ id: k.id, kategorie: "steuern", betrag: 1000, dateiId: null, fname: null });
    expect(leer.dateiId).toBeNull();
    expect(leer.fname).toBeNull();
  });
});

describe("④ der Schirm zeigt den Beleg an der Position", () => {
  it("mit Beleg: der Name steht da, mit einer Geste zum Öffnen", () => {
    const html = rendre([MIT_BELEG]);
    expect(html).toContain("steuerbescheid-erfunden.pdf");
    expect(html).toContain('data-anker="verwaltung.kosten-beleg-oeffnen"');
    expect(html).toContain("📎");
  });
  it("ohne Beleg: nichts erfunden, und die Position bleibt, wie sie war", () => {
    const html = rendre([OHNE_BELEG]);
    expect(html).not.toContain('data-anker="verwaltung.kosten-beleg-oeffnen"');
    expect(html).toContain("Verpflegung Nordbau (erfunden)");
    expect(html).toContain("365,25 €");
  });
});

describe("⑤ das Formular trägt das Feld, und „Speichern“ hängt nicht daran", () => {
  it("ein Dateifeld und der Anhängen-Knopf stehen im Gebiet KOSTEN", () => {
    expect(KOSTEN_CODE).toMatch(/type="file"/);
    expect(KOSTEN_CODE, "das Feld nimmt Bild oder PDF, wie die Pièce der Sektion 5").toMatch(/accept=/);
    expect(KOSTEN_CODE, "die Geste zum Anhängen ist benannt").toMatch(/data-anker="verwaltung\.kosten-beleg-anhaengen"/);
    expect(KOSTEN_CODE, "und die Geste, die ihn wieder löst").toMatch(/data-anker="verwaltung\.kosten-beleg-entfernen"/);
  });
  it("der Speichern-Knopf der Kostenposition ist an keinen Beleg gebunden", () => {
    const akt = KOSTEN_CODE.slice(KOSTEN_CODE.indexOf('data-anker="verwaltung-kosten-erfassen"'));
    const speichern = akt.slice(0, akt.indexOf("Abbrechen"));
    expect(speichern).toMatch(/onClick=\{speichern\}/);
    expect(speichern, "kein `disabled`, das einen Beleg verlangt").not.toMatch(/disabled=\{[^}]*(dateiId|fname)/);
  });
  it("die Beschriftung des Knopfs selbst sagt, dass er freiwillig ist", () => {
    const knopf = KOSTEN_CODE.slice(KOSTEN_CODE.indexOf('data-anker="verwaltung.kosten-beleg-anhaengen"'));
    const beschriftung = knopf.slice(0, knopf.indexOf("</button>"));
    expect(beschriftung, "nicht nur im Titel, sondern im sichtbaren Text").toMatch(/Beleg \(optional\)/);
  });
});
