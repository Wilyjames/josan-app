// ============================================================
//  L3 P-V2-ZEIT-ORT 1221 — le lieu « Zeit » du Planspiel ouvre l'écran Zeit V2 (clé planspiel:v2_zeit_ort_1221, AUS).
//   ① AUS (absente, « aus », illisible) : aucun élément n'est détourné (zeitOrtWas null pour TOUS les éléments de la table),
//      la lecture rend « aus » sans rien lire, la vue n'est jamais chargée par le moteur → le clic d'hier, à l'octet ;
//   ② AN : « ort.zeit » → l'intérieur « zeitort » pour la Leitung seulement ; les autres éléments et profils : hier ;
//   ③ la vue : les six parties (§2.3, §13.2, §13.4, §13.5, §13.6, §16.8) présentes, en mots du Chef ; données réelles
//      AN et cartes AUS → « nicht gelesen · Lesung aus », aucun chiffre inventé ; copie → marquée ; aucun ✓.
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
  it("copie (données réelles AUS) : les six parties, copie marquée", async () => {
    const h = await malen({ [ZEIT_ORT_SCHALTER]: "an" });
    for (const t of ["2.3", "13.2-13.4-13.5", "13.6", "16.8"]) expect(h).toContain(`data-teil="${t}"`);
    expect(h).toContain('data-daten="kopie"');
    expect(h).toContain("data-v2-kopie");
    expect(h).toContain("Vier Daten je Fakt");                       // 13.2
    expect(h).toContain("Prognosefehler je Horizont");               // 13.4
    expect(h).toContain("Prognose gegen Ist");                       // 13.5
    expect(h).toContain('data-karte="13.6-variante"');                // 13.6 : la carte réelle n'existe qu'avec les données réelles : dite
    expect(h).toContain('data-karte="13.6-folgewoche"');
    expect(h).toContain(AUS_TEXT);
    expect(h).toContain("Fehlende Personentage und offene Stellen"); // 2.3
    expect(h).toContain("Deckung nicht gemessen");
    expect(h).toContain("Machbarkeit nicht gemessen");
    expect(h).toContain("Neu rechnen oder neue Zustimmung");         // 16.8
    expect(h).not.toMatch(/✓|✔/);
  });
  it("données réelles AN, cartes AUS : « nicht gelesen · Lesung aus », aucun fait ni prévision inventés", async () => {
    const h = await malen({ [ZEIT_ORT_SCHALTER]: "an", [ECHT]: "an" });
    expect(h).toContain('data-daten="echt"');
    for (const k of ["13.4", "13.2", "13.2-wissen", "13.6-folgewoche", "13.6-variante"]) expect(h).toContain(`data-karte="${k}"`);
    expect(h).toContain('data-v2z-leer="fakten"');
    expect(h).toContain('data-v2z-leer="prognose"');
    expect(h).not.toContain("data-v2-kopie");
    expect(h).not.toMatch(/\d+ Personentage fehlen/);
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
    const h = await malen({ [ZEIT_ORT_SCHALTER]: "an", [ECHT]: "an" });
    expect(h).not.toContain("<select");
    const fs = await import("node:fs");
    for (const f of ["ZeitOrtAnsicht1221.jsx", "zeitOrt1221.js", "zeitOrtModell1221.js"]) {
      const src = fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
      expect(src.match(/\b(?!1px)\d+px\b/g)).toBeNull();
      expect(src).not.toMatch(/\(\?<[=!]/);
    }
  });
});
