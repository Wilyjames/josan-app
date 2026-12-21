// ============================================================
//  L3 P-V2-ZEIT-ORT 1221 — le lieu « Zeit » du Planspiel ouvre l'écran Zeit V2 (clé planspiel:v2_zeit_ort_1221, AUS).
//   ① AUS (absente, « aus », illisible) : aucun élément n'est détourné (zeitOrtWas null pour TOUS les éléments de la table),
//      la lecture rend « aus » sans rien lire, la vue n'est jamais chargée par le moteur → le clic d'hier, à l'octet ;
//   ② AN : « ort.zeit » → l'intérieur « zeitort » pour la Leitung seulement ; les autres éléments et profils : hier ;
//   ③ la vue : les parties (§2.3, §13.2, §13.4, §13.5, §13.6, §16.8) présentes, en mots du Chef ; §13.x BLOQUÉ (V2_HOSTS gelé,
//      n°146) → « nicht verfügbar », aucun chiffre inventé ; §2.3 et §16.8 = la V2 vivante (zeitOrt1221.gen.json, --pruefen 0) ;
//      aucun fichier du lot hors v2 n'importe la V2 ; aucun ✓.
//  Lancé en UTC et en Europe/Berlin (TZ=… npx vitest run …). DONNÉES : aucune (rien n'est lu dans ce banc).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as SK from "../../../../lib/schalterKarte.js";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";

const { ZEIT_ORT_SCHALTER, ZEIT_ORT_OBJEKTE, ZEIT_ORT_ANSICHT, zeitOrtWas, zeitOrtLesen, zeitOrtAn } = await import("../zeitOrt1221.js");
const { innenMotorBauen } = await import("../innenMotor.jsx");
const { INNEN_MOTOR_SCHALTER, INNEN_SCHALTER, innenWas } = await import("../innen.js");
const { ANSICHTEN } = await import("../innenAnsichten.js");
const Z = { zeitort: ZEIT_ORT_ANSICHT };
const { teil168Modell, teil23Modell, AUS_TEXT } = await import("../zeitOrtModell1221.js");

const ECHT = "concept:v2_echte_daten_1217", EINHEIT = "fix:v2_neubewerten_einheit_1220";
const setzen = (k) => SK.schalterLeserSetzen(() => k);
afterEach(() => SK.schalterLeserSetzen(null));

const IDS = [...Object.keys(ZUORDNUNG.elemente || {}), "ort.zeit", "bs.A", "g4", "zw.tuerme"];

describe("① clé AUS : la ville d'hier", () => {
  for (const [name, an] of [["absente", () => false], ["« aus »", (k) => (k === ZEIT_ORT_SCHALTER ? false : true)], ["illisible", () => { throw new Error("x"); }]]) {
    it(`${name} : aucun élément détourné, lecture « aus », rien lu`, () => {
      for (const id of IDS) expect(zeitOrtWas(id, { profil: "chefin", an })).toBeNull();
      expect(zeitOrtLesen({ domaene: "zeitort" }, { profil: "chefin", an })).toEqual({ art: "aus", domaene: "zeitort" });
    });
  }
  it("moteur : « ort.zeit » ouvre ce qu'il ouvrait sans la clé (même réponse), la vue n'est pas demandée", async () => {
    const ansicht = vi.fn(async () => () => null);
    const bau = (extra) => { setzen({ [INNEN_MOTOR_SCHALTER]: "an", ...extra }); return innenMotorBauen({ app: { baustellen: null, _innenQ: {} }, profil: "chefin", heute: "2026-12-21", ansichtLaden: ansicht, wurzelBauen: () => ({ render() {}, unmount() {} }) }); };
    const ohne = bau({}).was("ort.zeit");
    const aus = bau({ [ZEIT_ORT_SCHALTER]: "aus" }).was("ort.zeit");
    expect(aus).toEqual(ohne);
    expect(JSON.stringify(ohne || null)).not.toContain("zeitort");
    expect(ansicht).not.toHaveBeenCalled();
  });
});

