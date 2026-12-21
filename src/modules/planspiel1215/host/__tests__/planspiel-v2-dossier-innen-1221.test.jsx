// ============================================================
//  P-V2-DOSSIER-INNEN 1221 (clé planspiel:v2_dossier_innen_1221, AUS) — BANC du niveau « Dossier » du Planspiel :
//   ① AUS : l'hôte rend la vue d'hier (même composant, aucune enveloppe, aucune porte) ; « v2dossier » suit le chemin d'hier ;
//   ② AN : la barre de « Netz der Abläufe » (zwilling) et de chaque Ablauf porte « Dossier » ; les autres lieux non ;
//      le niveau lu = les 6 écrans montés, qui portent les 9 parties du lot L4 ;
//   ③ la vue : un écran monté si ses clés exigées sont AN ; sinon « Ausgeschaltet … nichts gelesen » ; un écran vide le dit ;
//      un écran qui tombe ne fait pas tomber le niveau ; les vrais écrans V2 se montent clés AUS sans rien lire.
//   ④ HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : clé fix:planspiel_l4_ecrans_v2_1221 AUS = la reprise à
//      l'octet, aucun module V2 chargé ; AN = chaque partie prête monte son écran V2 réel (plus de « nicht verfügbar »).
//  DONNÉES : aucune (seulement l'état des clés) ; « (erfunden) » pour les écrans de remplacement.
// ============================================================
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as SK from "../../../../lib/schalterKarte.js";

const { INNEN_MOTOR_SCHALTER } = await import("../innen.js");
const { innenMotorBauen } = await import("../innenMotor.jsx");
const { ANSICHTEN } = await import("../innenAnsichten.js");
const { DOSSIER_ANSICHT } = await import("../innenMotor.jsx");
const D = await import("../dossierInnen1221.js");

const SCHL = "planspiel:v2_dossier_innen_1221";
const ZW = "planspiel:innen_zwilling_1218", ABL = "planspiel:ablauf_innen_1218";
afterEach(() => { SK.schalterLeserSetzen(null); });
const html = (el) => renderToStaticMarkup(el);
/** La porte que l'enveloppe pose dans `aktionen` (l'élément rendu par W, sans DOM). */
const tuerVon = (W, p) => { const el = W(p); const kids = React.Children.toArray(el.props.aktionen.props.children); return { el, kids, tuer: kids.find((k) => k && k.props && k.props["data-geste"] === "planspiel-v2-dossier") }; };

function Vue(p) { return <div data-vue="">{p.aktionen}</div>; }
function bauen(extra = {}) {
  const k = { [INNEN_MOTOR_SCHALTER]: "an", [ZW]: "an", ...extra };
  SK.schalterLeserSetzen(() => k);
  const wurzeln = [];
  const wurzelBauen = (el) => { const w = { el, render: vi.fn(), unmount: vi.fn() }; wurzeln.push(w); return w; };
  const ansicht = vi.fn(async () => Vue);
  const I = innenMotorBauen({ app: { _innenQ: {} }, profil: "chefin", heute: "2026-12-21", ansichtLaden: ansicht, wurzelBauen });
  expect(I.oeffnen({}, "netz", {})).toBe(true);
  const props = wurzeln[0].render.mock.calls.at(-1)[0].props;
  return { I, props, ansicht };
}

describe("① AUS : la couche d'hier", () => {
  it("la vue du lieu est celle chargée, telle quelle ; aucune porte « Dossier »", async () => {
    const { props } = bauen();
    expect(await props.ansichtLaden("zwilling")).toBe(Vue);   // Abläufe AUS : la vue chargée elle-même
    const { props: p2 } = bauen({ [ABL]: "an" });
    const W = await p2.ansichtLaden("zwilling");
    expect(W.name).toBe("MitAblaufZiel");   // Abläufe AN : l'enveloppe d'hier, et elle seule
    expect(html(<W aktionen={null} />)).not.toContain("Dossier");
    expect(html(<Vue aktionen={null} />)).toBe('<div data-vue=""></div>');
  });
  it("« v2dossier » n'est pas un niveau : le chemin d'hier (aucun modèle du dossier)", async () => {
    const { I } = bauen();
    const r = await I.lesen(D.DOSSIER_ZIEL);
    expect(r && r.domaene).not.toBe(D.DOSSIER_DOMAENE);
  });
  it("clé illisible = AUS", () => {
    expect(D.dossierInnenAn(() => { throw new Error("illisible"); })).toBe(false);
    expect(D.dossierInnenAn((k) => (k === SCHL ? "an" : false))).toBe(false);   // seul `true` (schalterAn) vaut AN
    expect(D.dossierLesen({ an: () => false })).toEqual({ art: "aus", domaene: D.DOSSIER_DOMAENE });
  });
});

