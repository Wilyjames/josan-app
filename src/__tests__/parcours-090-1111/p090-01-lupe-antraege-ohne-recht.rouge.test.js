// ROUGE VOULU : la loupe montre au profil Materialwirtschaft (sans vue « antr ») les Anträge des autres — nom, « krank », motif — à verdir par la correction dans src/lib/globalSuche.js:208-214
// ============================================================
//  PARCOURS 090 (11.11.2026) — Material / Lager · Recherche.
//
//  Joué au navigateur (monde de banc local, compte p-rolle-material) :
//  Ctrl K › « Urlaub » → « 📩 Dorian Hellmann — urlaub · Antrag · Urlaub:
//  Familienfeier » ; « krank » → « … — krank · Krank 2026-11-11 ». La ligne
//  est grisée (aucune vue), mais elle est LUE : nom, type d'absence (dont la
//  maladie) et motif d'un collègue, montrés à un profil qui n'a aucun écran
//  Anträge / Abwesenheiten (roles.js, DISPO_ALLOW.material).
//
//  Ce banc joue le MOTEUR de la loupe (`sucheAlles`) avec la liste réelle des
//  vues du profil `material`. Les témoins verts tiennent ce qui ne doit pas
//  bouger : un profil qui A la vue « antr » trouve toujours l'Antrag, et le
//  profil material trouve toujours son matériel et ses écrans.
// ============================================================
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";
import { DISPO_ALLOW } from "../../lib/roles.js";

const ANTRAEGE = [
  { id: "a1", name: "Bank Person Eins", typ: "urlaub", detail: "Urlaub: Familienfeier", status: "offen" },
  { id: "a2", name: "Bank Person Zwei", typ: "krank", detail: "Krank 2026-11-11", status: "offen" },
];
const MATERIAL = { inventar: [{ id: "M-BANK01", name: "Bank Erdungsgarnitur", bestand: 3 }], bewegungen: [] };
const quellen = (allow) => ({ sd: {}, weeks: [], material: MATERIAL, antraege: ANTRAEGE, allow, uebersetze: (s) => s });
const antraegeIn = (r) => r.filter((x) => x.art === "Antrag");

describe("P090-01 · la loupe ne montre pas les Anträge à un profil sans vue Anträge", () => {
  const LAGER = DISPO_ALLOW.material;

  it("témoin : le profil material n'a ni « antr » ni « abwesenheiten »", () => {
    expect(LAGER).not.toContain("antr");
    expect(LAGER).not.toContain("abwesenheiten");
  });

  it("ROUGE : « krank » ne rend au Lagerist aucune Krankmeldung d'un collègue", () => {
    const r = antraegeIn(sucheAlles("krank", quellen(LAGER)));
    expect(r.map((x) => `${x.titel} · ${x.sub}`)).toEqual([]);
  });

  it("ROUGE : « Familienfeier » (le motif) ne rend au Lagerist aucun Urlaubsantrag", () => {
    const r = antraegeIn(sucheAlles("Familienfeier", quellen(LAGER)));
    expect(r.map((x) => `${x.titel} · ${x.sub}`)).toEqual([]);
  });

  it("témoin vert : un profil qui a la vue « antr » trouve l'Antrag et peut l'ouvrir", () => {
    const r = antraegeIn(sucheAlles("krank", quellen(DISPO_ALLOW.teamleiter)));
    expect(r).toHaveLength(1);
    expect(r[0].view).toBe("antr");
  });

  it("témoin vert : le Lagerist trouve toujours son matériel et ses écrans", () => {
    const m = sucheAlles("Erdungsgarnitur", quellen(LAGER)).filter((x) => x.art === "Material");
    expect(m).toHaveLength(1);
    expect(["material", "matverfolgung"]).toContain(m[0].view);
  });
});
