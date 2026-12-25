// MA-TELEFON 25.12 — les mots clairs de l'app du Mitarbeiter (lib/maWorte1225.js, clé ma:klare_worte_1225).
import { afterEach, expect, it } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { MA_WORTE, MA_WORTE_SCHALTER, _maWorteZuruecksetzen, maWort } from "../maWorte1225.js";
import { klartext } from "../klartext1223.js";
const setze = (w) => { schalterLeserSetzen(() => (w ? { [MA_WORTE_SCHALTER]: w } : {})); _maWorteZuruecksetzen(); };
afterEach(() => setze(null));
it("clé éteinte : chaque texte reste mot pour mot", () => { setze(null); for (const alt of MA_WORTE.keys()) expect(klartext(alt)).toBe(alt); expect(maWort("Feierabend", "Feierabend melden")).toBe("Feierabend"); });
it("clé allumée : le mot clair, sans mot d'informatique ni flèche", () => { setze("an"); for (const [alt, neu] of MA_WORTE) { expect(klartext(alt)).toBe(neu); expect(neu).not.toMatch(/Push|\.ics|[?→]|\bOK\b/u); if (alt.length < 40) expect(neu.length).toBeLessThan(34); } expect(maWort("a", "b")).toBe("b"); expect(klartext("Speichern")).toBe("Speichern"); });