describe("② AN : la porte et le niveau", () => {
  it("Netz der Abläufe (zwilling) et chaque Ablauf portent « Dossier » ; un clic ouvre le niveau v2dossier", async () => {
    const { props } = bauen({ [SCHL]: "an", [ABL]: "an" });
    for (const d of ["zwilling", "ablauf"]) {
      const W = await props.ansichtLaden(d);
      expect(W).not.toBe(Vue);
      expect(await props.ansichtLaden(d)).toBe(W);   // une enveloppe par vue : React ne remonte pas la vue
      const onZiel = vi.fn();
      const { kids, tuer } = tuerVon(W, { aktionen: <span>Einstellen</span>, onZiel });
      expect(kids.length).toBe(2);   // l'action d'hier reste, la porte s'ajoute
      expect(tuer.props.children).toBe("Dossier");
      tuer.props.onClick();
      expect(onZiel).toHaveBeenCalledWith(D.DOSSIER_ZIEL);
      expect(html(<W aktionen={null} onZiel={onZiel} />)).toContain(">Dossier</button>");
    }
  });
  it("les autres lieux gardent leur vue telle quelle", async () => {
    const { props } = bauen({ [SCHL]: "an" });
    expect(await props.ansichtLaden("fuhrpark")).toBe(Vue);
  });
  it("le niveau lu : 6 écrans, les 9 parties du lot L4, l'état des clés lu sur la carte", async () => {
    const { I } = bauen({ [SCHL]: "an", "concept:v2_ecran_dossier_1217": "an" });
    const r = await I.lesen(D.DOSSIER_ZIEL);
    expect(r.art).toBe("innen");
    expect(r.domaene).toBe(D.DOSSIER_DOMAENE);
    expect(r.modell.titel).toBe("Dossier");
    expect(r.modell.teile.map((t) => t.id)).toEqual(["dossier", "entscheidung", "ausfuehrung", "krise", "signale", "selbst"]);
    expect(D.PARAGRAPHEN).toEqual(["5.4", "9.5", "11.1", "12.2", "14.1", "14.2", "14.4", "14.7", "19.3"]);
    const dos = r.modell.teile.find((t) => t.id === "dossier"), ent = r.modell.teile.find((t) => t.id === "entscheidung");
    expect(dos.bereit).toBe(true);
    expect(ent.bereit).toBe(false);
    expect(ent.schalter.find((s) => s.name === "concept:v2_dossier_1218")).toEqual({ name: "concept:v2_dossier_1218", an: false, pflicht: true });
  });
  it("la vue du niveau est chargée à la demande, hors du registre des vues (ANSICHTEN inchangé)", async () => {
    expect(Object.keys(ANSICHTEN)).not.toContain(D.DOSSIER_DOMAENE);
    const m = await DOSSIER_ANSICHT();
    expect(typeof m.default).toBe("function");
    const { props } = bauen({ [SCHL]: "an" });
    expect(await props.ansichtLaden(D.DOSSIER_DOMAENE)).toBe(m.default);
  });
});

