// 05.11.2026 · « DATEV-PNr. übernehmen » (Stundenlöhne) — Liste einfügen, Zeile für Zeile bestätigen.
// NUR ERFUNDENE NAMEN UND NUMMERN.
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { datevPnrPruefliste, datevPnrSperre } from "../../lib/datevPersonalnr.js";
import {
  pnrListeLesen, pnrVorschau, namensRang, datevPnrUebernehmen, uebernahmeAusfuehren, aktiveFiches, STATUS,
} from "../../modules/lohn/datevPnrUebernahme.js";
import DatevPnrUebernahme from "../../modules/lohn/components/DatevPnrUebernahme.jsx";
import VertragsWochenstunden from "../../modules/lohn/components/VertragsWochenstunden.jsx";

const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const HEUTE = "2026-11-05";
const sdBasis = () => ({
  mitarbeiter: [
    { id: "a", name: "Erika Beispiel" },
    { id: "b", name: "Jörg-Peter Mustermann" },
    { id: "c", name: "Hans-Jürgen Probe" },
    { id: "d", name: "Hans-Peter Probe" },
    { id: "e", name: "Otto Fiktiv", datevPersonalnr: "77" },
    { id: "f", name: "Lea Erfunden", datevPersonalnr: "12" },
    { id: "g", name: "Karl Alt", austritt: "2026-01-31" },
    { id: "h", name: "Theodora Kurzname" },
  ],
});
const vorschau = (text, wahl) => pnrVorschau(sdBasis(), text, { wahl, heute: HEUTE });
const status = (z) => z.map((x) => x.status);

afterEach(() => setVerlaufAkteur(null));

describe("① Lesen der eingefügten Liste", () => {
  it("Name;PNr, PNr;Name, Tab, Komma, Kopfzeile, leere Zeilen", () => {
    const z = pnrListeLesen("Name;PNr\nBeispiel, Erika;101\n\n202;Mustermann, Jörg-Peter\nProbe Hans\t303\nKurzname, Theo,404\r\n");
    expect(z.map((x) => [x.name, x.pnr])).toEqual([
      ["Beispiel, Erika", "101"], ["Mustermann, Jörg-Peter", "202"], ["Probe Hans", "303"], ["Kurzname, Theo", "404"]]);
  });
  it("Kopfzeile auch als « Personalnummer<TAB>Name » ; BOM", () => {
    expect(pnrListeLesen("\uFEFFPersonalnummer\tName\n5\tBeispiel, Erika")).toEqual([{ nr: 2, roh: "5\tBeispiel, Erika", name: "Beispiel, Erika", pnr: "5" }]);
  });
  it("Zeilen mit « # » (Kommentare aus --pnr-liste) werden ignoriert — auch vor der Kopfzeile", () => {
    const z = pnrListeLesen("# mehrdeutig: Probe, H;55 (Hans Probe | Hanna Probe)\nName;PNr\n# nicht gefunden: Niemand, Nobody;66\nBeispiel, Erika;101");
    expect(z.map((x) => x.name)).toEqual(["Beispiel, Erika"]);
  });
  it("Zeile ohne Zahl / mit kaputter Zahl → PNr leer oder roh (später ungültig)", () => {
    const z = pnrListeLesen("Beispiel, Erika;101\nMustermann, Jörg;12a\nProbe, Hans");
    expect(z.map((x) => x.pnr)).toEqual(["101", "12a", ""]);
  });
});

describe("② Namensvergleich", () => {
  it("gleicherName > gleiche Wortmenge (umgedreht, Akzente, Bindestrich, Groß/klein) > gekürzt ≥ 4", () => {
    expect(namensRang("erika beispiel", "Erika Beispiel")).toBe(3);
    expect(namensRang("Beispiel, Erika", "Erika Beispiel")).toBe(2);
    expect(namensRang("MUSTERMANN, Jorg Peter", "Jörg-Peter Mustermann")).toBe(2);
    expect(namensRang("Kurzname, Theo", "Theodora Kurzname")).toBe(1);
    expect(namensRang("Kurzname, The", "Theodora Kurzname")).toBe(0);   // Anfang < 4 Buchstaben
    expect(namensRang("Beispiel", "Erika Beispiel")).toBe(0);           // ein Wort reicht nie
  });
  it("aktive Fiches : ohne Austritt vor heute, ohne gelöschte", () => {
    expect(aktiveFiches({ mitarbeiter: [...sdBasis().mitarbeiter, { id: "x", name: "Weg Weg", geloescht: true }] }, HEUTE).map((m) => m.id))
      .toEqual(["a", "b", "c", "d", "e", "f", "h"]);
  });
});

