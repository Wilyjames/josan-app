// ============================================================
//  M2.audit-lib · 12.11.2026 — P090-01 et SICHT-01, la loupe (src/lib/globalSuche.js), AUS et AN.
//
//  P090-01 : déjà fermée par P082-3 (@fadbe3640, `suche:antraege_nur_antr`), et la prod porte ce
//  Schalter à « an » (passation/A/prod/READ_FROM.md, l.294). Le banc rouge de parcours-090 jouait
//  le Schalter ABSENT (konfig nul sous vitest). Ici : ses mêmes attentes, Schalter AN = vert ;
//  Schalter AUS = la ligne grisée d'aujourd'hui (rien ne change).
//
//  SICHT-01 : nouveau Schalter `suche:ma_privat_nur_stamm` (AUS par défaut). AN = l'adresse de
//  départ et l'e-mail ne sont cherchables que pour un profil qui porte « stamm » ou
//  « bestaetigungen ». Mêmes attentes que le banc rouge d'audit-ba14 ; AUS = la loupe d'aujourd'hui.
//  Données FICTIVES. Aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const SCHALTER = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER.an.has(k) }));

import { sucheAlles, ANTRAEGE_NUR_ANTR_SCHALTER, MA_PRIVAT_NUR_STAMM_SCHALTER } from "../../lib/globalSuche.js";
import { DISPO_ALLOW } from "../../lib/roles.js";

const liste = (v) => (Array.isArray(v) ? v : Object.keys(v || {}));
beforeEach(() => SCHALTER.an.clear());

describe("P090-01 · la loupe et les Anträge d'autrui (Schalter suche:antraege_nur_antr)", () => {
  const ANTRAEGE = [
    { id: "a1", name: "Bank Person Eins", typ: "urlaub", detail: "Urlaub: Familienfeier", status: "offen" },
    { id: "a2", name: "Bank Person Zwei", typ: "krank", detail: "Krank 2026-11-11", status: "offen" },
  ];
  const MATERIAL = { inventar: [{ id: "M-BANK01", name: "Bank Erdungsgarnitur", bestand: 3 }], bewegungen: [] };
  const quellen = (allow) => ({ sd: {}, weeks: [], material: MATERIAL, antraege: ANTRAEGE, allow, uebersetze: (s) => s });
  const antraegeIn = (r) => r.filter((x) => x.art === "Antrag");
  const LAGER = liste(DISPO_ALLOW.material);

  it("prémisse : le profil material n'a ni « antr » ni « abwesenheiten »", () => {
    expect(LAGER).not.toContain("antr");
    expect(LAGER).not.toContain("abwesenheiten");
  });
  it("AN : « krank » et « Familienfeier » ne rendent au Lagerist aucun Antrag", () => {
    SCHALTER.an.add(ANTRAEGE_NUR_ANTR_SCHALTER);
    expect(antraegeIn(sucheAlles("krank", quellen(LAGER))).map((x) => `${x.titel} · ${x.sub}`)).toEqual([]);
    expect(antraegeIn(sucheAlles("Familienfeier", quellen(LAGER))).map((x) => `${x.titel} · ${x.sub}`)).toEqual([]);
  });
  it("AN : un profil qui a « antr » trouve l'Antrag et peut l'ouvrir ; le Lagerist garde son matériel", () => {
    SCHALTER.an.add(ANTRAEGE_NUR_ANTR_SCHALTER);
    const r = antraegeIn(sucheAlles("krank", quellen(liste(DISPO_ALLOW.teamleiter))));
    expect(r).toHaveLength(1);
    expect(r[0].view).toBe("antr");
    const m = sucheAlles("Erdungsgarnitur", quellen(LAGER)).filter((x) => x.art === "Material");
    expect(m).toHaveLength(1);
  });
  it("AUS : la loupe d'aujourd'hui — la ligne grisée (view null) reste", () => {
    const r = antraegeIn(sucheAlles("krank", quellen(LAGER)));
    expect(r).toHaveLength(1);
    expect(r[0].view).toBe(null);
  });
});

describe("SICHT-01 · adresse privée et e-mail d'un Mitarbeiter (Schalter suche:ma_privat_nur_stamm)", () => {
  const sd = { mitarbeiter: [
    { id: 901, name: "Testperson Fiktiv", funktion: "Sakra", tel: "0170 0000000", email: "fiktiv.privat@example.invalid", start: "Lindenweg 7, 99999 Musterstadt" },
  ] };
  const suche = (q, rolle, extra = {}) => sucheAlles(q, { sd, allow: liste(DISPO_ALLOW[rolle]), drole: rolle, ...extra });
  const treffer = (r) => r.filter((x) => x.titel === "Testperson Fiktiv");

  it("prémisse : material n'a ni stamm ni bestaetigungen ; verwaltung a l'un des deux", () => {
    const a = liste(DISPO_ALLOW.material), v = liste(DISPO_ALLOW.verwaltung);
    expect(a.includes("stamm") || a.includes("bestaetigungen")).toBe(false);
    expect(v.includes("stamm") || v.includes("bestaetigungen")).toBe(true);
  });
  it("AN : material ne trouve personne par l'adresse ni par l'e-mail", () => {
    SCHALTER.an.add(MA_PRIVAT_NUR_STAMM_SCHALTER);
    expect(treffer(suche("lindenweg", "material"))).toEqual([]);
    expect(treffer(suche("fiktiv.privat", "material"))).toEqual([]);
  });
  it("AN : material trouve toujours la personne par son nom et son téléphone", () => {
    SCHALTER.an.add(MA_PRIVAT_NUR_STAMM_SCHALTER);
    expect(treffer(suche("testperson", "material"))).toHaveLength(1);
    expect(treffer(suche("0170", "material"))).toHaveLength(1);
  });
  it("AN : verwaltung trouve toujours par l'adresse et l'e-mail", () => {
    SCHALTER.an.add(MA_PRIVAT_NUR_STAMM_SCHALTER);
    expect(treffer(suche("lindenweg", "verwaltung"))).toHaveLength(1);
    expect(treffer(suche("fiktiv.privat", "verwaltung"))).toHaveLength(1);
  });
  it("le booléen de l'appelant passe devant le Schalter (comme antraegeNurAntr)", () => {
    expect(treffer(suche("lindenweg", "material", { maPrivatNurStamm: true }))).toEqual([]);
    SCHALTER.an.add(MA_PRIVAT_NUR_STAMM_SCHALTER);
    expect(treffer(suche("lindenweg", "material", { maPrivatNurStamm: false }))).toHaveLength(1);
  });
  it("AUS : la loupe d'aujourd'hui — material trouve par l'adresse et l'e-mail, ligne identique", () => {
    const a = treffer(suche("lindenweg", "material")), e = treffer(suche("fiktiv.privat", "material"));
    expect(a).toHaveLength(1); expect(e).toHaveLength(1);
    expect(a[0].sub).toBe("Sakra · 0170 0000000 · wohnt dort oder startet dort");
    expect(a[0].view).toBe("plan");
  });
});
