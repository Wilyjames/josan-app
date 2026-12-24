// JUMEAU-2 (24.12.2026, N9 : « le système doit avoir accès aux données et pouvoir lire ») — la Lage disait « nicht gemessen » / « nicht gelesen » là où la donnée
// est lue et vide, ou n'est pas à ce profil. Mesuré sur le banc, quinze profils : 38 lignes au début, 15 après (dont 10 = le signal pas encore lu par la personne).
import { describe, it, expect, afterEach } from "vitest";
import { leseAblehnungSetzen, leseFehlerMelden, _leseFehlerVergessen } from "../../lib/leseFehler.js"; import { profilGewicht } from "../../modules/zwillingRegler/raccord7/stimme.js";
import fs from "node:fs";
import { fristenBeiAnderen } from "../../lib/ketten/erneuerung.js";

describe("« Fristen, die eine Kette brauchen » pour un profil qui n'en porte aucune", () => {
  it("Lohn, QM, Statistik, Kraftstoff : la carte dit chez qui ces Fristen sont", () => {
    for (const p of ["lohn", "qm", "statistiker", "kraftstoff"]) expect(fristenBeiAnderen(p, false)).toEqual(["verwaltung", "fuhrpark", "material"]);
  });
  it("un profil responsable, ou qui peut ouvrir une Kette : « nicht gemessen » reste vrai quand rien n'est lu", () => {
    for (const p of ["verwaltung", "fuhrpark", "material"]) expect(fristenBeiAnderen(p, false)).toBeNull();
    expect(fristenBeiAnderen("lohn", true)).toBeNull(); expect(fristenBeiAnderen("", false)).toBeNull();
  });
  it("la carte s'en sert, et garde « nicht gemessen » pour les autres", () => {
    const q = fs.readFileSync("src/modules/ketten/components/ErneuerungVorschlaege.jsx", "utf8");
    expect(q).toContain('data-anker="lage.fristketten.bei-anderen"'); expect(q).toContain('data-anker="lage.fristketten.nicht-gemessen"');
  });
});
describe("seulement des refus de droit : une liste vide est vraie", () => {
  it("lageEhrlich ne remplace plus la liste vide par « nicht gemessen » quand rien n'est tombé", () => {
    expect(fs.readFileSync("src/modules/smart/lageEhrlich.js", "utf8")).toContain("if (leer(lage.fristKetten) && (fehlt || !nurOhneRecht())) aus.fristKetten = null;");
  });
});
describe("Statistik : aucun Befund saisi = lu et vide", () => {
  it("le magasin absent et lu sans erreur donne une liste vide, une lecture tombée reste « nicht gelesen »", () => {
    expect(fs.readFileSync("src/modules/zwillingRegler/leitstand/laden.js", "utf8")).toContain('profil === "statistiker" && bef == null && !leseFehlerFuer("state:statistik_befunde") ? [] : undefined');
  });
});
describe("« Dein Gewicht in der Gesamtschleife » (COORD, production 21:52 : « noch nicht gelesen » pour toujours)", () => {
  afterEach(() => _leseFehlerVergessen());
  const g = () => profilGewicht({ profil: "teamleiter", welt: {}, meine: [] });
  it("un magasin interdit au profil ne se lira jamais : la part vaut sur ce qu'il peut lire ; une lecture tombée : « nicht gelesen »", () => {
    expect(g().gelesen).toBe(true); leseAblehnungSetzen("state:lohn", () => {}); expect(g().gelesen).toBe(true);
    leseFehlerMelden("state:antraege", { message: "Failed to fetch" }); expect(g().gelesen).toBe(false);
  });
});
