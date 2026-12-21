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
    expect(Object.keys(r.modell.porten)).toEqual(["katalog", "autonomie"]);   // les lectures serveur viennent de l'hôte, jamais de la vue (garde keine-paie)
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

describe("③ la vue : les 11 parties, les écrans existants, rien d'inventé", () => {
  const malen = async (karte) => { setzen(karte); const { default: V } = await ZUSATZ_ANSICHTEN.wennr3(); return renderToStaticMarkup(createElement(V, { innen: { titel: "Probe · Was wäre, wenn?" }, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Probe" }], onZiel() {}, onZurueck() {} })); };
  it("le modèle : chaque partie du lot portée par au moins un écran ; chaque clé a ses mots", () => {
    const getragen = new Set(TEILE.flatMap((t) => t.teile));
    for (const t of LOS_TEILE) expect(getragen.has(t)).toBe(true);
    expect(LOS_TEILE.length).toBe(11);
    for (const t of TEILE) for (const k of t.schalter) expect(SCHALTER_WORT[k]).toBeTruthy();
    expect(TEILE.flatMap((t) => t.schalter)).not.toContain(WENN_R3_SCHALTER);   // la vue ne lit pas sa propre porte comme un écran
  });
  it("données réelles AN + clés R3 AN : les cinq écrans R3 existants montés", async () => {
    const h = await malen(alle({ [ECHT]: "an" }));
    expect(h).toContain('data-daten="echt"');
    for (const t of TEILE) { expect(h).toContain(`data-teil="${t.id}"`); expect(h).toContain(`data-teil="${t.id}" data-teile="${t.teile.join(" ")}" data-zeigt="ja"`); }
    expect(h).toContain("data-v2-szenarien-echt");     // §1.2 / §2.4 / §8.3 : SzenarienEcht (semaine réelle)
    expect(h).toContain('data-anker="v2.modi"');        // §10.3
    expect(h).toContain('data-modus-wahl="unternehmen"');
    expect(h).not.toContain("data-v2-kopie");           // aucune copie montrée comme réelle
    expect(h).not.toMatch(/✓|✔/);
  });
  it("§8.4 : concept:v2_fristen_fragil_1219 (liste « restent OFF ») n'est pas allumée par la vue ; l'état est dit", async () => {
    const h = await malen(alle({ [ECHT]: "an" }));
    expect(h).toContain(`data-schalter="${FRAGIL}" data-an="aus"`);
    expect(h).not.toContain('data-anker="v2.fristen"');
    const { fristenDazu } = await import("../../../v2/ansicht/fristen/fristenHost.jsx");   // le relais monté sous Krise (V2Krise.jsx)
    const el = createElement("i");
    expect(fristenDazu(el)).toBe(el);                     // clé AUS : rien ajouté
    setzen(alle({ [ECHT]: "an", [FRAGIL]: "an" }));
    expect(fristenDazu(el)).not.toBe(el);                 // le jour où la clé est allumée : Fristen sous Krise, sans changement de code
    const mit = await malen(alle({ [ECHT]: "an", [FRAGIL]: "an" }));
    expect(mit).toContain(`data-schalter="${FRAGIL}" data-an="an"`);
  });
  it("clés d'écran AUS : chaque écran dit « ausgeschaltet », aucun écran ni chiffre", async () => {
    const h = await malen({ [WENN_R3_SCHALTER]: "an", [ECHT]: "an" });
    for (const t of TEILE) expect(h).toContain(`data-karte="${t.id}"`);
    expect(h).toContain(AUS_TEXT);
    expect(h).not.toContain('data-anker="v2.vergleich"');
    expect(h).not.toContain('data-anker="v2.modi"');
    expect(h).not.toMatch(/✓|✔/);
  });
  it("l'état des clés est LU, jamais changé", () => {
    const st = schalterStand(TEILE[0], (k) => k === "concept:v2_szenarien_echt_1219");
    expect(st).toEqual([{ key: "concept:v2_szenarien_echt_1219", wort: "Szenarien auf der echten Woche", an: true }, { key: "concept:v2_ecran_szenarien_1218", wort: "Szenarien (Übung)", an: false }]);
    expect(schalterStand(TEILE[0], () => { throw new Error("x"); }).every((s) => s.an === false)).toBe(true);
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