describe("③ Status je Zeile und Vorschlag", () => {
  const TEXT = [
    "Name;PNr",
    "Beispiel, Erika;101",          // eindeutig
    "Probe, Hans;102",              // mehrdeutig (zwei Hans-…)
    "Niemand, Nobody;103",          // nicht gefunden
    "Mustermann, Jörg-Peter;123456",// PNr ungültig
    "Kurzname, Theo;12",            // schon vergeben (Lea Erfunden)
    "Fiktiv, Otto;77",              // unverändert
    "Erfunden, Lea;13",             // würde überschreiben
    "Alt, Karl;104",                // ausgetreten → nicht gefunden
  ].join("\n");
  it("alle Status", () => {
    const z = vorschau(TEXT);
    expect(status(z)).toEqual([STATUS.eindeutig, STATUS.mehrdeutig, STATUS.nichtGefunden, STATUS.ungueltig,
      STATUS.vergeben, STATUS.unveraendert, STATUS.ueberschreiben, STATUS.nichtGefunden]);
    expect(z[0]).toMatchObject({ maId: "a", person: "Erika Beispiel" });
    expect(z[1].kandidaten.map((k) => k.name)).toEqual(["Hans-Jürgen Probe", "Hans-Peter Probe"]);
    expect(z[4].mit).toBe("Lea Erfunden");
    expect(z[6].alt).toBe("12");
  });
  it("nur « eindeutig » vorgekreuzt ; Überschreiben nicht", () => {
    expect(vorschau(TEXT).map((x) => x.an)).toEqual([true, false, false, false, false, false, false, false]);
  });
  it("mehrdeutig : die gewählte Person macht die Zeile eindeutig", () => {
    const z = vorschau(TEXT, { 3: "d" });
    expect(z[1]).toMatchObject({ status: STATUS.eindeutig, maId: "d", person: "Hans-Peter Probe", an: true });
  });
  it("dieselbe PNr zweimal in der Liste → « doppelt in der Liste », keine vorgekreuzt", () => {
    const z = vorschau("Beispiel, Erika;101\nMustermann, Jörg-Peter;101");
    expect(status(z)).toEqual([STATUS.doppeltListe, STATUS.doppeltListe]);
    expect(z.some((x) => x.an)).toBe(false);
  });
});

describe("④ Schreiben : nur angekreuzte Zeilen, Weg der Spalte « DATEV-PNr. »", () => {
  const TEXT = "Beispiel, Erika;101\nMustermann, Jörg-Peter;202\nNiemand, Nobody;303\nErfunden, Lea;13";
  it("schreibt nur angekreuzte Zeilen, eine Trace je Person, und die Prüfliste ist danach grün", () => {
    setVerlaufAkteur({ name: "Lohn Test", drole: "lohn" });
    const sd = sdBasis();
    const z = pnrVorschau(sd, TEXT, { heute: HEUTE }).map((x) => (x.name === "Mustermann, Jörg-Peter" ? { ...x, an: false } : x));
    const setStammdaten = vi.fn(); const journal = vi.fn();
    const r = uebernahmeAusfuehren({ sd, zeilen: z, setStammdaten, journal });
    expect(r.geschrieben.map((g) => [g.name, g.nachher])).toEqual([["Erika Beispiel", "101"]]);
    expect(setStammdaten).toHaveBeenCalledTimes(1);
    const neu = setStammdaten.mock.calls[0][0];
    expect(neu.mitarbeiter.find((m) => m.id === "a").datevPersonalnr).toBe("101");
    expect(neu.mitarbeiter.find((m) => m.id === "b").datevPersonalnr).toBeUndefined();   // nicht angekreuzt
    expect(neu.mitarbeiter.find((m) => m.id === "f").datevPersonalnr).toBe("12");        // Überschreiben nicht angekreuzt
    expect(journal.mock.calls).toEqual([["datev_personalnr_geaendert", { mitarbeiter: "Erika Beispiel" }, undefined, "101"]]);
    expect(sd.mitarbeiter.find((m) => m.id === "a").datevPersonalnr).toBeUndefined();     // das alte sd bleibt
    expect(datevPnrPruefliste(["Erika Beispiel", "Otto Fiktiv", "Lea Erfunden"], neu)).toEqual([]);
  });
  it("eine nicht gefundene Zeile schreibt nie, auch wenn sie angekreuzt wäre", () => {
    const sd = sdBasis();
    const z = pnrVorschau(sd, "Niemand, Nobody;303", { heute: HEUTE }).map((x) => ({ ...x, an: true }));
    const r = datevPnrUebernehmen(sd, z, { drole: "lohn" });
    expect(r.geschrieben).toEqual([]);
    expect(r.sd).toBe(sd);
  });
  it("Überschreiben nur, wenn der Nutzer ankreuzt", () => {
    const sd = sdBasis();
    const z = pnrVorschau(sd, "Erfunden, Lea;13", { heute: HEUTE }).map((x) => ({ ...x, an: true }));
    const r = datevPnrUebernehmen(sd, z, { drole: "lohn" });
    expect(r.geschrieben).toEqual([{ maId: "f", name: "Lea Erfunden", vorher: "12", nachher: "13" }]);
  });
  it("Dubletten im Stapel abgelehnt (gleiche PNr, gleiche Person)", () => {
    const sd = sdBasis();
    const zeilen = [
      { nr: 1, name: "x", maId: "a", pnr: "500", an: true },
      { nr: 2, name: "y", maId: "b", pnr: "500", an: true },
      { nr: 3, name: "z", maId: "a", pnr: "501", an: true },
    ];
    const r = datevPnrUebernehmen(sd, zeilen, { drole: "lohn" });
    expect(r.geschrieben.map((g) => g.maId)).toEqual(["a"]);
    expect(r.abgelehnt.map((a) => a.nr)).toEqual([2, 3]);
    expect(r.abgelehnt[0].grund).toMatch(/schon vergeben an Erika Beispiel/);
  });
  it("ohne Recht lohn.write : nichts geschrieben, alles abgelehnt, kein Knopf", () => {
    expect(datevPnrSperre("ma")).toMatch(/lohn\.write/);
    const sd = sdBasis();
    const z = pnrVorschau(sd, TEXT, { heute: HEUTE });
    const setStammdaten = vi.fn(); const journal = vi.fn();
    const r = uebernahmeAusfuehren({ sd, zeilen: z, drole: "ma", setStammdaten, journal });
    expect(r.geschrieben).toEqual([]);
    expect(r.abgelehnt.length).toBe(2);
    expect(setStammdaten).not.toHaveBeenCalled();
    expect(journal).not.toHaveBeenCalled();
    expect(renderToStaticMarkup(<DatevPnrUebernahme sd={sd} setStammdaten={setStammdaten} drole="ma" />)).toBe("");
    // die Schreibwache des Schirms (lohnSperre) sperrt ebenso
    expect(datevPnrUebernehmen(sd, z, { gesperrt: "gesperrt", drole: "lohn" }).geschrieben).toEqual([]);
    expect(renderToStaticMarkup(<DatevPnrUebernahme sd={sd} setStammdaten={setStammdaten} gesperrt drole="lohn" />)).toBe("");
  });
});

