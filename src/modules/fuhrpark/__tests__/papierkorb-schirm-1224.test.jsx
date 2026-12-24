// JUMEAU-3 (24.12.2026) — fuhrpark:papierkorb_1224 : die Liste unter dem Schirm. Erfundene Daten.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import Papierkorb1224 from "../components/Papierkorb1224.jsx";
import { PAPIERKORB_KEY } from "../papierkorb1224.js";

const satz = (id, art, eintrag, am = "2026-12-24T09:00:00.000Z") => ({ id, art, eintrag: { id, ...eintrag }, geloeschtAm: am, geloeschtVon: "P-BANC", geloeschtGrund: "doppelt" });
const fp = { papierkorb: [satz("k1", "kosten", { bezeichnung: "Steuer", betrag: 120 }), satz("v1", "versicherung", { kennzeichen: "X-BANC 1", versicherungsnummer: "VS-1" }), satz("d1", "dokument", { titel: "Schein" }), satz("f1", "fahrzeug", { kennzeichen: "X-BANC 1" }), satz("f2", "fahrzeug", { kennzeichen: "X-BANC 2" }, "2026-12-25T09:00:00.000Z")] };
const zeig = (view, p = {}) => r(h(Papierkorb1224, { view, fp, ...p }));
const an = (ein) => schalterLeserSetzen(() => (ein ? { [PAPIERKORB_KEY]: "an" } : {}));
afterEach(() => schalterLeserSetzen(null));

describe("Papierkorb des Fuhrparks, am Schirm", () => {
  it("jeder Schirm zeigt nur, was man dort löscht ; Kosten nur bei den Kosten", () => {
    an(true);
    for (const [view, wort, zahl] of [["fzkosten", "gelöschte Kfz-Kosten", 1], ["fzversicherung", "gelöschte Versicherungen", 1], ["fzpostfach", "gelöschte Dokumente", 1], ["fzadac", "gelöschte Dokumente", 1], ["fzliste", "gelöschte Fahrzeuge", 2], [undefined, "gelöschte Fahrzeuge", 2]]) {
      const x = zeig(view); expect(x, view).toContain(`${wort} (${zahl})`); expect(x.match(/fuhrpark-papierkorb-wiederherstellen/g)).toHaveLength(zahl);
      expect(x.includes("120,00"), view).toBe(view === "fzkosten"); expect(x).toMatch(/gelöscht am 2[45]\.12\.2026 von P-BANC · doppelt/);
    }
    expect(zeig("fzliste").indexOf("X-BANC 2")).toBeLessThan(zeig("fzliste").indexOf("X-BANC 1"));   // die jüngste zuerst
  });
  it("nur lesen : die Liste ohne Knopf ; Schlüssel aus, leer oder ein anderer Schirm : nichts", () => {
    an(true); expect(zeig("fzkosten", { nurLesen: true })).not.toContain("Wiederherstellen"); expect(zeig("fzwartung")).toBe(""); expect(zeig("fzkosten", { fp: {} })).toBe("");
    an(false); expect(zeig("fzkosten")).toBe("");
  });
});
