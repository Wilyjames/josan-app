// M1.ba-03b · BA06-B5 (trouvée par M1.ba-06, patch …4hl2) — un Urlaub sans compte : la Verwaltung lisait
// « Kein Urlaubskonto gefunden — Rest nicht prüfbar » puis « 3 Urlaubstag(e) vom Konto abgezogen ». Vrai :
// urlaubVerbuchen CRÉE un compte sans Anspruch (kontoNeu). Attendu : les deux textes disent ce qui se passe. DONNÉES INVENTÉES.
import { describe, it, expect, vi } from "vitest";
const rueck = vi.hoisted(() => ({ r: { tage: 3, kontoNeu: true } }));
vi.mock("../../verwaltung/repository.js", async (orig) => { const m = await orig(); return { ...m, verwaltungRepository: { ...m.verwaltungRepository, urlaubVerbuchen: async () => rueck.r } }; });
import { urlaubGenehmigtWirkung } from "../wirkung.js";
import { vorschauZeile, genehmigungDetails } from "../urlaubGenehmigung.js";

const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Ma Test" }] } };
const a = { id: "u1", typ: "urlaub", name: "Ma Test", von: "2026-11-18", bis: "2026-11-20", status: "genehmigt" };
describe("BA06-B5 · Urlaub sans compte : l'écran dit la vérité", () => {
  it("toast : « Urlaubskonto neu angelegt », en avertissement, pas « vom Konto abgezogen »", async () => {
    rueck.r = { tage: 3, kontoNeu: true };
    const s = []; await urlaubGenehmigtWirkung(a, { data, sage: (t, art) => s.push([t, art]) });
    expect(s[0][0]).toContain("Urlaubskonto neu angelegt"); expect(s[0][0]).not.toContain("vom Konto abgezogen"); expect(s[0][1]).toBe("warn");
  });
  it("avec compte : inchangé", async () => {
    rueck.r = { tage: 3 };
    const s = []; await urlaubGenehmigtWirkung(a, { data, sage: (t, art) => s.push([t, art]) });
    expect(s[0][0]).toContain("vom Konto abgezogen"); expect(s[0][1]).toBeUndefined();
  });
  it("aperçu et question « Antrag genehmigen? » : plus de « Kein Urlaubskonto gefunden », plus de « vom Urlaubskonto abgezogen »", () => {
    const v = { art: "ohneKonto" };
    expect(vorschauZeile(v)).not.toContain("nicht prüfbar");
    const d = genehmigungDetails({ typ: "urlaub", art: "" }, v);
    expect(d).toContain("ein Konto ohne Anspruch wird angelegt"); expect(d).not.toContain("vom Urlaubskonto abgezogen");
  });
});