describe("⑤ Schirm", () => {
  it("geschlossen : nur der Knopf « DATEV-PNr. übernehmen » ; schreibt nichts beim Öffnen", () => {
    const set = vi.fn();
    const html = renderToStaticMarkup(<DatevPnrUebernahme sd={sdBasis()} setStammdaten={set} drole="lohn" />);
    expect(html).toContain("DATEV-PNr. übernehmen");
    expect(html).not.toContain("pnr-uebernahme-panel");
    expect(set).not.toHaveBeenCalled();
  });
  it("offen mit Liste : Vorschau-Tabelle, Status, Haken, « Übernehmen (1) »", () => {
    const html = renderToStaticMarkup(<DatevPnrUebernahme sd={sdBasis()} setStammdaten={() => {}} drole="lohn" offenAnfang
      textAnfang={"Beispiel, Erika;101\nProbe, Hans;102\nErfunden, Lea;13"} />);
    for (const t of ["Name in Datei", "Person in JOSAN", "eindeutig", "mehrdeutig", "würde überschreiben", "— Person wählen —", "Übernehmen (1)"])
      expect(html).toContain(t);
    expect((html.match(/checked=""/g) || []).length).toBe(1);
  });
  it("sitzt im Block der Stundenlöhne (VertragsWochenstunden bekommt setStammdaten, lohnSperre, journal)", () => {
    const html = renderToStaticMarkup(<VertragsWochenstunden sd={sdBasis()} setStammdaten={() => {}} journal={() => {}} standard={40} />);
    expect(html).toContain('data-testid="pnr-uebernahme"');
    expect(renderToStaticMarkup(<VertragsWochenstunden sd={sdBasis()} setStammdaten={() => {}} gesperrt standard={40} />)).not.toContain("pnr-uebernahme");
  });
  it("Kopf von datevPersonalnr.js : von Hand ODER Zeile für Zeile bestätigt, nie automatisch", () => {
    const k = src("../../lib/datevPersonalnr.js");
    expect(k).toMatch(/confirmé ligne par ligne/);
    expect(k).toMatch(/05\.11\.2026/);
    expect(k).toMatch(/jamais attribué\s*\n?\/\/\s*automatiquement/);
  });
  it("Komponente : nur Token-CSS, keine Farbe von Hand", () => {
    const c = src("../../modules/lohn/components/DatevPnrUebernahme.jsx");
    expect(c).not.toMatch(/#[0-9a-f]{3,6}\b|rgba?\(|gradient|!important|style=\{/i);
  });
});