describe("③ la vue du niveau", () => {
  const modell = (bereit) => D.dossierModell({ an: (k) => bereit.some((id) => D.TEILE.find((t) => t.id === id).pflicht.includes(k)) });
  it("monté si les clés exigées sont AN ; sinon « Ausgeschaltet … nichts gelesen » ; le fil, les parties, sans ✓ ni <select>", async () => {
    const { default: V, TEXT } = await import("../DossierInnen1221.jsx");
    const montage = { dossier: () => <p>Fall (erfunden)</p>, entscheidung: () => <p>Entscheidung (erfunden)</p> };
    const h = html(<V innen={modell(["dossier", "entscheidung"])} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: "Netz der Abläufe", ziel: "ebene:0" }, { titel: "Dossier" }]} onZiel={() => {}} onZurueck={() => {}} montage={montage} />);
    expect(h).toContain("Fall (erfunden)");
    expect(h).toContain("Entscheidung (erfunden)");
    expect(h.split(TEXT.aus).length - 1).toBe(4);
    expect(h).toContain("Konzept §5.4, §19.3");
    expect(h).toContain('aria-current="page">Dossier<');
    expect(h).not.toMatch(/✓|<select/);
    expect((h.match(/[\d.]+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
  });
  it("les vrais écrans V2, toutes clés AUS : rien monté, rien lu", async () => {
    SK.schalterLeserSetzen(() => ({}));
    const { default: V, TEXT } = await import("../DossierInnen1221.jsx");
    const h = html(<V innen={D.dossierModell({ an: () => false })} pfad={[]} onZiel={() => {}} onZurueck={() => {}} />);
    expect(h.split(TEXT.aus).length - 1).toBe(6);
    expect(h).not.toContain("data-psdi-blatt");
  });
  it("REPRISE (V2_HOSTS gelé, n°146) : toutes clés AN, montage par défaut → chaque partie « Ansicht nicht verfügbar » (BLOQUÉ), rien monté", async () => {
    const { default: V, TEXT, MONTAGE } = await import("../DossierInnen1221.jsx");
    expect(Object.keys(MONTAGE)).toEqual([]);
    const h = html(<V innen={D.dossierModell({ an: () => true })} pfad={[]} onZiel={() => {}} onZurueck={() => {}} />);
    expect(h.split('data-psdi-zustand="nicht-verfuegbar"').length - 1).toBe(6);
    expect(h.split(TEXT.gesperrt).length - 1).toBe(6);
    expect(h).not.toContain("data-psdi-blatt");
    expect(h.split(TEXT.aus).length - 1).toBe(0);
  });
  it("aucun fichier du lot hors v2 n'importe la V2", async () => {
    const fs = await import("node:fs");
    for (const f of ["dossierInnen1221.js"]) expect(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), f).not.toMatch(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : la vue est un hôte inscrit — AUCUN import statique, des import() de SES cibles seulement (④)
    const src = fs.readFileSync(new URL("../DossierInnen1221.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    expect([...src.matchAll(/\bimport\s*\(\s*["']\.\.\/\.\.\/v2\/([^"']+)["']/g)].map((x) => x[1]).sort()).toEqual(["anschluss/EchtAnsicht.jsx", "ansicht/V2Dossier.jsx", "ansicht/V2Krise.jsx", "ansicht/V2Selbst.jsx", "ansicht/ausfuehrung/V2Ausfuehrung.jsx", "ansicht/entscheidung/EntscheidungAnlegen.jsx"]);
  });
  it("chaque partie dit ses clés « an » / « aus » lues sur la carte (jamais d'état inventé)", () => {
    const m = D.dossierModell({ an: (k) => k === "concept:v2_dossier_phasen_1220" });
    const aus = m.teile.find((t) => t.id === "ausfuehrung");
    return import("../DossierInnen1221.jsx").then(({ schalterSatz, TEXT }) => {
      expect(schalterSatz(aus)).toBe(`${TEXT.nichtBereit} Zusätzliche Zeilen eingeschaltet: 1 von 4.`);
      expect(schalterSatz(D.dossierModell({ an: () => true }).teile[0])).toBe(`${TEXT.bereit} Zusätzliche Zeilen eingeschaltet: 1 von 1.`);
    expect(aus.schalter.find((s) => s.name === "concept:v2_dossier_phasen_1220").an).toBe(true);
    expect(aus.schalter.filter((s) => s.an).length).toBe(1);
      expect(aus.bereit).toBe(false);
    });
  });
});

describe("④ écrans V2 (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
  const FIX = "fix:planspiel_l4_ecrans_v2_1221";
  const malen = async (karte) => { SK.schalterLeserSetzen(() => karte); const { default: V } = await import("../DossierInnen1221.jsx"); return html(<V innen={D.dossierModell({ an: () => true })} pfad={[]} onZiel={() => {}} onZurueck={() => {}} />); };
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", async () => {
    const V = await import("../DossierInnen1221.jsx");
    const { SCHLUESSEL } = await import("../../../v2/pilot/plan.js");
    expect(V.ECRANS_V2_SCHALTER).toBe(FIX);
    expect(V.ecransV2An((k) => k === FIX)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(V.ecransV2An(an)).toBe(false);
    expect(SCHLUESSEL.filter((x) => x.key === FIX)).toHaveLength(0);
  });
  it("AUS : aucun module V2 chargé ; même HTML avant et après un chargement (6 × « Ansicht nicht verfügbar »)", async () => {
    const V = await import("../DossierInnen1221.jsx");
    const vor = await malen({});
    expect(V.ecransV2Stand()).toBeNull();
    expect(vor.split(V.TEXT.gesperrt).length - 1).toBe(6);
    await V.ecransV2Laden();
    expect(await malen({})).toBe(vor);
  });
  it("AN : chaque partie prête monte son écran V2 (data-psdi-blatt), plus de « nicht verfügbar » ; un montage passé en prop reste prioritaire", async () => {
    const V = await import("../DossierInnen1221.jsx");
    const m = await V.ecransV2Laden();
    expect(Object.keys(m).sort()).toEqual(["ausfuehrung", "dossier", "entscheidung", "krise", "selbst", "signale"]);
    const h = await malen({ [FIX]: "an" });
    expect(h.split("data-psdi-blatt=").length - 1).toBe(6);
    expect(h).not.toContain(V.TEXT.gesperrt);
    expect(h).not.toContain('data-psdi-zustand="laedt"');
    expect(h).not.toMatch(/✓|<select/);
    SK.schalterLeserSetzen(() => ({ [FIX]: "an" }));
    const p = html(<V.default innen={D.dossierModell({ an: (k) => D.TEILE.find((t) => t.id === "dossier").pflicht.includes(k) })} pfad={[]} montage={{ dossier: () => <p>Fall (erfunden)</p> }} />);
    expect(p).toContain("Fall (erfunden)");
  });
});
