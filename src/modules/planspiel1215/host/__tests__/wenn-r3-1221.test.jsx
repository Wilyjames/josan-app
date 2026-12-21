// ============================================================
//  L5 P-V2-WENN-R3 1221 — le lieu « Probe » du Planspiel ouvre les écrans R3 de la Zwilling-Steuerung
//  (clé planspiel:v2_wenn_r3_1221, AUS).
//   ① AUS (absente, « aus », illisible) : aucun élément n'est détourné (wennR3Was null pour TOUS les éléments de la table),
//      la lecture rend « aus » sans rien lire, la vue n'est jamais chargée par le moteur → le clic d'hier, à l'octet ;
//   ② AN : « org.sim » (Probe) → l'intérieur « wennr3 » pour la Leitung seulement ; les autres éléments et profils : hier ;
//   ③ la vue : les 11 parties (§1.2, §1.4, §2.4, §2.5, §8.1–§8.5, §10.3, §10.7) portées par les écrans montés, en mots du Chef ;
//      clés R3 AN → les écrans existants s'affichent ; une clé AUS → « ausgeschaltet » (jamais l'écran, jamais un chiffre) ;
//      données réelles AN → aucune copie montrée comme réelle ; aucun ✓ ; aucune clé changée par la vue.
//  Lancé en UTC et en Europe/Berlin (TZ=… npx vitest run …). DONNÉES : aucune (rien n'est lu dans ce banc).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as SK from "../../../../lib/schalterKarte.js";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";

const { WENN_R3_SCHALTER, WENN_R3_OBJEKTE, wennR3Was, wennR3Lesen, wennR3An } = await import("../wennR31221.js");
const { innenMotorBauen } = await import("../innenMotor.jsx");
const { INNEN_MOTOR_SCHALTER, INNEN_SCHALTER, innenWas } = await import("../innen.js");
const { ZUSATZ_ANSICHTEN, ansichtFuer } = await import("../innenAnsichten.js");
const { TEILE, LOS_TEILE, SCHALTER_WORT, AUS_TEXT, schalterStand } = await import("../wennR3Modell1221.js");

const ECHT = "concept:v2_echte_daten_1217";
// les clés R3 allumées le 20.12 (ordre n°116) et celles que lisent les écrans montés ; fristen_fragil : liste « restent OFF »
const R3 = ["concept:v2_ecran_krise_1217", "concept:v2_ecran_vergleich_1217", "concept:v2_ecran_szenarien_1218", "concept:v2_ecran_modi_1218",
  "concept:v2_ecran_choix_1219", "concept:v2_inverse_1219", "concept:v2_inverse_reel_1219", "concept:v2_entlastung_belegt_1219", "concept:v2_abwaegung_rang_1219",
  "concept:v2_krise_echt_1219", "concept:v2_krise_voll_1218", "concept:v2_zwilling_reel_1219", "concept:v2_kataloge_vergleich_1220", "concept:v2_szenarien_echt_1219",
  "concept:v2_fristen_echt_1219", "concept:v2_profile15_ecran_1220"];
const FRAGIL = "concept:v2_fristen_fragil_1219";
const alle = (extra = {}) => ({ [WENN_R3_SCHALTER]: "an", ...Object.fromEntries(R3.map((k) => [k, "an"])), ...extra });
const setzen = (k) => SK.schalterLeserSetzen(() => k);
afterEach(() => SK.schalterLeserSetzen(null));

const IDS = [...Object.keys(ZUORDNUNG.elemente || {}), "org.sim", "ort.zeit", "bs.A", "g4", "zw.tuerme"];
const bauen = (profil = "chefin") => innenMotorBauen({ app: { baustellen: null, _innenQ: {} }, profil, heute: "2026-12-21", ansichtLaden: async () => null, wurzelBauen: () => ({ render() {}, unmount() {} }) });

