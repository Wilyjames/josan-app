// L6 P-V2-GEDAECHTNIS-ORT · 21.12.2026 (ordre n°138) — banc de la clé planspiel:v2_gedaechtnis_ort_1221.
//  AUS (absente, « aus », autre valeur, illisible) et AN hors Leitung : le pont des intérieurs rend pour CHAQUE élément de la table
//  exactement ce qu'il rendait (même objet, deep-equal), rien n'est chargé. AN + Leitung : « Gedächtnis » ouvre le lieu V2 = l'intérieur
//  d'hier (mêmes maisons) + les écrans V2 montés (Ergebniskontrolle, Nutzen) ; clé d'un écran aus → la ligne qui le dit.
//  DONNÉES INVENTÉES. À rejouer en TZ=UTC et TZ=Europe/Berlin.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";
import * as G from "../gedaechtnisOrt1221.js";
import { GedaechtnisV2, TEXT, SPRUNG, mitBasis } from "../gedaechtnisOrtAnsicht1221.jsx";
import GedaechtnisOrtAnsicht from "../gedaechtnisOrtAnsicht1221.jsx";
import { innenMotorBauen } from "../innenMotor.jsx";
import { INNEN_MOTOR_SCHALTER, INNEN_SCHALTER } from "../innen.js";
import { ansichtFuer, ANSICHTEN } from "../innenAnsichten.js";
import { V2_ERGEBNIS } from "../../../v2/ansicht/ergebnis/schalter.js";
import { V2_ECRAN_STEUERUNG, V2_ZWILLING_SUITE } from "../../../v2/ansicht/zwilling/schalter.js";
import { V2_ECRAN_NUTZEN } from "../../../v2/ansicht/nutzen/schalter.js";

const K = G.GEDAECHTNIS_ORT_SCHALTER;
const WURZEL = path.resolve(__dirname, "../../../../..");
afterEach(() => schalterLeserSetzen(null));
const ZW = INNEN_SCHALTER.zwilling;

const bauen = ({ profil = "chefin", an }) => {
  const app = { _innenQ: {}, _innenMinute: 7 };
  return innenMotorBauen({ app, profil, heute: "2026-12-21", ansichtLaden: async () => null, an, wurzelBauen: () => ({ render: () => {}, unmount: () => {} }) });
};
const IDS = Object.keys(ZUORDNUNG.elemente);

