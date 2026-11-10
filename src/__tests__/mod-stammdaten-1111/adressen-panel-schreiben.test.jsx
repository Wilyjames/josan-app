// ============================================================
//  AUDIT MODUL STAMMDATEN · 11.11.2026 — das Panel « Baustellen-Adressen »
//  schreibt nur, was der Nutzer geändert hat, und nie über eine neuere Adresse.
//  ERFUNDENE DATEN.
//   ① durch eine Zeile tabben schreibt nichts — auch nicht bei einer alten
//      Adresse (nur Text, ohne Komma oder mit « Deutschland ») ;
//   ② eine echte Änderung wird erkannt ;
//   ③ die Prüfung (Geokodierung) kommt zurück, die Adresse wurde inzwischen
//      geändert : die Koordinaten der ALTEN Adresse überschreiben die neue nicht ;
//   ④ unverändert : die Koordinaten landen bei der Adresse, die sie messen ;
//   ⑤ die Felder und die Prüf-Zelle hängen am gespeicherten Wert (frischer
//      Wert → frisches Feld, kein alter Chip « geprüft » an neuer Adresse).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement, Children, isValidElement } from "react";
import BaustellenAdressenPanel from "../../modules/stammdaten/BaustellenAdressenPanel.jsx";
import * as logik from "../../modules/stammdaten/baustellenAdressen.js";
import { baustellenAdresseFelder, mitBaustellenAdresse, baustellenAdresse } from "../../lib/baustellen-adresse.js";

const ALT = { baustellenAdr: {
  "Depot West": "Werkstr. 5 67655 Kaiserslautern",                 // ohne Komma (alter Text)
  "Depot Ost": "Ostring 9, 67346 Speyer, Deutschland",            // mit Land
  "Halle 3": "Bei der alten Halle",                               // nicht zerlegbar
} };
const gezeigt = (sd, name) => baustellenAdresseFelder(sd, name);
const wieImFeld = (f) => ({ strasse: f.strasse, plz: f.plz, ort: f.ort, land: f.land });

describe("Audit Stammdaten · Baustellen-Adressen : nur echte Änderungen werden geschrieben", () => {
  it("① tabben ohne zu ändern : keine Schreibung, auch bei alten Texten", () => {
    for (const name of Object.keys(ALT.baustellenAdr)) {
      const f = gezeigt(ALT, name);
      expect(logik.adresseGeaendert(wieImFeld(f), f), name).toBe(false);
    }
    const leer = gezeigt(ALT, "Unbekannt");
    expect(logik.adresseGeaendert({ strasse: "", plz: "", ort: "", land: "Deutschland" }, leer)).toBe(false);
    expect(logik.adresseGeaendert({ strasse: "", plz: "", ort: "", land: "" }, leer)).toBe(false);
  });

  it("② eine echte Änderung (auch nur ein Feld, auch Leeren) wird erkannt", () => {
    const f = gezeigt(ALT, "Depot West");
    expect(logik.adresseGeaendert({ ...wieImFeld(f), ort: "Landstuhl" }, f)).toBe(true);
    expect(logik.adresseGeaendert({ ...wieImFeld(f), land: "Frankreich" }, f)).toBe(true);
    expect(logik.adresseGeaendert({ strasse: "", plz: "", ort: "", land: "" }, f)).toBe(true);
    expect(logik.adresseGeaendert({ ...wieImFeld(f), strasse: "  Werkstr.  5 " }, f)).toBe(false);   // nur Leerzeichen
  });

  it("③ Prüfung kommt nach einer Änderung zurück : die neue Adresse bleibt", () => {
    const sd0 = mitBaustellenAdresse({}, "Gleis Nord", { strasse: "Altweg 1", plz: "67346", ort: "Speyer" });
    const gemessen = gezeigt(sd0, "Gleis Nord");                    // die Prüfung startet mit dieser Adresse
    const sd1 = mitBaustellenAdresse(sd0, "Gleis Nord", { strasse: "Neuweg 7", plz: "67346", ort: "Speyer" });   // inzwischen korrigiert
    const sd2 = logik.mitKoordinaten(sd1, "Gleis Nord", gemessen, { lat: 49.3, lon: 8.4, geprueft: "2026-11-11" });
    expect(baustellenAdresse(sd2.baustellenAdr, "Gleis Nord")).toBe("Neuweg 7, 67346 Speyer");
    expect(gezeigt(sd2, "Gleis Nord")).toMatchObject({ strasse: "Neuweg 7", lat: null, lon: null });
    expect(sd2).toBe(sd1);
  });

  it("④ unverändert : die Koordinaten stehen bei der gemessenen Adresse", () => {
    const sd0 = mitBaustellenAdresse({}, "Gleis Nord", { strasse: "Altweg 1", plz: "67346", ort: "Speyer" });
    const sd1 = logik.mitKoordinaten(sd0, "gleis nord", gezeigt(sd0, "Gleis Nord"), { lat: 49.3, lon: 8.4, geprueft: "2026-11-11" });
    expect(gezeigt(sd1, "Gleis Nord")).toMatchObject({ text: "Altweg 1, 67346 Speyer", lat: 49.3, lon: 8.4, geprueft: "2026-11-11" });
  });

  it("⑤ Feld und Prüf-Zelle tragen den gespeicherten Wert als Schlüssel", () => {
    // Der Baum wird ohne DOM gelesen : das Panel ist eine reine Funktion seiner Props (Hooks über den Server-Renderer).
    const baum = (sd) => { let b = null; const H = () => { b = BaustellenAdressenPanel({ weeks: [], stammdaten: sd, mutiereStammdaten: async () => {}, drole: "unterkunft" }); return null; };
      return import("react-dom/server").then(({ renderToStaticMarkup }) => { renderToStaticMarkup(createElement(H)); return b; }); };
    const sammle = (n, aus = []) => { if (Array.isArray(n)) n.forEach((x) => sammle(x, aus)); else if (isValidElement(n)) { aus.push(n); Children.forEach(n.props.children, (c) => sammle(c, aus)); } return aus; };
    const schluessel = async (sd) => { const alle = sammle(await baum(sd));
      return { felder: alle.filter((e) => e.type === "input").map((e) => e.key), pruef: alle.filter((e) => typeof e.type === "function" && e.type.name === "PruefZelle").map((e) => e.key) }; };
    const a = mitBaustellenAdresse({}, "Gleis Nord", { strasse: "Altweg 1", plz: "67346", ort: "Speyer" });
    const b = mitBaustellenAdresse(a, "Gleis Nord", { strasse: "Neuweg 7", plz: "67346", ort: "Speyer" });
    return Promise.all([schluessel(a), schluessel(b)]).then(([ka, kb]) => {
      expect(ka.felder).toEqual(["Altweg 1", "67346", "Speyer", "Deutschland"]);
      expect(kb.felder).toEqual(["Neuweg 7", "67346", "Speyer", "Deutschland"]);
      expect(ka.pruef).toEqual(["Altweg 1, 67346 Speyer"]);
      expect(kb.pruef).toEqual(["Neuweg 7, 67346 Speyer"]);
    });
  });
});
