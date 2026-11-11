// F95 = P082-3 (décision n° 20, DECISIONS-1111) · CORRIGÉ le 11.11.2026 dans src/lib/globalSuche.js, DERRIÈRE UN
// INTERRUPTEUR : read_from["suche:antraege_nur_antr"] = "an" (app_config). Absent = AUS = la loupe d'avant, à l'identique.
// EIN : la loupe ne lit les Anträge que pour un profil qui porte la vue « antr » (« un écran hors du profil
// n'apparaît pas », en-tête du moteur). Fiche : docs/schalter/suche-antraege_nur_antr.md.
// ============================================================
//  Constat d'origine (PARCOURS 082, Material / Lager au téléphone — banc .rouge repris de a/parcours-082-1111) :
//  loupe › un nom → « <Name> — urlaub · Antrag · Urlaub: Familienfeier » (entrée grisée, non ouvrable). Le profil
//  n'a ni `antr` ni aucune vue des Anträge ; le verrou ne faisait que griser. Le motif d'une absence est une
//  donnée personnelle. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { sucheAlles, ANTRAEGE_NUR_ANTR_SCHALTER } from "../../lib/globalSuche.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const ANTRAEGE = [{ id: "a1", name: "Erika Muster", typ: "urlaub", grund: "Familienfeier", status: "offen" }];
const sd = { mitarbeiter: [{ id: "erika", name: "Erika Muster" }] };
const MATERIAL_ALLOW = ["lage", "plan", "quartal", "bilanz", "monat", "postfach", "datencenter", "dokumentation",
  "abweichungen", "assistent", "material", "matverfolgung", "msgs", "todos", "konto", "showroom"];
const ein = () => _readFromFuerBank({ [ANTRAEGE_NUR_ANTR_SCHALTER]: "an" });

afterEach(() => { _readFromFuerBank(null); });

describe("F95 · Schalter AUS (Standard) = la loupe d'avant", () => {
  it("sans app_config, l'interrupteur est éteint : l'entrée grisée reste, comme avant", () => {
    expect(ANTRAEGE_NUR_ANTR_SCHALTER).toBe("suche:antraege_nur_antr");
    const r = sucheAlles("Familienfeier", { sd, antraege: ANTRAEGE, allow: MATERIAL_ALLOW });
    expect(r).toHaveLength(1);
    expect(r[0].view).toBe(null);
  });
  it("une autre valeur que « an » reste éteinte", () => {
    _readFromFuerBank({ [ANTRAEGE_NUR_ANTR_SCHALTER]: "aus" });
    expect(sucheAlles("Familienfeier", { sd, antraege: ANTRAEGE, allow: MATERIAL_ALLOW })).toHaveLength(1);
  });
});

describe("F95 · Schalter EIN : la loupe ne montre pas les Anträge à qui ne les voit pas", () => {
  it("Materialwirtschaft (sans « antr ») ne trouve aucun Antrag, ni son motif", () => {
    ein();
    const r = sucheAlles("Muster", { sd, antraege: ANTRAEGE, allow: MATERIAL_ALLOW });
    expect(r.filter((x) => x.ic === "📩")).toEqual([]);
    expect(JSON.stringify(r)).not.toContain("Familienfeier");
  });
  it("chercher le motif ne le révèle pas", () => {
    ein();
    expect(sucheAlles("Familienfeier", { sd, antraege: ANTRAEGE, allow: MATERIAL_ALLOW })).toEqual([]);
  });
  it("l'argument explicite vaut l'interrupteur (banc sans app_config)", () => {
    expect(sucheAlles("Familienfeier", { sd, antraege: ANTRAEGE, allow: MATERIAL_ALLOW, antraegeNurAntr: true })).toEqual([]);
    ein();
    expect(sucheAlles("Familienfeier", { sd, antraege: ANTRAEGE, allow: MATERIAL_ALLOW, antraegeNurAntr: false })).toHaveLength(1);
  });
  it("témoin : un profil avec la vue « antr » trouve l'Antrag et l'ouvre", () => {
    ein();
    const r = sucheAlles("Familienfeier", { sd, antraege: ANTRAEGE, allow: [...MATERIAL_ALLOW, "antr"] });
    expect(r).toHaveLength(1);
    expect(r[0].view).toBe("antr");
    expect(r[0].sub).toBe("Familienfeier");
  });
  it("témoin : la personne elle-même reste trouvable par Materialwirtschaft", () => {
    ein();
    const r = sucheAlles("Muster", { sd, antraege: ANTRAEGE, allow: MATERIAL_ALLOW });
    expect(r.some((x) => x.titel === "Erika Muster" && x.ic !== "📩")).toBe(true);
  });
  it("un trou dans la liste (null) ne blanchit pas la recherche", () => {
    ein();
    const r = sucheAlles("Familienfeier", { sd, antraege: [null, ...ANTRAEGE], allow: [...MATERIAL_ALLOW, "antr"] });
    expect(r).toHaveLength(1);
  });
});
