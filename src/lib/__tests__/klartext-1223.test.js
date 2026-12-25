// fix:klartext_1223 — aucun mot d'informatique sous les yeux du bureau. AUS : l'app d'hier, à l'octet.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js"; import { KLARTEXT, KLARTEXT_1223, klartext, _klartextZuruecksetzen } from "../klartext1223.js"; import { tt, ttSatz } from "../../i18n.js"; import { fehlerKlartext } from "../fehlerKlartext.js";
const an = (w) => { schalterLeserSetzen(() => ({ [KLARTEXT_1223]: w })); _klartextZuruecksetzen(); };
afterEach(() => { schalterLeserSetzen(null); _klartextZuruecksetzen(); });
describe("klartext1223", () => {
  it("AUS (absente, « aus », « AN », illisible) : chaque texte tel quel", () => {
    for (const w of [undefined, "aus", "AN", true]) { an(w); for (const k of KLARTEXT.keys()) expect(tt(k)).toBe(k); }
    schalterLeserSetzen(() => { throw new Error("x"); }); _klartextZuruecksetzen(); expect(tt("Keine Verbindung zum Server")).toBe("Keine Verbindung zum Server");
  });
  it("AN : tt() et ttSatz() rendent la phrase simple ; un autre texte, un nombre ou null ne bougent pas", () => {
    an("an"); expect(tt("Keine Verbindung zum Server")).toBe("Keine Verbindung"); expect(ttSatz("Neuer API-Schlüssel")).toBe("Neuer Zugangsschlüssel aus Lexoffice"); /* 25.12 : le nom d'un bouton ou d'un titre reste celui du 17.12. */ for (const x of ["FÜHRERSCHEIN-DATENBANK", "Parameter bearbeiten", "Parameter speichern"]) expect(klartext(x)).toBe(x); for (const x of ["Wochenplan", "", null, 3]) expect(klartext(x)).toBe(x);
  });
  it("aucune phrase nouvelle ne porte un mot d'informatique, aucune n'est vide ni la même, aucune n'est elle-même une clé", () => {
    for (const [alt, neu] of KLARTEXT) { expect(neu, alt).not.toMatch(/Server|Cache|JSON|\bAPI\b|Browser|Datenbank|Kennung|Supabase|Durchlauf|Manifest|Prüfsumme|Parameter|\bID\b|\bGF\b|Ausführer|Katalog|Vernetzung/); expect(neu.trim().length).toBeGreaterThan(3); expect(neu).not.toBe(alt); expect(KLARTEXT.has(neu)).toBe(false); }
  });
  it("24.12 (A4) : une erreur dite par fehlerKlartext, seule ou composée ; redite une seconde fois, elle ne change plus", () => {
    const roh = ["Failed to fetch", "canceling statement due to statement timeout", "Speichern fehlgeschlagen: Failed to fetch"];
    an("aus"); const alt = roh.map((r) => fehlerKlartext(r)); expect(alt.join(" ")).toMatch(/Server/);
    an("an"); const neu = roh.map((r) => fehlerKlartext(r)); for (const n of neu) { expect(n).not.toMatch(/Server|Browser/); expect(fehlerKlartext(n)).toBe(n); }
    expect(neu[2]).toMatch(/^Speichern fehlgeschlagen — Keine Verbindung/);
  });
});
