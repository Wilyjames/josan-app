// 23.12.2026 — ce que les anciens lots « Grundlage, Stil » avaient encore d'utile : les cartes
// « Jetzt zurückbringen » (m4/t42-p106-1114) et une lecture tombée qui se dit (fix/luecken-fehlertexte-k1b). Données inventées.
import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { rueckgabeKartenAus } from "../../modules/chat/maKanaele/todoKarten.js";
import { materialKartenLesen } from "../../modules/chat/maKanaele/materialKarten.js";
import MaTodoKarten from "../../modules/chat/maKanaele/MaTodoKarten.jsx";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import MaAnschlaege from "../../modules/anschlaege/components/MaAnschlaege.jsx";
import LeitstandDoppelbelege from "../../modules/kraftstoff/components/LeitstandDoppelbelege.jsx";

afterEach(() => _leseFehlerVergessen());
const bild = (el) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, el));

const INV = [{ id: "A1", name: "Signalhorn", bestand: 5 }];
const ausgabe = (o = {}) => ({ id: "b1", typ: "ausgabe", artikelId: "A1", artikelName: "Signalhorn", menge: 1, baustelle: "Musterfeld", empfaenger: "Max Muster", empfaengerId: "ma-1", ts: "2026-12-01T08:00:00Z", rueckgabeBis: "2026-12-30", ...o });

describe("Material zurückbringen im Material-Faden", () => {
  it("nur, was noch bei der Person ist und ein Rückgabedatum hat", () => {
    const mein = [{ artikelId: "A1", baustelle: "Musterfeld", name: "Signalhorn", menge: 1 }];
    const [k] = rueckgabeKartenAus(mein, [ausgabe()], "max muster");
    expect(k.abteilung).toBe("material");
    expect(k.zeilen).toEqual(["Zurück bis 30.12.2026"]);
    expect(k.knoepfe.map((b) => b.label)).toEqual(["Jetzt zurückbringen", "Bitte abholen"]);
    expect(rueckgabeKartenAus(mein, [ausgabe({ rueckgabeBis: "" })], "Max Muster")).toEqual([]);
    expect(rueckgabeKartenAus(mein, [ausgabe({ empfaenger: "Anna Beispiel" })], "Max Muster")).toEqual([]);
    expect(rueckgabeKartenAus([{ ...mein[0], menge: 0 }], [ausgabe()], "Max Muster")).toEqual([]);
  });
  it("steht im Faden Material, mit dem Knopf zurück", async () => {
    const repo = { uebersicht: vi.fn(async () => ({ inventar: INV, bewegungen: [ausgabe()] })) };
    const karten = await materialKartenLesen({ abteilung: "material", name: "Max Muster", id: "ma-1", repo });
    const b = bild(h(MaTodoKarten, { anfang: karten, abteilung: "material", me: { id: "ma-1", name: "Max Muster" }, tt: (t) => t }));
    expect(b).toContain("Signalhorn"); expect(b).toContain("Jetzt zurückbringen"); expect(b).toContain("Zurück bis 30.12.2026");
  });
  it("in den anderen Fäden wird das Material nicht gelesen ; eine gefallene Lesung zeigt nichts", async () => {
    const repo = { uebersicht: vi.fn(async () => { throw new Error("Netz"); }) };
    expect(await materialKartenLesen({ abteilung: "ln", name: "Max Muster", repo })).toEqual([]);
    expect(repo.uebersicht).not.toHaveBeenCalled();
    expect(await materialKartenLesen({ abteilung: "material", name: "Max Muster", repo })).toEqual([]);
  });
});

describe("nicht gelesen ist nicht leer", () => {
  it.each([["state:anschlaege", h(MaAnschlaege, { me: { id: "ma-1", name: "Max Muster" } }), "Die Aushänge konnten nicht geladen werden."],
    ["state:fuelreq", h(LeitstandDoppelbelege, { drole: "kraftstoff" }), "Die doppelten Tankbelege konnten nicht geladen werden."]])("%s : gelesen und leer → nichts ; gefallen → Satz und Knopf", (quelle, el, satz) => {
    expect(bild(el)).toBe("");
    leseFehlerMelden(quelle, new TypeError("Failed to fetch"));
    expect(bild(el)).toContain(satz);
    expect(bild(el)).toContain("Erneut laden");
  });
  it("Tank-Anfrage und Büro : der leere Satz geht über leerSatz", () => {
    expect(readFileSync("src/modules/kraftstoff/components/KraftstoffAnfrage.jsx", "utf8")).toContain('tt(leerSatz("Keine anstehende Schicht gefunden');
    expect(readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8")).toContain('tt(leerSatz("Kein Eintrag in diesem Monat.", BUERO_KEY))');
  });
});
