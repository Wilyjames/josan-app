// gf38 L6 (13.11.2026) — le menu GF sous read_from["gf:profil_v2"].
// Propriétaire : « Oui sort tout du menu sauf Disposition et Kommunikation ».
// AUS (défaut) : NAVG lui-même (même objet) → le menu d'aujourd'hui au caractère près.
// "an" + chefin : le cockpit GF en tête (ses 4 écrans en ONGLETS, décision M4 14.11 …44fl), puis
// PLANUNG / KOMMUNIKATION / UNTERKUNFT & FAHRTEN copiés de NAVG tels quels ; aucun droit retiré ni ajouté.
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { gfNav, gfNavAlle, GF_NAV_BLEIBEN, GF_NAV_ANSICHTEN, GF_KONTROLLE_VIEW, GF_REITER, GF_REITER_START, gfReiterAktiv, gfMenuGruppe } from "../gfKontrolle.js";
import GfReiter from "../components/GfReiter.jsx";
import { DISPO_ALLOW, startAnsicht, setRollenSchalter, ansichtenVon } from "../../../lib/roles.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
// Les groupes de NAVG, dans l'ordre, lus dans la source (NAVG n'est pas exporté).
const block = APP.slice(APP.indexOf("const NAVG=["), APP.indexOf("\n];", APP.indexOf("const NAVG=[")));
const GRUPPEN = [...block.matchAll(/^ \["([^"]+)",\[/gm)].map((m) => m[1]);
// Un NAVG de banc : la même liste de groupes, des entrées marquées par leur groupe.
const NAVG = GRUPPEN.map((g) => [g, [[g.toLowerCase() + "-1", g + " 1", null], [g.toLowerCase() + "-2", g + " 2", null]]]);
const AN = () => true, AUS = () => false;
const PROFILE = Object.keys(DISPO_ALLOW);

afterEach(() => setRollenSchalter(null));

describe("gf38 L6 · menu GF", () => {
  it("les groupes gardés existent dans NAVG (Disposition = PLANUNG + UNTERKUNFT & FAHRTEN ; Kommunikation)", () => {
    for (const g of GF_NAV_BLEIBEN) expect(GRUPPEN, g).toContain(g);
    const planung = block.slice(block.indexOf(' ["PLANUNG"'), block.indexOf("\n", block.indexOf(' ["PLANUNG"')));
    for (const v of ['"material"', '"matverfolgung"', '"fuel"']) expect(planung, v).toContain(v);   // Material et Kraftstoff vivent dans PLANUNG
  });

  it("AUS : NAVG lui-même, pour chaque profil — le menu d'aujourd'hui au caractère près", () => {
    for (const p of PROFILE) {
      expect(gfNav(p, NAVG, {}, AUS)).toBe(NAVG);
      expect(gfNavAlle(p, NAVG, {}, AUS)).toBe(NAVG);
    }
    expect(gfNav("chefin", NAVG)).toBe(NAVG);   // le vrai interrupteur, absent dans le banc → AUS
  });

  it("\"an\" : seul chefin change ; les autres profils gardent NAVG", () => {
    for (const p of PROFILE.filter((x) => x !== "chefin")) expect(gfNav(p, NAVG, {}, AN), p).toBe(NAVG);
  });

  it("\"an\" + chefin : le cockpit GF en tête, puis Disposition et Kommunikation INCHANGÉES (mêmes entrées, ordre de NAVG)", () => {
    const m = gfNav("chefin", NAVG, {}, AN);
    expect(m[0][0]).toBe("GESCHÄFTSFÜHRUNG");
    expect(m[0][1].map((e) => [e[0], e[1]])).toEqual([["gfcockpit", "Geschäftsführung"]]);
    const rest = m.slice(1);
    expect(rest.map((g) => g[0])).toEqual(GRUPPEN.filter((g) => GF_NAV_BLEIBEN.includes(g)));
    for (const g of rest) expect(g).toBe(NAVG.find((x) => x[0] === g[0]));   // le même groupe, pas une copie retouchée
    expect(m.map((g) => g[0])).not.toContain("FUHRPARK");
  });

  it("\"an\" : une vue sortie du menu garde son nom (gfNavAlle)", () => {
    const alle = gfNavAlle("chefin", NAVG, {}, AN).flatMap((g) => g[1]);
    for (const g of NAVG) for (const e of g[1]) expect(alle.find((x) => x[0] === e[0])?.[1]).toBe(e[1]);
  });

  it("aucun droit retiré ni ajouté : DISPO_ALLOW intact (pas de vue neuve), les « Details ansehen » restent ouverts", () => {
    for (const v of GF_NAV_ANSICHTEN) expect(DISPO_ALLOW.chefin, v).toContain(v);
    for (const v of Object.values(GF_KONTROLLE_VIEW)) expect(DISPO_ALLOW.chefin, v).toContain(v);
    for (const p of PROFILE)
      for (const v of ["gfaufgaben", "gfkontrolle", "gfsteuerung"]) expect(DISPO_ALLOW[p], p + " " + v).not.toContain(v);
  });

  it("onglets : seulement sur gfcockpit, pour chefin, sous \"an\" ; l'Aufgabenblick d'abord", () => {
    expect(GF_REITER.map((r) => r[0])).toEqual(["gfaufgaben", "gfcockpit", "gfkontrolle", "gfsteuerung"]);
    expect(GF_REITER_START).toBe("gfaufgaben");
    expect(gfReiterAktiv("gfcockpit", "chefin", AN)).toBe(true);
    expect(gfReiterAktiv("gfcockpit", "chefin", AUS)).toBe(false);
    expect(gfReiterAktiv("gfcockpit", "chefin")).toBe(false);   // le vrai interrupteur, absent → AUS
    expect(gfReiterAktiv("berichte", "chefin", AN)).toBe(false);
    expect(gfReiterAktiv("gfcockpit", "chefin", AN, false), "sans l'hôte (App.jsx), le cockpit d'aujourd'hui").toBe(false);
    for (const p of PROFILE.filter((x) => x !== "chefin")) expect(gfReiterAktiv("gfcockpit", p, AN), p).toBe(false);
    const gesehen = [];
    const html = renderToStaticMarkup(createElement(GfReiter, { p: { view: "gfcockpit", akteur: "chefin" }, Innen: (q) => { gesehen.push(q.view); return createElement("i", null, q.view); } }));
    expect(gesehen).toEqual(["gfaufgaben"]);
    for (const [id] of GF_REITER) expect(html).toContain(`data-anker="gf38.reiter.${id}"`);
    expect(html).toContain('aria-selected="true" data-anker="gf38.reiter.gfaufgaben"');
    const seul = renderToStaticMarkup(createElement(GfReiter, {}));   // rendu sans hôte (audit-schirm-rendu) : ne tombe pas
    expect(seul).toContain('data-anker="gf38.reiter"');
  });

  it("GfCockpit : l'enveloppe rend le cockpit d'aujourd'hui hors onglets (même élément AUS)", () => {
    const src = readFileSync(new URL("../components/GfCockpit.jsx", import.meta.url), "utf8");
    // Z3 (23.12.) : sous zwilling:nach_planspiel_1223, la seule vue « entscheidungen » passe devant ; AUS : la suite de la ligne, inchangée (tor.test.jsx)
    expect(src).toContain('export default function GfCockpit(p) { if (entscheidungenNeuAn(p.view)) return <EntscheidungenNeu key={p.akteur} profil={p.akteur ?? "chefin"} goto={p.goto} weiteres={() => <GfCockpitInnen {...p} />} />; return gfReiterAktiv(p.view, p.akteur ?? "chefin", undefined, p.gfReiter === true) ? <GfReiter Innen={GfCockpitInnen} p={p} /> : <GfCockpitInnen {...p} />; }');
    expect(src).toContain('function GfCockpitInnen({ view, toast, akteur = "chefin", benutzerVorname = "",');
  });

  it("gfMenuGruppe (la ligne NAV d'App.jsx, groupe par groupe) = gfNav ; AUS : items lui-même", () => {
    const nav = (an) => NAVG.map(([g, items]) => [g, gfMenuGruppe("chefin", g, items, {}, an)]).filter((g) => g[1].length);
    expect(nav(AN).map((g) => [g[0], g[1].map((e) => e[0])])).toEqual(gfNav("chefin", NAVG, {}, AN).map((g) => [g[0], g[1].map((e) => e[0])]));
    for (const p of PROFILE) for (const [g, items] of NAVG) {
      expect(gfMenuGruppe(p, g, items, {}, AUS)).toBe(items);
      if (p !== "chefin") expect(gfMenuGruppe(p, g, items, {}, AN)).toBe(items);
    }
  });

  it("App.jsx : la ligne du menu passe par gfMenuGruppe, l'hôte pose gfReiter ; NAVG n'est pas touché et reste lu tel quel ailleurs", () => {
    expect(APP).toContain("const NAV=NAVG.map(([grp,items])=>[grp,gfMenuGruppe(drole,grp,(");
    expect(APP).toContain("<GfCockpit view={view} gfReiter toast={props.toast}");
    expect(APP).toContain("const label=NAVG.flatMap(");
    expect(APP).toContain("fadenBauen({navg:NAVG,view,");
    expect(APP).toContain('{["gfcockpit","berichte","entscheidungen"].includes(view)&&');   // les onglets vivent DANS gfcockpit : pas de route neuve
    expect(APP).not.toContain("GF_NAV_ANSICHTEN");
    expect(block).toContain('["GESCHÄFTSFÜHRUNG",[["gfcockpit","Zahlen-Cockpit",I.chart],["berichte","Berichte",I.doc]]]');
  });

  it("atterrissage : AUS = la règle d'aujourd'hui ; \"an\" → chefin sur son cockpit (onglet Aufgabenblick), les autres inchangés", () => {
    const vorher = Object.fromEntries(PROFILE.map((p) => [p, startAnsicht(p)]));
    setRollenSchalter(() => ({ "gf:profil_v2": "aus" }));
    for (const p of PROFILE) expect(startAnsicht(p), p).toBe(vorher[p]);
    setRollenSchalter(() => ({ "gf:profil_v2": "an" }));
    for (const p of PROFILE) expect(startAnsicht(p), p).toBe(p === "chefin" && ansichtenVon(p).includes("gfcockpit") ? "gfcockpit" : vorher[p]);
    expect(startAnsicht("chefin")).toBe("gfcockpit");
  });
});
