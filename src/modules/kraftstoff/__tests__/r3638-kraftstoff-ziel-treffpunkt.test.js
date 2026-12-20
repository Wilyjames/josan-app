// ============================================================
//  r363.8 · KRAFTSTOFF-ANFRAGE — DIE ZIEL-ADRESSE IST DER TREFFPUNKT DER
//  SCHICHT AUS DEM WOCHENPLAN.
//
//  Inhaber, 01.11. 02:03 Paris (Nachricht an den Koordinator K1 mit Screenshot
//  MA « Neue Anfrage », Schritt 2 ; weitergegeben im Auftrag K1-BAU-FUELZIEL,
//  Warteschlange K1 Nr. 429), woertlich :
//  « Quand on fait le anfrage pour le carburant et qu'on choisit une mission
//  qui est dans le wochebplan, le ziel adresse de la mission, c'est le
//  treffpunkt qui est entré dans le Warenplan concernant cette mission.
//  Corrige »
//
//  MESSUNG VORHER (Basis 104e82889 = Prod) : `waehleSchicht` setzt
//  `zielAdresse: s.zielAdresse` — die Adresse des Kastens bzw. der Baustelle
//  (`zielAdresseVon`, hooks.js) oder, ohne Adresse, nur den Baustellennamen
//  (im Screenshot « Zanzibar »). Der Treffpunkt `tp` der Plan-Zelle reist zwar
//  mit der Schicht (hooks.js), wird aber nur als Knopf ANGEBOTEN.
//
//  ENTSCHIEDEN (Koordinator, Auftrag) : Treffpunkt ist eine erkennbare ADRESSE
//  → Ziel automatisch vorbelegt, sichtbar markiert, weiter aenderbar. Keine
//  Uhrzeit (« Treffpunkt: 07:00 ») wird je eingesetzt. Sonst heutiges
//  Verhalten. Ein vom MA selbst geaendertes Ziel bleibt beim Schichtwechsel.
//
//  Alle Adressen hier sind erfundene Testdaten.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../../lib/geo.js", async (orig) => {
  const echt = await orig();
  return { ...echt, distanceKm: vi.fn(async () => 10) };
});

import * as tp from "../treffpunkt.js";
import { routenPunkte } from "../logic.js";
import { schaetzeRoute } from "../km.js";
import { distanceKm } from "../../../lib/geo.js";

const QUELLE = fileURLToPath(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url));
const src = readFileSync(QUELLE, "utf8");

const TP_ADR = "Musterweg 5, 67346 Speyer";
const TP_ADR2 = "Beispielallee 22, 76829 Landau";
const schicht = (o = {}) => ({ schichtId: "w1:b1:1", baustelle: "Musterbaustelle",
  zielAdresse: "Musterbaustelle", tp: "", bestaetigt: true, ...o });

const wahl = (...a) => {
  expect(typeof tp.zielBeiSchichtwahl, "zielBeiSchichtwahl fehlt in treffpunkt.js").toBe("function");
  return tp.zielBeiSchichtwahl(...a);
};

describe("① Schicht mit Adress-Treffpunkt → Ziel = Treffpunkt", () => {
  it("die Ziel-Adresse wird automatisch der Treffpunkt der gewaehlten Schicht", () => {
    const r = wahl({ schicht: schicht({ tp: TP_ADR }), entwurf: {} });
    expect(r.zielAdresse).toBe(TP_ADR);
    expect(r.zielQuelle).toBe("treffpunkt");
  });

  it("nur der Treffpunkt DIESER Schicht zaehlt, nicht der Baustellenname", () => {
    const r = wahl({ schicht: schicht({ tp: TP_ADR, zielAdresse: "Zanzibar" }), entwurf: {} });
    expect(r.zielAdresse).not.toBe("Zanzibar");
    expect(r.zielAdresse).toBe(TP_ADR);
  });

  it("Treffpunkt mit Kartenlink : der TEXT wird Ziel, die URL nie", () => {
    const r = wahl({ schicht: schicht({ tp: TP_ADR + " https://maps.example.com/x" }), entwurf: {} });
    expect(r.zielAdresse).toBe(TP_ADR);
    expect(r.zielAdresse).not.toMatch(/https?:/);
  });

  it("ein vorangestelltes Etikett « Treffpunkt: » wird nicht Teil des Ziels", () => {
    const r = wahl({ schicht: schicht({ tp: "Treffpunkt: " + TP_ADR }), entwurf: {} });
    expect(r.zielAdresse).toBe(TP_ADR);
  });
});