describe("la clé, le plan, la fiche", () => {
  it("littéral, une ligne plan.js (Leitung), une fiche docs/schalter livrée AUS", () => {
    expect(K).toBe("planspiel:v2_gedaechtnis_ort_1221");
    const plan = fs.readFileSync(path.join(WURZEL, "src/modules/v2/pilot/plan.js"), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${K}"`)).length).toBe(1);
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/planspiel-v2-gedaechtnis-ort-1221.md"), "utf8");
    expect(f).toMatch(/livrée AUS/);
    expect(f).toMatch(/\*\*Profil\*\* : Geschäftsführung und Administrator/);
  });
});

describe("AUS : le pont des intérieurs d'hier, pour chaque élément", () => {
  const basis = new Set([INNEN_MOTOR_SCHALTER, ZW]);
  const faelle = {
    absent: (k) => basis.has(k), aus: (k) => basis.has(k) || (k === K ? "aus" : false) === true,
    wahr: (k) => basis.has(k), illisible: (k) => { if (k === K) throw new Error("x"); return basis.has(k); },
  };
  const ref = bauen({ an: (k) => basis.has(k) });
  for (const [name, an] of Object.entries(faelle)) {
    it(`clé ${name} : was(id) identique sur les ${IDS.length} éléments`, () => {
      const I = bauen({ an });
      for (const id of IDS) expect(I.was(id)).toEqual(ref.was(id));
      expect(G.gedaechtnisOrtWas("org.gedaechtnis", { profil: "chefin", an })).toBe(null);
    });
  }
  it("AN mais hors Leitung (Einsatzleitung, Kraftstoff, sans profil) : l'intérieur d'hier", () => {
    const an = (k) => basis.has(k) || k === K;
    for (const profil of ["einsatzleiter", "kraftstoff", "lohn", null]) {
      const I = bauen({ profil, an }), R = bauen({ profil, an: (k) => basis.has(k) });
      expect(I.was("org.gedaechtnis")).toEqual(R.was("org.gedaechtnis"));
      expect(I.was("org.gedaechtnis")).toEqual({ art: "innen", ref: "org.gedaechtnis" });
    }
  });
  it("les vues d'hier : chaque domaine garde son chargeur ; le morceau V2 n'est chargé que par son domaine", async () => {
    for (const d of ["baustelle", "mitarbeiter", "wochenplan", "profil", "zentrale", "quartiere", "ablauf", "gedaechtnis_ort"]) expect(Object.keys(ANSICHTEN)).toContain(d);   // les lots voisins (L10) ajoutent leur domaine : la liste n'est pas exclusive
    const A = await ansichtFuer("gedaechtnis_ort");
    expect(A).toBe(mitBasis(await ansichtFuer("zwilling")));   // la vue d'hier du lieu (le même composant), enveloppée
    expect(mitBasis(null)).toBe(GedaechtnisOrtAnsicht);
  });
});

describe("AN + Leitung : le lieu « Gedächtnis » avec les écrans V2", () => {
  const an = (k) => [INNEN_MOTOR_SCHALTER, ZW, K].includes(k);
  it("org.gedaechtnis seulement ; les autres lieux comme hier", () => {
    const I = bauen({ an }), R = bauen({ an: (k) => k !== K && an(k) });
    expect(I.was("org.gedaechtnis")).toEqual({ art: "innen", ref: { domaene: "gedaechtnis_ort", ziel: "org.gedaechtnis" } });
    for (const id of IDS.filter((x) => x !== "org.gedaechtnis")) expect(I.was(id)).toEqual(R.was(id));
    expect(bauen({ profil: "master", an }).was("org.gedaechtnis").ref.domaene).toBe("gedaechtnis_ort");
  });
  it("lesen : l'intérieur d'hier (mêmes maisons), titre « Gedächtnis », profil passé à la vue", async () => {
    const I = bauen({ an });
    const alt = await I.lesen({ domaene: "zwilling", ziel: "org.gedaechtnis" });
    expect(alt.art).toBe("innen");
    const r = await I.lesen(I.was("org.gedaechtnis").ref);
    expect(await I.lesen("org.gedaechtnis")).toEqual(r);   // un lien du fil (« org.gedaechtnis ») mène au même lieu
    expect(r.art).toBe("innen");
    expect(r.domaene).toBe("gedaechtnis_ort");
    expect(r.modell.titel).toBe("Gedächtnis");
    expect(r.modell.objekte).toEqual(alt.modell.objekte);
    expect(r.modell.objekte.length).toBeGreaterThan(0);
    expect(r.modell.v2Gedaechtnis).toEqual({ profil: "chefin" });
  });
  it("intérieur du Zwilling aus ou tombé : le lieu le dit (« nicht gelesen »), rien d'inventé", async () => {
    const r = await G.gedaechtnisOrtLesen({ ziel: "org.gedaechtnis" }, { profil: "chefin", heute: "2026-12-21", zwillingLesen: async () => ({ art: "aus" }) });
    expect(r.modell.titel).toBe("Gedächtnis");
    expect(r.modell.objekte).toBe(undefined);
    expect(r.modell.stand.kw).toBe("nicht gelesen");
    const t = await G.gedaechtnisOrtLesen({}, { zwillingLesen: async () => { throw new Error("x"); } });
    expect(t.modell.nichtGelesen).toEqual(["Inneres des Zwillings: nicht gelesen"]);
  });
  it("la vue : la vue d'hier du lieu, puis le bloc V2 ; la Zwilling-Steuerung (hôte de l'Ergebniskontrolle) montée telle quelle ; Nutzen monté pour la Geschäftsführung", async () => {
    schalterLeserSetzen(() => ({ [V2_ECRAN_STEUERUNG]: "an", [V2_ZWILLING_SUITE]: "an", [V2_ERGEBNIS]: "an", [V2_ECRAN_NUTZEN]: "an" }));
    const r = await bauen({ an }).lesen({ domaene: "gedaechtnis_ort", ziel: "org.gedaechtnis" });
    const html = renderToStaticMarkup(<GedaechtnisOrtAnsicht innen={r.modell} pfad={[{ titel: "Stadt" }, { titel: "Gedächtnis" }]} onZiel={() => {}} onZurueck={() => {}} nacht thema="dunkel" />);
    expect(html).toContain('data-pg-v2=""');
    expect(html).toContain(TEXT.titel);
    expect(html.indexOf('data-pg-v2=""')).toBeGreaterThan(html.lastIndexOf(">Objekte<"));   // les maisons d'hier d'abord, intactes
    expect(html).toContain(SPRUNG);   // le bouton de la barre du haut qui mène au bloc
    expect(html).toContain('id="pg-v2-gedaechtnis"');
    expect(html).toContain("data-v2-nutzen");   // l'écran Nutzen de l'écran Pilot, monté
    expect(html).not.toContain("Ausgeschaltet");
    expect(html).toContain('data-anker="v2.steuerung"');   // la Zwilling-Steuerung, telle quelle
    expect(html).toContain('data-geste="v2-steuerung-ergebnis"');   // son bouton « Ergebniskontrolle » (ouvre l'écran : capture nachher-1.3)
  });
  it("clés des écrans aus, ou profil hors Geschäftsführung : la ligne le dit, aucun écran", () => {
    schalterLeserSetzen(() => ({}));
    const html = renderToStaticMarkup(<GedaechtnisV2 profil="chefin" />);
    expect(html).toContain(TEXT.aus(V2_ECRAN_STEUERUNG));
    expect(html).toContain(TEXT.nutzenNicht(V2_ECRAN_NUTZEN));
    expect(html).not.toContain("data-v2-nutzen");
    schalterLeserSetzen(() => ({ [V2_ECRAN_NUTZEN]: "an" }));
    expect(renderToStaticMarkup(<GedaechtnisV2 profil="einsatzleiter" />)).toContain(TEXT.nutzenNicht(V2_ECRAN_NUTZEN));
  });
  it("pureté : la vue n'importe rien de v2/ansicht/ergebnis (l'hôte unique reste V2Zwilling.jsx)", () => {
    const src = ["../gedaechtnisOrtAnsicht1221.jsx", "../gedaechtnisOrt1221.js", "../../../v2/ansicht/planspiel1221/GedaechtnisV2.jsx"].map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
    expect(src).not.toMatch(/from\s*["'][^"']*ansicht\/ergebnis/);
    // le bloc V2 reste sans paie (banc v2 keine-paie, cliquet) : la Zwilling-Steuerung lui est passée par l'hôte, jamais importée
    expect(fs.readFileSync(path.join(__dirname, "../../../v2/ansicht/planspiel1221/GedaechtnisV2.jsx"), "utf8")).not.toMatch(/from\s*["'][^"']*V2Zwilling/);
    schalterLeserSetzen(() => ({ [V2_ECRAN_STEUERUNG]: "an", [V2_ZWILLING_SUITE]: "an" }));
    expect(renderToStaticMarkup(<GedaechtnisV2 profil="chefin" />)).toContain(TEXT.aus(V2_ECRAN_STEUERUNG));   // sans hôte passé : la ligne, jamais un écran inventé
  });
  it("règles d'écran : rem et var(--fs-*), 1px seulement ; aucun <select>, aucun nom de personne", () => {
    const src = ["../gedaechtnisOrtAnsicht1221.jsx", "../../../v2/ansicht/planspiel1221/GedaechtnisV2.jsx"].map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n");
    expect(src.replace(/1px/g, "")).not.toMatch(/\d+px/);
    expect(src).not.toMatch(/<select/);
    expect(src).toMatch(/var\(--fs-/);
  });
});
