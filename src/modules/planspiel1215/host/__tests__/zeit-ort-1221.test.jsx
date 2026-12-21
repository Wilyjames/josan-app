// ============================================================
//  L3 P-V2-ZEIT-ORT 1221 — le lieu « Zeit » du Planspiel ouvre l'écran Zeit V2 (clé planspiel:v2_zeit_ort_1221, AUS).
//   ① AUS (absente, « aus », illisible) : aucun élément n'est détourné (zeitOrtWas null pour TOUS les éléments de la table),
//      la lecture rend « aus » sans rien lire, la vue n'est jamais chargée par le moteur → le clic d'hier, à l'octet ;
//   ② AN : « ort.zeit » → l'intérieur « zeitort » pour la Leitung seulement ; les autres éléments et profils : hier ;
//   ③ la vue : les parties (§2.3, §13.2, §13.4, §13.5, §13.6, §16.8) présentes, en mots du Chef ; §13.x BLOQUÉ (V2_HOSTS gelé,
//      n°146) → « nicht verfügbar », aucun chiffre inventé ; §2.3 et §16.8 = la V2 vivante (zeitOrt1221.gen.json, --pruefen 0) ;
//      aucun fichier du lot hors v2 n'importe la V2 ; aucun ✓.
//   ④ HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : clé fix:planspiel_l3_ecrans_v2_1221 AUS = ③ à l'octet, aucun
//      module V2 chargé ; AN = §13.2/§13.4/§13.5 l'écran Zeit V2 (ZeitAnsicht) et ses cartes, §13.6 Folgewoche / Variante.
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
    for (const f of ["zeitOrt1221.js", "zeitOrtModell1221.js"]) expect(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), f).not.toMatch(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["'][^"']*\/v2\//m);
    // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221) : la vue est un hôte inscrit — AUCUN import statique de la V2, des import() seulement (④)
    expect(fs.readFileSync(new URL("../ZeitOrtAnsicht1221.jsx", import.meta.url), "utf8")).not.toMatch(/(?:\bfrom\s*|^\s*import\s+)["'][^"']*\/v2\//m);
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

describe("④ écrans V2 (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221)", () => {
  const FIX = "fix:planspiel_l3_ecrans_v2_1221";
  const malen = async (karte) => { setzen(karte); const { default: V } = await Z.zeitort(); return renderToStaticMarkup(createElement(V, { innen: { titel: "Zeit" }, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Zeit" }], onZiel() {}, onZurueck() {} })); };
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js", async () => {
    const V = await import("../ZeitOrtAnsicht1221.jsx");
    const { SCHLUESSEL } = await import("../../../v2/pilot/plan.js");
    expect(V.ECRANS_V2_SCHALTER).toBe(FIX);
    expect(V.ecransV2An((k) => k === FIX)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(V.ecransV2An(an)).toBe(false);
    expect(SCHLUESSEL.filter((x) => x.key === FIX)).toHaveLength(0);
  });
  it("AUS : aucun module V2 chargé ; même HTML avant et après un chargement (« nicht verfügbar »)", async () => {
    const V = await import("../ZeitOrtAnsicht1221.jsx");
    const karten = [{ [ZEIT_ORT_SCHALTER]: "an" }, { [ZEIT_ORT_SCHALTER]: "an", [ECHT]: "an" }, { [ZEIT_ORT_SCHALTER]: "an", [EINHEIT]: "an" }];
    const vor = []; for (const k of karten) vor.push(await malen(k));
    expect(V.ecransV2Stand()).toBeNull();
    for (const h of vor) { expect(h).toContain(": nicht verfügbar"); expect(h).not.toContain("data-v2-laedt"); }
    await V.ecransV2Laden();
    const nach = []; for (const k of karten) nach.push(await malen(k));
    expect(nach).toEqual(vor);
  });
  it("AN : §13.2/§13.4/§13.5 → l'écran Zeit V2 monté ; §13.6 → ses cartes ; plus de « nicht verfügbar », aucun ✓", async () => {
    const V = await import("../ZeitOrtAnsicht1221.jsx");
    await V.ecransV2Laden();
    for (const karte of [{ [ZEIT_ORT_SCHALTER]: "an", [FIX]: "an" }, { [ZEIT_ORT_SCHALTER]: "an", [FIX]: "an", [ECHT]: "an" }]) {
      const h = await malen(karte);
      expect(h).not.toContain("nicht verfügbar");
      expect(h).not.toContain("data-v2-laedt");
      const t13 = h.slice(h.indexOf('data-teil="13.2-13.4-13.5"'), h.indexOf('data-teil="13.6"'));
      expect(t13.length).toBeGreaterThan(1500);   // l'écran ZeitAnsicht rendu dans la partie
      for (const k of ["13.6-folgewoche", "13.6-variante"]) expect(h).toMatch(new RegExp(`data-karte="${k}">[^<]*: nicht gelesen · Lesung aus<|data-v2`));
      expect(h).not.toMatch(/✓|✔/);
      expect(h).toContain("Deckung nicht gemessen");
    }
  });
});