describe("② clé AN", () => {
  const an = (k) => k === ZEIT_ORT_SCHALTER;
  it("« ort.zeit » → l'écran Zeit V2, Leitung seulement ; les autres éléments : hier", () => {
    expect(zeitOrtWas("ort.zeit", { profil: "chefin", an })).toEqual({ art: "innen", ref: { domaene: "zeitort" } });
    expect(zeitOrtWas("ort.zeit", { profil: "master", an })).toEqual({ art: "innen", ref: { domaene: "zeitort" } });
    for (const p of ["bauleiter", "mitarbeiter", "disposition", null]) expect(zeitOrtWas("ort.zeit", { profil: p, an })).toBeNull();
    for (const id of IDS.filter((x) => x !== "ort.zeit")) expect(zeitOrtWas(id, { profil: "chefin", an })).toBeNull();
    expect(zeitOrtAn("chefin", an)).toBe(true);
  });
  it("moteur : was / lesen passent par le montage ; la vue est celle du registre", async () => {
    setzen({ [INNEN_MOTOR_SCHALTER]: "an", [ZEIT_ORT_SCHALTER]: "an" });
    const I = innenMotorBauen({ app: { baustellen: null, _innenQ: {} }, profil: "chefin", heute: "2026-12-21", ansichtLaden: async () => null, wurzelBauen: () => ({ render() {}, unmount() {} }) });
    expect(I.was("ort.zeit")).toEqual({ art: "innen", ref: { domaene: "zeitort" } });
    const r = await I.lesen({ domaene: "zeitort" });
    expect(r).toMatchObject({ art: "innen", domaene: "zeitort", modell: { titel: "Zeit", heute: "2026-12-21" } });
    const v = await Z.zeitort();
    expect(typeof v.default).toBe("function");
    expect(Object.keys(ANSICHTEN)).not.toContain("zeitort");   // hors du registre (liste figée par gedaechtnis-ort-1221)
    let geladen = null;
    setzen({ [INNEN_MOTOR_SCHALTER]: "an", [ZEIT_ORT_SCHALTER]: "an" });
    const wurzel = { render: (el) => { geladen = el; }, unmount() {} };
    const J = innenMotorBauen({ app: { baustellen: null, _innenQ: {} }, profil: "chefin", heute: "2026-12-21", ansichtLaden: async () => null, wurzelBauen: () => wurzel });
    expect(J.oeffnen({}, "ort.zeit", {})).toBe(true);
    expect(await geladen.props.ansichtLaden("zeitort")).toBe(v.default);   // le moteur charge la vue du lieu lui-même
  });
  it("« Alle Objekte des Orts » : l'intérieur d'hier du lieu, jamais le montage (pas de boucle)", async () => {
    setzen({ [INNEN_MOTOR_SCHALTER]: "an", [ZEIT_ORT_SCHALTER]: "an", [INNEN_SCHALTER.zwilling]: "an" });
    const I = innenMotorBauen({ app: { baustellen: null, _innenQ: {} }, profil: "chefin", heute: "2026-12-21", ansichtLaden: async () => null, wurzelBauen: () => ({ render() {}, unmount() {} }) });
    const r = await I.lesen({ domaene: "zeitort" });
    expect(r.modell.objekte).toBe(ZEIT_ORT_OBJEKTE);
    const o = await I.lesen(ZEIT_ORT_OBJEKTE);
    setzen({ [INNEN_MOTOR_SCHALTER]: "an", [INNEN_SCHALTER.zwilling]: "an" });   // la ville d'hier (clé AUS) : ce que « Zeit » ouvrait
    const H = innenMotorBauen({ app: { baustellen: null, _innenQ: {} }, profil: "chefin", heute: "2026-12-21", ansichtLaden: async () => null, wurzelBauen: () => ({ render() {}, unmount() {} }) });
    const vorher = await H.lesen(innenWas("ort.zeit", { an: (k) => k === INNEN_MOTOR_SCHALTER || k === INNEN_SCHALTER.zwilling }).ref);
    expect(vorher).not.toBeNull();
    expect(o).not.toBeNull();
    expect(o.domaene).not.toBe("zeitort");
    expect(JSON.stringify(o)).toBe(JSON.stringify(vorher));
    setzen({ [INNEN_MOTOR_SCHALTER]: "an", [ZEIT_ORT_SCHALTER]: "an", [INNEN_SCHALTER.zwilling]: "an" });
    expect(I.was("ort.zeit")).toEqual({ art: "innen", ref: { domaene: "zeitort" } });   // le garde est relâché après la lecture
  });
});