describe("② eine Uhrzeit wird NIE als Ziel eingesetzt", () => {
  for (const t of ["07:00", "Treffpunkt: 07:00", "Treffpunkt 07:00 Uhr", "ab 6:30 h",
    "Montag 19.1.2026 22:00", "Treffpunkt 7 Uhr"]) {
    it(`« ${t} » → Ziel bleibt die Baustelle`, () => {
      const r = wahl({ schicht: schicht({ tp: t, zielAdresse: "Werkstr. 1, 67346 Speyer" }), entwurf: {} });
      expect(r.zielAdresse).toBe("Werkstr. 1, 67346 Speyer");
      expect(r.zielQuelle).toBe("baustelle");
      expect(r.zielAdresse).not.toMatch(/\d{1,2}[:.]\d{2}/);
    });
  }

  it("Adresse UND Uhrzeit im Treffpunkt : die Uhrzeit faellt aus dem Ziel", () => {
    const r = wahl({ schicht: schicht({ tp: TP_ADR + ", 07:00 Uhr" }), entwurf: {} });
    expect(r.zielAdresse).toBe(TP_ADR);
    expect(r.zielQuelle).toBe("treffpunkt");
  });

  it("der Uhrzeit-Schutz der Proposition bleibt : 07:00 ist keine Adresse", () => {
    expect(tp.treffpunktAdresse("07:00").adresse).toBe(null);
    expect(tp.treffpunktZiel("Treffpunkt: 07:00")).toBe(null);
  });
});

describe("③ ohne Treffpunkt (oder ohne erkennbare Adresse) → wie heute", () => {
  it("leerer Treffpunkt : Ziel = Baustelle/Kasten wie bisher", () => {
    const r = wahl({ schicht: schicht({ tp: "", zielAdresse: "Werkstr. 1, 67346 Speyer" }), entwurf: {} });
    expect(r).toEqual({ zielAdresse: "Werkstr. 1, 67346 Speyer", zielQuelle: "baustelle" });
  });

  it("Name ohne Strasse (« Herr Muster ») : wie heute", () => {
    const r = wahl({ schicht: schicht({ tp: "Herr Muster", zielAdresse: "Werkstr. 1, 67346 Speyer" }), entwurf: {} });
    expect(r).toEqual({ zielAdresse: "Werkstr. 1, 67346 Speyer", zielQuelle: "baustelle" });
    // HOTFIX TANK 07.12 : un NOM de chantier (« Musterbaustelle ») n'est plus repris comme
    // adresse — l'étape ② le refusait (adresseGenau) ; le champ reste vide, l'écran le dit.
    expect(wahl({ schicht: schicht({ tp: "Herr Muster", zielAdresse: "Musterbaustelle" }), entwurf: {} }))
      .toEqual({ zielAdresse: "", zielQuelle: "baustelle" });
  });

  it("nur ein Kartenlink : wie heute", () => {
    const r = wahl({ schicht: schicht({ tp: "https://maps.example.com/?q=1,2" }), entwurf: {} });
    expect(r.zielQuelle).toBe("baustelle");
  });
});

describe("④ Schichtwechsel : das Ziel folgt der Schicht", () => {
  it("von einer Treffpunkt-Schicht zur naechsten : neues Ziel", () => {
    const a = wahl({ schicht: schicht({ tp: TP_ADR }), entwurf: {} });
    const entwurf = { besonderheit: false, schichtId: "w1:b1:1", ...a };
    const b = wahl({ schicht: schicht({ schichtId: "w1:b2:2", tp: TP_ADR2 }), entwurf });
    expect(b).toEqual({ zielAdresse: TP_ADR2, zielQuelle: "treffpunkt" });
  });

  it("von einer Treffpunkt-Schicht zu einer ohne : zurueck zur Baustelle", () => {
    const entwurf = { besonderheit: false, schichtId: "w1:b1:1", zielAdresse: TP_ADR, zielQuelle: "treffpunkt" };
    const b = wahl({ schicht: schicht({ schichtId: "w1:b2:2", tp: "07:00", zielAdresse: "Werkstr. 1, 67346 Speyer" }), entwurf });
    expect(b).toEqual({ zielAdresse: "Werkstr. 1, 67346 Speyer", zielQuelle: "baustelle" });
  });
});

