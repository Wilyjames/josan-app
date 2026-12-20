// ============================================================
//  C2-PILOT-BRANCHE (lot F36 = audit §17 K2, 19.12.2026) — concept 17.3, concept 17.4 : le pilote branché sur l'écran
//  Pilot, EN LECTURE, derrière concept:v2_pilot_1218 (clé de l'audit B, réutilisée).
//  ① clé AUS : PilotBrancheTor = null et V2Pilot identique (même balisage qu'avec la carte retirée de l'arbre) ;
//  ② Population je Bildschirm : profils, comptes (comptés, jamais nommés), Baustellen, équipes, TT.MM.JJJJ, états
//     aktiv / noch nicht / abgelaufen / leer = niemand, « Sie sehen diesen Bildschirm » / « nicht in der Population » ;
//  ③ populationVorschlag avec sa source, Baustellen « nicht gesetzt — Entscheidung des Chefs » ;
//  ④ P2/P1/P4 sur une comparaison V1/V2 ; sans comparaison : « nicht gemessen », jamais « Vorbereitung » ;
//  ⑤ aucun bouton, aucun <select>, pas de px sauf 1px, cibles ≥ 2.75rem.
// ============================================================
import { describe, it, expect, afterEach } from "vitest"; import "../../../../../lib/rechte.js"; import "../../../../../lib/fixProfileSicht1216.js";   // A61 (I142) : comme l'app, les deux se déposent dans la porte avant le rendu de V2Pilot
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2Pilot } from "../../pilot/V2Pilot.jsx";
import { PilotBrancheTor, PilotBrancheInhalt } from "../PilotBranche.jsx";
import { brancheModell, datumDe, populationJeBildschirm, vorschlagMitQuelle } from "../../../pilot/branche.js";
import { v1v2Vergleichen } from "../../../vergleich/vergleich.js";

afterEach(() => schalterLeserSetzen(null));

const LAGE = "concept:v2_ecran_lage_1217";
const POP = "concept:v2_population_1219";
const CHEFIN = { drole: "chefin", id: "konto-geheim-42" };
const karteMit = (def, extra = {}) => ({ [POP]: "an", [LAGE]: "population", [`${POP}:${LAGE}`]: def, ...extra });

const ohne = (el, typ) => {
  if (Array.isArray(el)) return el.map((x) => ohne(x, typ));
  if (!el || typeof el !== "object" || !el.props) return el;
  if (el.type === typ) return null;
  return { ...el, props: { ...el.props, children: ohne(el.props.children, typ) } };
};

describe("concept 17.3 — ① clé concept:v2_pilot_1218 AUS : écran Pilot identique", () => {
  it("PilotBrancheTor rend null", () => {
    schalterLeserSetzen(() => ({ "concept:v2_pilot_1219": "an" }));
    expect(PilotBrancheTor({ karte: {}, heute: "2026-12-22", ich: CHEFIN })).toBe(null);
  });
  it("V2Pilot : même balisage qu'avec la carte retirée de l'arbre ; aucune trace de la carte", () => {
    for (const k of [{ "concept:v2_pilot_1219": "an" }, { "concept:v2_pilot_1219": "an", "concept:v2_pilot_1218": "aus" }, {}]) {
      schalterLeserSetzen(() => k);
      const props = { ich: { drole: "chefin" }, heute: "2026-12-22" };
      const Kern = V2Pilot(props).type;
      const W = ({ weg }) => { const baum = Kern(props); return weg ? ohne(baum, PilotBrancheTor) : baum; };
      const a = renderToStaticMarkup(h(W, { weg: false })), b = renderToStaticMarkup(h(W, { weg: true }));
      expect(a.length).toBeGreaterThan(500);
      expect(a).toBe(b);
      expect(a).not.toContain("data-pilot=\"branche");
    }
  });
  it("AN : la carte apparaît dans l'écran Pilot", () => {
    schalterLeserSetzen(() => ({ "concept:v2_pilot_1218": "an" }));
    const html = renderToStaticMarkup(h(V2Pilot, { ich: { drole: "chefin" }, heute: "2026-12-22" }));
    expect(html).toContain("data-pilot=\"branche\"");
    expect(html).toContain("Population je Bildschirm");
  });
});