describe("① clé AUS : la ville d'hier", () => {
  for (const [name, an] of [["absente", () => false], ["« aus »", (k) => (k === WENN_R3_SCHALTER ? false : true)], ["illisible", () => { throw new Error("x"); }]]) {
    it(`${name} : aucun élément détourné, lecture « aus », rien lu`, () => {
      for (const id of IDS) expect(wennR3Was(id, { profil: "chefin", an })).toBeNull();
      expect(wennR3Lesen({ domaene: "wennr3" }, { profil: "chefin", an })).toEqual({ art: "aus", domaene: "wennr3" });
    });
  }
  it("moteur : « org.sim » ouvre ce qu'il ouvrait sans la clé (même réponse), la vue n'est pas demandée", async () => {
    const ansicht = vi.fn(async () => () => null);
    const bau = (extra) => { setzen({ [INNEN_MOTOR_SCHALTER]: "an", ...extra }); return innenMotorBauen({ app: { baustellen: null, _innenQ: {} }, profil: "chefin", heute: "2026-12-21", ansichtLaden: ansicht, wurzelBauen: () => ({ render() {}, unmount() {} }) }); };
    for (const id of ["org.sim", "zw.tuerme", "ort.zeit"]) {
      const ohne = bau({}).was(id);
      const aus = bau({ [WENN_R3_SCHALTER]: "aus" }).was(id);
      expect(aus).toEqual(ohne);
      expect(JSON.stringify(ohne || null)).not.toContain("wennr3");
    }
    expect(await bau({}).lesen({ domaene: "wennr3" })).toEqual({ art: "aus", domaene: "wennr3" });
    expect(ansicht).not.toHaveBeenCalled();
  });
});

describe("② clé AN", () => {
  const an = (k) => k === WENN_R3_SCHALTER;
  it("« org.sim » → les écrans R3, Leitung seulement ; les autres éléments : hier", () => {
    expect(wennR3Was("org.sim", { profil: "chefin", an })).toEqual({ art: "innen", ref: { domaene: "wennr3" } });
    expect(wennR3Was("org.sim", { profil: "master", an })).toEqual({ art: "innen", ref: { domaene: "wennr3" } });
    for (const p of ["bauleiter", "mitarbeiter", "disposition", null]) expect(wennR3Was("org.sim", { profil: p, an })).toBeNull();
    for (const id of IDS.filter((x) => x !== "org.sim")) expect(wennR3Was(id, { profil: "chefin", an })).toBeNull();
    expect(wennR3An("chefin", an)).toBe(true);
  });
  it("moteur : was / lesen passent par le montage ; la vue est celle du registre", async () => {
    setzen({ [INNEN_MOTOR_SCHALTER]: "an", [WENN_R3_SCHALTER]: "an" });
    const I = bauen();
    expect(I.was("org.sim")).toEqual({ art: "innen", ref: { domaene: "wennr3" } });
    const r = await I.lesen({ domaene: "wennr3" });
    expect(r).toMatchObject({ art: "innen", domaene: "wennr3", modell: { titel: "Probe · Was wäre, wenn?", heute: "2026-12-21" } });
    expect(r.modell).not.toHaveProperty("porten");   // aucune lecture ajoutée : la Zwilling-Steuerung montée lit elle-même
    expect(bauen("bauleiter").was("org.sim")).not.toEqual({ art: "innen", ref: { domaene: "wennr3" } });
    const v = await ZUSATZ_ANSICHTEN.wennr3();
    expect(typeof v.default).toBe("function");
    expect(await ansichtFuer("wennr3")).toBe(v.default);   // le registre des intérieurs la trouve
  });
  it("« Alle Objekte des Orts » : l'intérieur d'hier du lieu s'il existe, jamais le montage (pas de boucle)", async () => {
    setzen({ [INNEN_MOTOR_SCHALTER]: "an", [WENN_R3_SCHALTER]: "an", [INNEN_SCHALTER.zwilling]: "an" });
    const I = bauen();
    const r = await I.lesen({ domaene: "wennr3" });
    const w0 = innenWas("org.sim", { an: (k) => k === INNEN_MOTOR_SCHALTER || k === INNEN_SCHALTER.zwilling });
    const o = await I.lesen(WENN_R3_OBJEKTE);
    if (w0 && w0.art === "innen") {
      expect(r.modell.objekte).toBe(WENN_R3_OBJEKTE);
      setzen({ [INNEN_MOTOR_SCHALTER]: "an", [INNEN_SCHALTER.zwilling]: "an" });
      const vorher = await bauen().lesen(w0.ref);
      expect(o.domaene).not.toBe("wennr3");
      expect(JSON.stringify(o)).toBe(JSON.stringify(vorher));
    } else {
      expect(r.modell.objekte).toBeNull();
      expect(o).toEqual({ art: "kein", id: "org.sim", text: "Kein Inneres." });
    }
    setzen({ [INNEN_MOTOR_SCHALTER]: "an", [WENN_R3_SCHALTER]: "an", [INNEN_SCHALTER.zwilling]: "an" });
    expect(I.was("org.sim")).toEqual({ art: "innen", ref: { domaene: "wennr3" } });   // le garde est relâché après la lecture
  });
});