describe("③ la vue : six parties, rien d'inventé", () => {
  const malen = async (karte) => { setzen(karte); const { default: V } = await Z.zeitort(); return renderToStaticMarkup(createElement(V, { innen: { titel: "Zeit" }, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Zeit" }], onZiel() {}, onZurueck() {} })); };
  it("les parties présentes ; §13.2–13.6 « nicht verfügbar » (BLOQUÉ, V2_HOSTS gelé), avec ou sans données réelles", async () => {
    for (const karte of [{ [ZEIT_ORT_SCHALTER]: "an" }, { [ZEIT_ORT_SCHALTER]: "an", [ECHT]: "an" }]) {
      const h = await malen(karte);
      for (const t of ["2.3", "13.2-13.4-13.5", "13.6", "16.8"]) expect(h).toContain(`data-teil="${t}"`);
      for (const k of ["13.4", "13.2", "13.2-wissen", "13.6-folgewoche", "13.6-variante"]) expect(h).toMatch(new RegExp(`data-nicht-verfuegbar="" data-karte="${k}">[^<]*: nicht verfügbar<`));
      expect(h).toContain("Fehlende Personentage und offene Stellen"); // 2.3
      expect(h).toContain("Deckung nicht gemessen");
      expect(h).toContain("Machbarkeit nicht gemessen");
      expect(h).toContain("Neu rechnen oder neue Zustimmung");         // 16.8
      expect(h).not.toMatch(/✓|✔/);
      expect(h).not.toMatch(/\d+ Personentage fehlen/);
    }
  });
  it("zeitOrt1221.gen.json = la V2 vivante (--pruefen 0, UTC et Berlin) ; aucun fichier du lot hors v2 n'importe la V2", async () => {
    const { execFileSync } = await import("node:child_process");
    const fs = await import("node:fs");
    const p = await import("node:path");
    const wurzel = p.resolve(p.dirname(new URL(import.meta.url).pathname), "../../../../..");
    for (const TZ of ["UTC", "Europe/Berlin"]) execFileSync(process.execPath, [p.join(wurzel, "scripts/planspiel-zeit-ort-1221/zeit-ort-gen.mjs"), "--pruefen"], { cwd: wurzel, stdio: "pipe", env: { ...process.env, TZ } });
    const { zeitOrtDaten } = await import("../../../../../scripts/planspiel-zeit-ort-1221/zeit-ort-gen.mjs");
    const GEN = JSON.parse(fs.readFileSync(new URL("../zeitOrt1221.gen.json", import.meta.url), "utf8"));
    expect(GEN).toEqual(zeitOrtDaten());
    // K-PS-HOTES L3 (21.12, accord du Chef : ZeitOrtAnsicht1221.jsx inscrit dans V2_HOSTS) — entrée exacte remplacée, plus étroite :
    //  zeitOrt1221.js et zeitOrtModell1221.js n'importent toujours pas la V2 ; la vue n'importe la V2 QUE par import() dynamique,
    //  exactement ses cinq cibles de V2_HOSTS (source 5dd5db6e70), aucun import statique.
    const V2 = /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["'][^"']*\/v2\//m;
    for (const f of ["zeitOrt1221.js", "zeitOrtModell1221.js"]) expect(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), f).not.toMatch(V2);
    const ansicht = fs.readFileSync(new URL("../ZeitOrtAnsicht1221.jsx", import.meta.url), "utf8");
    expect(ansicht).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    expect([...ansicht.matchAll(/\bimport\s*\(\s*["']\.\.\/\.\.\/v2\/([^"']+)["']/g)].map((m) => m[1]).sort()).toEqual(["ansicht/prognose134/dazu.js", "ansicht/zeit/V2ZeitBand.jsx", "ansicht/zeit/kopie.js", "ansicht/zeitluecken1220/dazu.js", "anschluss/schalter.js"].sort());
  });
  it("§16.8 : la décision du moteur seulement avec fix:v2_neubewerten_einheit_1220 AN", async () => {
    const aus = await malen({ [ZEIT_ORT_SCHALTER]: "an" });
    expect(aus).toContain('data-einheit="aus"');
    expect(aus).not.toContain("data-regel168");
    const an = await malen({ [ZEIT_ORT_SCHALTER]: "an", [EINHEIT]: "an" });
    expect(an).toContain('data-einheit="an"');
    expect(an).toContain("Entscheidung des Motors: neu rechnen");
    expect(an).toContain("neue Zustimmung einholen, wenn sich die Folgen ändern");
    const m = teil168Modell({ einheit: true });
    expect(m.map((z) => z.key)).toEqual(["zeit_quali", "bestand", "befund", "recht", "bezeichnung"]);
    expect(m.find((z) => z.key === "bezeichnung").regel).toBe("bleibt, wie es ist");
    expect(teil168Modell({ einheit: false }).every((z) => z.regel === null)).toBe(true);
  });
  it("§2.3 : les deux chiffres dits « nicht gemessen » avec ce qu'ils mesurent ; jamais 0", () => {
    const m = teil23Modell();
    expect(m.zeilen.map((z) => z.libell.satz)).toEqual(["Deckung nicht gemessen", "Machbarkeit nicht gemessen"]);
    expect(m.zeilen.every((z) => z.misst && z.fehlt)).toBe(true);
    expect(m.erklaerung).toMatch(/messen Verschiedenes/);
  });
  it("règles d'écran : pas de <select>, pas de px sauf 1px, tailles var(--fs-*)", async () => {
    const h = await malen({ [ZEIT_ORT_SCHALTER]: "an", [ECHT]: "an", [EINHEIT]: "an" });
    expect(h).not.toContain("<select");
    const fs = await import("node:fs");
    for (const f of ["ZeitOrtAnsicht1221.jsx", "zeitOrt1221.js", "zeitOrtModell1221.js"]) {
      const src = fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
      expect(src.match(/\b(?!1px)\d+px\b/g)).toBeNull();
      expect(src).not.toMatch(/\(\?<[=!]/);
    }
  });
});

// ============================================================
//  ⑤ K-PS-HOTES L3 (21.12, accord du Chef) — clé fix:l3_ecrans_v2_1221.
//   AUS : la vue d'avant à l'octet (③) et RIEN de la V2 n'est chargé ; AN : §13.2–13.6 montent les écrans V2 réels.
//  DONNÉES INVENTÉES : aucun serveur, aucune écriture.
// ============================================================
describe("⑤ K-PS-HOTES L3 : fix:l3_ecrans_v2_1221", () => {
  const ganz = async (el) => { const { prerender } = await import("react-dom/static"); const { prelude } = await prerender(el); return (await new Response(prelude).text()).split("<!-- -->").join(""); };
  const props = { innen: { titel: "Zeit" }, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Zeit" }], onZiel() {}, onZurueck() {} };
  it("la clé : littérale, exactement « an », illisible = AUS ; pas de ligne dans plan.js ; minute = MS_JE_MINUTE", async () => {
    const V = await import("../ZeitOrtAnsicht1221.jsx");
    expect(V.ECRANS_V2_SCHALTER).toBe("fix:l3_ecrans_v2_1221");
    expect(V.ecransV2An((k) => k === V.ECRANS_V2_SCHALTER)).toBe(true);
    expect(V.ecransV2An(() => false)).toBe(false);
    expect(V.ecransV2An(() => { throw new Error("x"); })).toBe(false);
    const { SCHLUESSEL } = await import("../../../v2/pilot/plan.js");
    expect(SCHLUESSEL.map((x) => x.key)).not.toContain(V.ECRANS_V2_SCHALTER);
    const { MS_JE_MINUTE } = await import("../../../v2/kern/zeit.js");
    expect(V.MS_MINUTE).toBe(MS_JE_MINUTE);
    expect(V.zeitJetzt(true, 7, 120000)).toBe(2); expect(V.zeitJetzt(false, 7, 120000)).toBe(7);
  });
  it("AUS : même HTML que la vue sans la clé, et aucun écran V2 chargé", async () => {
    setzen({ [ZEIT_ORT_SCHALTER]: "an", [ECHT]: "an" });
    const { default: V } = await import("../ZeitOrtAnsicht1221.jsx");
    const a = renderToStaticMarkup(createElement(V, props));
    expect(await ganz(createElement(V, props))).toBe(a.split("<!-- -->").join(""));
    expect(a).not.toContain("data-v2echt");
    for (const k of ["13.4", "13.2", "13.2-wissen", "13.6-folgewoche", "13.6-variante"]) expect(a).toContain(`data-karte="${k}">`);
  });
  it("AN : §13.2–13.6 montés (ZeitAnsicht, cartes réelles ou « nicht gelesen · Lesung aus »), « nicht verfügbar » absent ; §2.3 et §16.8 inchangés", async () => {
    const V = await import("../ZeitOrtAnsicht1221.jsx");
    for (const echt of [false, true]) {
      setzen({ [ZEIT_ORT_SCHALTER]: "an", [V.ECRANS_V2_SCHALTER]: "an", ...(echt ? { [ECHT]: "an" } : {}) });
      const h = await ganz(createElement(V.default, props));
      expect(h).not.toContain("nicht verfügbar");
      expect(h).toContain('data-v2echt="13.2-13.4-13.5"'); expect(h).toContain('data-v2echt="13.6"');
      expect(h).toContain(`data-daten="${echt ? "echt" : "kopie"}"`);
      expect(h).toContain("Deckung nicht gemessen"); expect(h).toContain("Neu rechnen oder neue Zustimmung");
      expect(h).not.toMatch(/✓|✔/);
      const m = await V.ecransV2Laden();
      if (!echt) expect(h).toContain(await ganz(createElement(m.ZeitAnsicht, { jetzt: m.ZEIT_KOPIE_JETZT, kopie: true, schnitt: true })));   // l'écran tel quel (copie : minute fixe)
      for (const [k, f] of [["13.4", m.prognoseEchtDazu], ["13.2", m.vierDatenDazu], ["13.2-wissen", m.wissenAmDazu], ["13.6-folgewoche", m.folgewocheDazu], ["13.6-variante", m.varianteDazu]]) {
        if (f() == null) expect(h).toMatch(new RegExp(`data-nicht-gelesen="" data-karte="${k}">[^<]*: ${AUS_TEXT}<`));   // clé de lecture AUS : dit, jamais un chiffre
        else expect(h).not.toContain(`data-karte="${k}"`);
      }
    }
  });
});
