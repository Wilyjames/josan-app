// fix:klartext_1223 — aucun mot d'informatique sous les yeux du bureau. AUS : l'app d'hier, à l'octet.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js"; import { KLARTEXT, KLARTEXT_1223, klartext, _klartextZuruecksetzen } from "../klartext1223.js"; import { tt, ttSatz } from "../../i18n.js";
const an = (w) => { schalterLeserSetzen(() => ({ [KLARTEXT_1223]: w })); _klartextZuruecksetzen(); };
afterEach(() => { schalterLeserSetzen(null); _klartextZuruecksetzen(); });
describe("klartext1223", () => {
  it("AUS (absente, « aus », « AN », illisible) : chaque texte tel quel", () => {
    for (const w of [undefined, "aus", "AN", true]) { an(w); for (const k of KLARTEXT.keys()) expect(tt(k)).toBe(k); }
    schalterLeserSetzen(() => { throw new Error("x"); }); _klartextZuruecksetzen(); expect(tt("Keine Verbindung zum Server")).toBe("Keine Verbindung zum Server");
  });
  it("AN : tt() et ttSatz() rendent la phrase simple ; un autre texte, un nombre ou null ne bougent pas", () => {
    an("an"); expect(tt("Keine Verbindung zum Server")).toBe("Keine Verbindung"); expect(ttSatz("FÜHRERSCHEIN-DATENBANK")).toMatch(/^Führerscheine$|^FÜHRERSCHEINE$/); for (const x of ["Wochenplan", "", null, 3]) expect(klartext(x)).toBe(x);
  });
  it("aucune phrase nouvelle ne porte un mot d'informatique, aucune n'est vide ni la même, aucune n'est elle-même une clé", () => {
    for (const [alt, neu] of KLARTEXT) { expect(neu, alt).not.toMatch(/Server|Cache|JSON|\bAPI\b|Browser|Datenbank|Kennung|Supabase|Durchlauf|Manifest|Prüfsumme|Parameter|\bID\b|\bGF\b|Ausführer|Katalog|Vernetzung/); expect(neu.trim().length).toBeGreaterThan(3); expect(neu).not.toBe(alt); expect(KLARTEXT.has(neu)).toBe(false); }
  });
});