describe("concept 17.3 — ② Population je Bildschirm (lecture seule)", () => {
  const def = "profile=chefin,einsatzleiter;konten=konto-geheim-42,k2;baustellen=B-7;teams=T-R;von=2026-12-21;bis=2026-12-27";
  it("dates TT.MM.JJJJ, profils nommés par leur nom de profil, comptes comptés", () => {
    const p = populationJeBildschirm(karteMit(def), "2026-12-22", { ...CHEFIN, baustellen: ["B-7"], teams: ["T-R"] });
    const z = p.zeilen[0];
    expect(p.mechanismus).toBe(true);
    expect(z.von).toBe("21.12.2026"); expect(z.bis).toBe("27.12.2026");
    expect(z.profile).toEqual(["Geschäftsführung", "Einsatzleitung"]);
    expect(z.konten).toBe(2); expect(z.baustellen).toEqual(["B-7"]); expect(z.teams).toEqual(["T-R"]);
    expect(z.zustandText).toBe("aktiv");
    expect(z.ich).toBe("sieht");
    expect(z.rechtFehlt).toEqual(["Einsatzleitung"]);
  });
  it("états : noch nicht, abgelaufen, leer = niemand", () => {
    expect(populationJeBildschirm(karteMit(def), "2026-12-20", CHEFIN).zeilen[0].zustandText).toBe("noch nicht");
    expect(populationJeBildschirm(karteMit(def), "2026-12-28", CHEFIN).zeilen[0].zustandText).toBe("abgelaufen");
    expect(populationJeBildschirm(karteMit("von=2026-12-21;bis=2026-12-27"), "2026-12-22", CHEFIN).zeilen[0].zustandText).toBe("leer = niemand");
    expect(populationJeBildschirm(karteMit(""), "2026-12-22", CHEFIN).zeilen[0].zustandText).toBe("leer = niemand");
  });
  it("utilisateur courant : hors population, Baustelle non lue, Mitarbeiter", () => {
    expect(populationJeBildschirm(karteMit(def), "2026-12-22", { drole: "master", id: "x" }).zeilen[0].ich).toBe("nicht");
    expect(populationJeBildschirm(karteMit(def), "2026-12-22", CHEFIN).zeilen[0].ich).toBe("nicht");   // Baustelle/Team non lus → ne correspond pas
    expect(populationJeBildschirm(karteMit(def), "2026-12-22", { drole: "mitarbeiter", id: "konto-geheim-42" }).zeilen[0].ich).toBe("nicht gelesen");
    expect(populationJeBildschirm(karteMit(def, { [POP]: "aus" }), "2026-12-22", { ...CHEFIN, baustellen: ["B-7"], teams: ["T-R"] }).zeilen[0].ich).toBe("nicht");
  });
  it("carte absente : nicht gelesen ; aucun écran à population : rien", () => {
    expect(populationJeBildschirm(null, "2026-12-22", CHEFIN).gelesen).toBe(false);
    expect(populationJeBildschirm({ [LAGE]: "an" }, "2026-12-22", CHEFIN).zeilen).toEqual([]);
  });
  it("le rendu ne nomme aucun compte et dit l'état pour l'utilisateur", () => {
    const m = brancheModell({ karte: karteMit(def), heute: "2026-12-22", ich: { ...CHEFIN, baustellen: ["B-7"], teams: ["T-R"] } });
    const html = renderToStaticMarkup(h(PilotBrancheInhalt, { m }));
    expect(html).not.toContain("konto-geheim-42");
    expect(html).toContain("Sie sehen diesen Bildschirm");
    expect(html).toContain("21.12.2026");
    const nicht = renderToStaticMarkup(h(PilotBrancheInhalt, { m: brancheModell({ karte: karteMit(def), heute: "2026-12-22", ich: { drole: "master" } }) }));
    expect(nicht).toContain("nicht in der Population");
  });
});

