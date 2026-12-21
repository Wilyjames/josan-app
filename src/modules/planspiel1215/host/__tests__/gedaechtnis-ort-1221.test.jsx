// L6 P-V2-GEDAECHTNIS-ORT · 21.12.2026 (ordre n°138) — banc de la clé planspiel:v2_gedaechtnis_ort_1221.
//  AUS (absente, « aus », autre valeur, illisible) et AN hors Leitung : le pont des intérieurs rend pour CHAQUE élément de la table
//  exactement ce qu'il rendait (même objet, deep-equal), rien n'est chargé. AN + Leitung : « Gedächtnis » ouvre le lieu V2 = l'intérieur
//  d'hier (mêmes maisons) + le bloc V2. CORRECTIF K-PS-QUART2 (21.12) : la vue n'importe plus la V2 (garde zeit V2_HOSTS, liste
//  inchangée, COORD2 n°146) ; Ergebnis et Nutzen disent « nicht verfügbar » (BLOQUÉ : aucun hôte inscrit ne les expose).
//  HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : clé fix:planspiel_l6_ecrans_v2_1221 AUS = la reprise à l'octet,
//  aucun module V2 chargé ; AN = la Zwilling-Steuerung (Ergebnis) et nutzenDazu (Nutzen) montés, chacun avec ses clés.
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
    expect(Object.keys(ANSICHTEN)).toEqual(["baustelle", "mitarbeiter", "wochenplan", "profil", "zentrale", "quartiere", "assistent_stimme", "ablauf", "gedaechtnis_ort"]);   // + L10 assistent_stimme (fusion prod ebbec784f9 : liste exacte = union)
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
  it("la vue : la vue d'hier du lieu, puis le bloc V2 ; Ergebnis et Nutzen « nicht verfügbar » (BLOQUÉ : aucun hôte V2 inscrit ne les expose, V2_HOSTS inchangée), même clés des écrans AN", async () => {
    schalterLeserSetzen(() => ({ [V2_ECRAN_STEUERUNG]: "an", [V2_ZWILLING_SUITE]: "an", [V2_ERGEBNIS]: "an", [V2_ECRAN_NUTZEN]: "an" }));
    const r = await bauen({ an }).lesen({ domaene: "gedaechtnis_ort", ziel: "org.gedaechtnis" });
    const html = renderToStaticMarkup(<GedaechtnisOrtAnsicht innen={r.modell} pfad={[{ titel: "Stadt" }, { titel: "Gedächtnis" }]} onZiel={() => {}} onZurueck={() => {}} nacht thema="dunkel" />);
    expect(html).toContain('data-pg-v2=""');
    expect(html).toContain(TEXT.titel);
    expect(html.indexOf('data-pg-v2=""')).toBeGreaterThan(html.lastIndexOf(">Objekte<"));   // les maisons d'hier d'abord, intactes
    expect(html).toContain(SPRUNG);   // le bouton de la barre du haut qui mène au bloc
    expect(html).toContain('id="pg-v2-gedaechtnis"');
    expect(html).toContain('data-nicht-verfuegbar="ergebnis"');
    expect(html).toContain('data-nicht-verfuegbar="nutzen"');
    expect(html.split(TEXT.nichtVerfuegbar).length - 1).toBe(2);
    expect(html).toContain(TEXT.ergebnisWo);
    expect(html).toContain(TEXT.nutzenWo);
    expect(html).not.toContain("data-v2-nutzen");   // rien d'inventé à la place de l'écran
    expect(html).not.toContain('data-anker="v2.steuerung"');
  });
  it("sans hôte : chaque partie le dit, pour tout profil ; un hôte qui fournit Ergebnis / nutzen les monte tels quels", () => {
    schalterLeserSetzen(() => ({}));
    for (const profil of ["chefin", "master", "einsatzleiter", null]) {
      const html = renderToStaticMarkup(<GedaechtnisV2 profil={profil} />);
      expect(html).toContain('data-nicht-verfuegbar="ergebnis"');
      expect(html).toContain('data-nicht-verfuegbar="nutzen"');
    }
    const E = () => <i data-e="" />;
    const html = renderToStaticMarkup(<GedaechtnisV2 profil="chefin" Ergebnis={E} ergebnisAn={() => true} nutzen={(el, ich) => (ich && ich.drole === "chefin" ? <b data-n="" /> : el)} />);
    expect(html).toContain('data-e=""');
    expect(html).toContain('data-n=""');
    expect(html).not.toContain("data-nicht-verfuegbar");
    expect(renderToStaticMarkup(<GedaechtnisV2 profil="chefin" Ergebnis={E} ergebnisAn={() => false} />)).toContain('data-nicht-verfuegbar="ergebnis"');
  });
  it("garde zeit V2_HOSTS : la logique du lieu n'importe RIEN de src/modules/v2 ; la vue (hôte inscrit) : aucun import statique, import() de SES cibles", () => {
    // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : la vue est un hôte inscrit
    const vue = fs.readFileSync(path.join(__dirname, "../gedaechtnisOrtAnsicht1221.jsx"), "utf8");
    expect(vue).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    expect([...vue.matchAll(/\bimport\s*\(\s*["']\.\.\/\.\.\/v2\/([^"']+)["']/g)].map((x) => x[1]).sort()).toEqual(["ansicht/nutzen/V2Nutzen.jsx", "ansicht/nutzen/schalter.js", "ansicht/zwilling/V2Zwilling.jsx", "ansicht/zwilling/schalter.js", "ansicht/zwilling/steuerungEcht.jsx"]);
    for (const f of ["../gedaechtnisOrt1221.js"]) {
      const src = fs.readFileSync(path.join(__dirname, f), "utf8");
      const ziele = [...src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["']([^"']+)["']/gm)].map((m) => path.resolve(path.join(__dirname, ".."), m[1]));
      expect(ziele.filter((z) => z.includes(`${path.sep}modules${path.sep}v2${path.sep}`)), f).toEqual([]);
    }
  });
  it("pureté : la vue n'importe rien de v2/ansicht/ergebnis (l'hôte unique reste V2Zwilling.jsx)", () => {
    const src = fs.readFileSync(path.join(__dirname, "../gedaechtnisOrtAnsicht1221.jsx"), "utf8") + fs.readFileSync(path.join(__dirname, "../gedaechtnisOrt1221.js"), "utf8");
    expect(src).not.toMatch(/from\s*["'][^"']*ansicht\/ergebnis/);
  });
  it("règles d'écran : rem et var(--fs-*), 1px seulement ; aucun <select>, aucun nom de personne", () => {
    const src = fs.readFileSync(path.join(__dirname, "../gedaechtnisOrtAnsicht1221.jsx"), "utf8");
    expect(src.replace(/1px/g, "")).not.toMatch(/\d+px/);
    expect(src).not.toMatch(/<select/);
    expect(src).toMatch(/var\(--fs-/);
  });
});

describe("écrans V2 (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
  const FIX = "fix:planspiel_l6_ecrans_v2_1221";
  const an = (k) => k === K || k === ZW || k === INNEN_MOTOR_SCHALTER;
  const ECRANS = { [V2_ECRAN_STEUERUNG]: "an", [V2_ZWILLING_SUITE]: "an", [V2_ERGEBNIS]: "an", [V2_ECRAN_NUTZEN]: "an" };
  const malen = async (karte) => {
    schalterLeserSetzen(() => karte);
    const r = await bauen({ an }).lesen({ domaene: "gedaechtnis_ort", ziel: "org.gedaechtnis" });
    return renderToStaticMarkup(<GedaechtnisOrtAnsicht innen={{ ...r.modell, v2Gedaechtnis: { profil: "chefin" } }} pfad={[{ titel: "Stadt" }, { titel: "Gedächtnis" }]} onZiel={() => {}} onZurueck={() => {}} />);
  };
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", async () => {
    const V = await import("../gedaechtnisOrtAnsicht1221.jsx");
    expect(V.ECRANS_V2_SCHALTER).toBe(FIX);
    expect(V.ecransV2An((k) => k === FIX)).toBe(true);
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(V.ecransV2An(f)).toBe(false);
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/pilot/plan.js"), "utf8")).not.toContain(FIX);
  });
  it("AUS : aucun module V2 chargé ; même HTML avant et après un chargement (« nicht verfügbar »)", async () => {
    const V = await import("../gedaechtnisOrtAnsicht1221.jsx");
    const vor = [await malen(ECRANS), await malen({})];
    expect(V.ecransV2Stand()).toBeNull();
    for (const h of vor) expect(h.split(TEXT.nichtVerfuegbar).length - 1).toBe(2);
    await V.ecransV2Laden();
    expect([await malen(ECRANS), await malen({})]).toEqual(vor);
  });
  it("AN : Ergebnis = la Zwilling-Steuerung montée, Nutzen = nutzenDazu monté ; plus de « nicht verfügbar » ; une clé aus : le Schalter dit", async () => {
    const V = await import("../gedaechtnisOrtAnsicht1221.jsx");
    await V.ecransV2Laden();
    const h = await malen({ ...ECRANS, [FIX]: "an" });
    expect(h).toContain("data-pg-v2-echt");
    expect(h).not.toContain(TEXT.nichtVerfuegbar);
    expect(h).toContain('data-anker="v2.steuerung"');
    expect(h).toContain('data-v2-nutzen=""');
    expect(h.indexOf('data-pg-v2=""')).toBeGreaterThan(h.lastIndexOf(">Objekte<"));
    const aus = await malen({ [FIX]: "an" });
    expect(aus).toContain(TEXT.aus(V2_ECRAN_STEUERUNG));
    expect(aus).toContain(TEXT.nutzenNicht(V2_ECRAN_NUTZEN));
    expect(aus).not.toContain('data-anker="v2.steuerung"');
    expect(h).not.toMatch(/✓|<select/);
  });
});