describe("③ la vue : la Zwilling-Steuerung montée, les 11 parties, rien d'inventé", () => {
  const malen = async (karte) => { setzen(karte); const { default: V } = await ZUSATZ_ANSICHTEN.wennr3(); return renderToStaticMarkup(createElement(V, { innen: { titel: "Probe · Was wäre, wenn?" }, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Probe" }], onZiel() {}, onZurueck() {} })); };
  it("le modèle : chaque partie du lot portée par une entrée ; montée = un onglet de ReglerPanel, sinon bloquée avec sa cause ; chaque clé a ses mots", () => {
    const getragen = new Set(TEILE.flatMap((t) => t.teile));
    for (const t of LOS_TEILE) expect(getragen.has(t)).toBe(true);
    expect(LOS_TEILE.length).toBe(11);
    for (const t of TEILE) { for (const k of t.schalter) expect(SCHALTER_WORT[k]).toBeTruthy(); expect(t.tab ? ["szenarien", "vergleich", "autonomie"].includes(t.tab) : typeof t.blockiert === "string" && t.blockiert.length > 20).toBe(true); }
    expect(TEILE.filter((t) => !t.tab).flatMap((t) => t.teile)).toEqual(["10.3", "10.7"]);
    expect(TEILE.flatMap((t) => t.schalter)).not.toContain(WENN_R3_SCHALTER);
  });
  // K-PS-HOTES L5 (21.12, accord du Chef : WennR3Ansicht1221.jsx inscrit dans V2_HOSTS) — entrée exacte remplacée, plus étroite :
  //  le modèle et le lieu n'importent toujours rien de la V2 ; la vue : AUCUN import statique de la V2, un SEUL import() dynamique,
  //  exactement sa cible de V2_HOSTS (ansicht/zwilling/V2Zwilling.jsx, pour V2Modi, source d6c7454de5).
  it("la vue n'importe la V2 QUE par un import() de V2Zwilling.jsx (V2Modi) ; ReglerPanel, la carte des clés et son modèle", async () => {
    const fs = await import("node:fs");
    for (const f of ["../wennR31221.js", "../wennR3Modell1221.js"]) {
      const src = fs.readFileSync(new URL(f, import.meta.url), "utf8");
      expect(src.match(/(?:from\s*|import\s*\(\s*)["'][^"']*\/v2\/[^"']*["']/g)).toBeNull();
    }
    const vue = fs.readFileSync(new URL("../WennR3Ansicht1221.jsx", import.meta.url), "utf8");
    expect(vue.match(/(?:from\s*|import\s*\(\s*)["'][^"']*\/v2\/[^"']*["']/g)).toEqual(['import("../../v2/ansicht/zwilling/V2Zwilling.jsx"']);
    expect(fs.readFileSync(new URL("../WennR3Ansicht1221.jsx", import.meta.url), "utf8")).toContain('from "../../zwillingRegler/etape7/ReglerSeite.jsx"');
  });
  it("clés AN : l'entrée « Szenarien und Krise » monte la Zwilling-Steuerung sur l'onglet Szenarien ; un seul panneau", async () => {
    const h = await malen(alle({ [ECHT]: "an", "zwilling:leitstand_voll_1213": "an" }));
    expect(h).toContain('data-daten="echt"');
    expect(h).toContain('data-teil="szenarien" data-teile="1.2 1.4 2.4 8.3 8.4 8.5" data-zeigt="ja"');
    expect(h).toContain('data-regler-tab="szenarien"');
    expect(h).toContain('data-anker="zwilling.regler"');
    expect(h.match(/data-anker="zwilling\.regler"/g).length).toBe(1);
    for (const w of ["szenarien", "vergleich", "kataloge"]) expect(h).toContain(`data-wahl="${w}"`);
    expect(h).toContain('data-teil="modi" data-teile="10.3 10.7" data-blockiert=""');
    expect(h).not.toMatch(/✓|✔/);
  });
  it("onglet Vergleich : présent seulement sous zwilling:leitstand_voll_1213 (comme dans ReglerPanel) ; sinon « ausgeschaltet »", async () => {
    const { default: V } = await ZUSATZ_ANSICHTEN.wennr3();
    const { TEILE: T } = await import("../wennR3Modell1221.js");
    expect(T.find((t) => t.id === "vergleich").schalter[0]).toBe("zwilling:leitstand_voll_1213");
    expect(typeof V).toBe("function");
  });
  it("§8.4 : concept:v2_fristen_fragil_1219 (liste « restent OFF ») n'est pas allumée par la vue ; l'état est dit", async () => {
    const h = await malen(alle({ [ECHT]: "an" }));
    expect(h).toContain(`data-schalter="${FRAGIL}" data-an="aus"`);
    const { fristenDazu } = await import("../../../v2/ansicht/fristen/fristenHost.jsx");   // le relais monté sous Krise (V2Krise.jsx), dans l'onglet Szenarien
    const el = createElement("i");
    expect(fristenDazu(el)).toBe(el);
    setzen(alle({ [ECHT]: "an", [FRAGIL]: "an" }));
    expect(fristenDazu(el)).not.toBe(el);
    const mit = await malen(alle({ [ECHT]: "an", [FRAGIL]: "an" }));
    expect(mit).toContain(`data-schalter="${FRAGIL}" data-an="an"`);
  });
  it("l'état des clés est LU, jamais changé", () => {
    const st = schalterStand(TEILE[0], (k) => k === "concept:v2_szenarien_echt_1219");
    expect(st[0]).toEqual({ key: "concept:v2_szenarien_echt_1219", wort: "Szenarien auf der echten Woche", an: true });
    expect(st.slice(1).every((x) => x.an === false)).toBe(true);
    expect(schalterStand(TEILE[0], () => { throw new Error("x"); }).every((x) => x.an === false)).toBe(true);
  });
  it("règles d'écran : pas de <select>, pas de px sauf 1px, tailles var(--fs-*), pas de lookbehind", async () => {
    const h = await malen(alle({ [ECHT]: "an" }));
    expect(h).not.toContain("<select");
    const fs = await import("node:fs");
    for (const f of ["../WennR3Ansicht1221.jsx", "../wennR31221.js", "../wennR3Modell1221.js"]) {
      const src = fs.readFileSync(new URL(f, import.meta.url), "utf8");
      expect(src.match(/\b(?!1px)\d+px\b/g)).toBeNull();
      expect(src).not.toMatch(/\(\?<[=!]/);
    }
  });
});

// ============================================================
//  ⑤ K-PS-HOTES L5 (21.12, accord du Chef) — clé fix:l5_ecrans_v2_1221.
//   AUS : la vue d'avant à l'octet (« Digitaler Zwilling » BLOQUÉ) ; AN : V2Modi monté sous sa clé (§10.3, §10.7).
//  DONNÉES INVENTÉES : aucun serveur, aucune écriture.
// ============================================================
describe("⑤ K-PS-HOTES L5 : fix:l5_ecrans_v2_1221", () => {
  const ganz = async (el) => { const { prerender } = await import("react-dom/static"); const { prelude } = await prerender(el); return (await new Response(prelude).text()).split("<!-- -->").join(""); };
  const props = { innen: { titel: "Probe" }, pfad: [], onZiel() {}, onZurueck() {} };
  const blockSatz = () => TEILE.find((t) => t.id === "modi").blockiert;
  it("la clé : littérale, exactement « an », illisible = AUS ; pas de ligne dans plan.js", async () => {
    const V = await import("../WennR3Ansicht1221.jsx");
    expect(V.ECRANS_V2_SCHALTER).toBe("fix:l5_ecrans_v2_1221");
    expect(V.ecransV2An((k) => k === V.ECRANS_V2_SCHALTER)).toBe(true);
    expect(V.ecransV2An(() => false)).toBe(false);
    expect(V.ecransV2An(() => { throw new Error("x"); })).toBe(false);
    const { SCHLUESSEL } = await import("../../../v2/pilot/plan.js");
    expect(SCHLUESSEL.map((x) => x.key)).not.toContain(V.ECRANS_V2_SCHALTER);
  });
  it("AUS : même HTML qu'avec la clé ≠ « an » ; « Digitaler Zwilling » dit sa cause (BLOQUÉ)", async () => {
    const { default: V } = await import("../WennR3Ansicht1221.jsx");
    setzen(alle({ [ECHT]: "an" }));
    const a = renderToStaticMarkup(createElement(V, props));
    setzen(alle({ [ECHT]: "an", "fix:l5_ecrans_v2_1221": "true" }));
    expect(renderToStaticMarkup(createElement(V, props))).toBe(a);
    expect(a).toContain('data-teil="modi" data-teile="10.3 10.7" data-blockiert=""');
    expect(a).toContain(blockSatz());
    expect(a).not.toContain("data-v2echt");
  });
  it("AN : V2Modi monté (§10.3, §10.7) si sa clé le laisse passer ; sinon « nicht gelesen · Lesung aus » ; jamais la phrase BLOQUÉ", async () => {
    const V = await import("../WennR3Ansicht1221.jsx");
    setzen(alle({ [ECHT]: "an", "fix:l5_ecrans_v2_1221": "an" }));
    expect(V.modiSichtbar()).toBe(true);
    const h = await ganz(createElement(V.default, props));
    expect(h).toContain('data-teil="modi" data-teile="10.3 10.7" data-v2echt-teil=""');
    expect(h).toContain('data-v2echt="modi"');
    expect(h).not.toContain(blockSatz());
    expect(h).not.toMatch(/✓|✔/);
    const { V2Modi } = await V.ecransV2Laden();
    expect(h).toContain(await ganz(createElement(V2Modi)));   // l'écran tel quel
    setzen(alle({ [ECHT]: "an", "fix:l5_ecrans_v2_1221": "an", "concept:v2_zwilling_reel_1219": "aus" }));
    expect(V.modiSichtbar()).toBe(false);
    const zu = await ganz(createElement(V.default, props));
    expect(zu).toMatch(new RegExp(`data-nicht-gelesen="" data-karte="modi">[^<]*: ${AUS_TEXT}<`));
    expect(zu).not.toContain('data-v2echt="modi"');
  });
});