describe("concept 17.4 — ③ proposition de population avec sa source", () => {
  it("lundi suivant → dimanche, profils du pilote, Baustellen au Chef", () => {
    const v = vorschlagMitQuelle("2026-12-18");
    expect(v.von).toBe("21.12.2026"); expect(v.bis).toBe("27.12.2026");
    expect(v.profile).toEqual(["Einsatzleitung", "Fuhrpark", "Geschäftsführung", "Administrator"]);
    expect(v.baustellen).toBe("nicht gesetzt — Entscheidung des Chefs");
    expect(v.quelle).toMatch(/concept 17\.4/);
    expect(v.bildschirme).toContain(LAGE);
    expect(vorschlagMitQuelle("kaputt")).toBe(null);
    expect(datumDe("2026-01-05")).toBe("05.01.2026");
  });
});

describe("concept 17.3 / 17.4 — ④ P2, P1, P3, P4 branchés sur la comparaison V1/V2", () => {
  const v2 = [
    { engagementId: "A", zustand: "bereit", tag: "2026-12-22", baustelle: "B-7" },
    { engagementId: "B", zustand: "nicht_moeglich", tag: "2026-12-22", baustelle: "B-7" },
    { engagementId: "C", zustand: "zu_bestaetigen", tag: "2026-12-23", baustelle: "B-8" },
  ];
  const v1 = { gelesen: true, jeSchicht: { A: { status: "gedeckt", offen: 0 }, B: { status: "gedeckt", offen: 1 }, C: { status: "nicht_beurteilbar", offen: 1 } } };
  it("différences réelles : 1 égale, 1 V2 plus stricte, 1 non jugeable ; fiches incomplètes → pilote en lecture", () => {
    const m = brancheModell({ karte: {}, heute: "2026-12-22", ich: CHEFIN, vergleich: v1v2Vergleichen({ v2, v1, versionen: { rechnungsId: "r1", quellen: { plan: "v9" } } }) });
    expect(m.p2.gleich).toBe(1);
    expect(m.p2.abweichungen.map((a) => [a.id, a.richtung])).toEqual([["B", "v2_strenger"]]);
    expect(m.p2.nichtVergleichbar).toEqual(["C"]);
    expect(m.p1.gesamt).toBe(2); expect(m.p1.vollstaendig).toBe(0);
    expect(m.p3.urteil).toBe("unklar");
    expect(m.p4.naechste).toBe("lesepilot");
    expect(m.p4.gruende.join(" ")).toMatch(/nicht erklärt/);
  });
  it("sans comparaison : nicht gemessen, jamais « Vorbereitung »", () => {
    const m = brancheModell({ karte: {}, heute: "2026-12-22", ich: CHEFIN, vergleich: null, recetteGruen: true, stoppGetestet: true });
    expect(m.p2).toBe(null); expect(m.p1).toBe(null);
    expect(m.p4.naechste).toBe("lesepilot");
    expect(m.p4.gruende[0]).toMatch(/nicht gemessen/);
    expect(renderToStaticMarkup(h(PilotBrancheInhalt, { m }))).toContain("nicht gemessen");
  });
  it("AN, données réelles AUS : la carte dit « nicht gemessen »", () => {
    schalterLeserSetzen(() => ({ "concept:v2_pilot_1218": "an" }));
    const html = renderToStaticMarkup(h(PilotBrancheTor, { karte: {}, heute: "2026-12-22", ich: CHEFIN }));
    expect(html).toContain("data-p4=\"lesepilot\"");
    expect(html).toContain("nicht gemessen");
  });
});

describe("⑤ interface : lecture seule, téléphone", () => {
  it("aucun bouton, aucun <select>, aucune unité px sauf 1px, cibles ≥ 2.75rem", () => {
    const m = brancheModell({ karte: karteMit("profile=chefin;von=2026-12-21;bis=2026-12-27"), heute: "2026-12-22", ich: CHEFIN });
    const html = renderToStaticMarkup(h(PilotBrancheInhalt, { m }));
    expect(html).not.toMatch(/<button|<select|<input|<form/);
    expect(html.replace(/\b1px\b/g, "")).not.toMatch(/\d+px/);
    expect(html).toContain("min-height:2.75rem");
    expect(html).toContain("@container v2e (max-width:40rem)");
  });
});