describe("⑤ eine Aenderung des MA bleibt", () => {
  it("selbst geaendertes Ziel ueberlebt den Schichtwechsel", () => {
    const entwurf = { besonderheit: false, schichtId: "w1:b1:1", zielAdresse: "Eigene Str. 3, 67346 Speyer", zielQuelle: "manuell" };
    const b = wahl({ schicht: schicht({ schichtId: "w1:b2:2", tp: TP_ADR2 }), entwurf });
    expect(b).toEqual({ zielAdresse: "Eigene Str. 3, 67346 Speyer", zielQuelle: "manuell" });
  });

  it("aus der Besonderheit kommend gilt die Schicht (heutiges Verhalten)", () => {
    const entwurf = { besonderheit: true, schichtId: null, zielAdresse: "Lager 1, 67346 Speyer", zielQuelle: "manuell" };
    const b = wahl({ schicht: schicht({ tp: TP_ADR }), entwurf });
    expect(b.zielAdresse).toBe(TP_ADR);
  });

  it("ein geleertes Feld gilt nicht als Aenderung : das Ziel folgt wieder", () => {
    const entwurf = { besonderheit: false, schichtId: "w1:b1:1", zielAdresse: "  ", zielQuelle: "manuell" };
    expect(wahl({ schicht: schicht({ tp: TP_ADR }), entwurf }).zielAdresse).toBe(TP_ADR);
  });
});

describe("⑥ das Ecran : verdrahtet, markiert, aenderbar", () => {
  it("waehleSchicht nutzt zielBeiSchichtwahl statt `zielAdresse: s.zielAdresse`", () => {
    const m = src.match(/const waehleSchicht = \(s\) => \{[\s\S]*?\n {2}\};/);
    expect(m, "waehleSchicht nicht gefunden").toBeTruthy();
    expect(m[0]).toMatch(/zielBeiSchichtwahl\(\{\s*schicht:\s*s,\s*entwurf\s*\}\)/);
    expect(m[0]).not.toMatch(/zielAdresse:\s*s\.zielAdresse/);
  });

  it("jede Eingabe in einem Ziel-Feld markiert das Ziel als « manuell »", () => {
    const tipp = src.match(/patch\(\{ zielAdresse: e\.target\.value[^}]*\}\)/g) || [];
    expect(tipp.length).toBeGreaterThanOrEqual(2);
    for (const t of tipp) expect(t).toMatch(/zielQuelle: (ZIEL_QUELLE\.manuell|"manuell")/);
  });

  it("die Marke « aus dem Wochenplan (Treffpunkt) » erscheint mit Anker", () => {
    const { ZielQuelleMarke } = modulKomponenten;
    expect(ZielQuelleMarke, "ZielQuelleMarke fehlt").toBeTruthy();
    const html = renderToStaticMarkup(createElement(ZielQuelleMarke, { quelle: "treffpunkt", tpRoh: TP_ADR }));
    expect(html).toMatch(/data-anker="kraftstoff\.ziel-aus-treffpunkt"/);
    expect(html).toMatch(/aus dem Wochenplan \(Treffpunkt\)/);
  });

  it("Treffpunkt ohne Adresse : ein Hinweis, kein Einsetzen", () => {
    const { ZielQuelleMarke } = modulKomponenten;
    const html = renderToStaticMarkup(createElement(ZielQuelleMarke, { quelle: "baustelle", tpRoh: "07:00" }));
    expect(html).toMatch(/data-anker="kraftstoff\.treffpunkt-keine-adresse"/);
    expect(html).toMatch(/07:00/);
  });

  it("weder Treffpunkt noch Marke : nichts wird gerendert", () => {
    const { ZielQuelleMarke } = modulKomponenten;
    expect(renderToStaticMarkup(createElement(ZielQuelleMarke, { quelle: "baustelle", tpRoh: "" }))).toBe("");
    expect(renderToStaticMarkup(createElement(ZielQuelleMarke, { quelle: "manuell", tpRoh: TP_ADR }))).toBe("");
  });
});

describe("⑦ Distanz/Route benutzen das neue Ziel", () => {
  beforeEach(() => distanceKm.mockClear());

  it("routenPunkte und schaetzeRoute lesen die vorbelegte Ziel-Adresse", async () => {
    const z = wahl({ schicht: schicht({ tp: TP_ADR }), entwurf: {} });
    const entwurf = { startAdresse: "Startweg 1, 64289 Darmstadt", umwege: [], hinRueck: true, ...z };
    expect(routenPunkte(entwurf).find((p) => p.art === "ziel").adresse).toBe(TP_ADR);
    await schaetzeRoute(entwurf);
    expect(distanceKm).toHaveBeenCalledWith("Startweg 1, 64289 Darmstadt", TP_ADR);
  });

  it("die Routen-Signatur des Ecrans haengt an entwurf.zielAdresse", () => {
    expect(src).toMatch(/ziel: clean\(entwurf\.zielAdresse\)/);
    expect(src).toMatch(/schaetzeRoute\(\{\s*startAdresse: entwurf\.startAdresse, zielAdresse: entwurf\.zielAdresse/);
  });
});

// Die Komponenten werden erst hier geladen : fehlt der Export, bleibt die
// Bank ROT mit klarer Meldung statt am Import zu scheitern.
let modulKomponenten = {};
beforeEach(async () => {
  modulKomponenten = await import("../components/KraftstoffAnfrage.jsx");
});
