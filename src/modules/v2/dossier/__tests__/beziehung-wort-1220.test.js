// C3 · fix:v2_beziehung_wort_1220 (concept 5.3, l. 338) — UN SEUL vocabulaire de la relation.
// AN : le mot du concept (pflicht · alternativ · fakultativ · provisorisch) est lu des deux côtés ; AUS : calcul identique à la prod,
// la référence est calculée ICI, à l'exécution, par l'appel d'hier (sans option) : aucune empreinte figée.
import { describe, it, expect } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { pruefeBeziehung, beziehung, BINDUNGEN } from "../beziehung.js";
import { pruefeRelation, RELATION_ARTEN } from "../../zeit/vertraege.js";
import { VOKABULAR, AUS_VERTRAEGE, NACH_VERTRAEGE, bindungEinheitlich as einheitlich } from "../../modell/audit54.js";
import * as AUDIT54 from "../../modell/audit54.js";
import { beziehungPruefer, relationPruefer, beziehungBauer, beziehungWortAn, V2_BEZIEHUNG_WORT } from "../beziehungWortTor.js";

const bz = (bindung) => ({ von: { art: "person", id: "p1" }, nach: { art: "posten", id: "q1" }, typ: "besetzt", bindung, gruppe: "g",
  segment: { von: 0, bis: 60 }, quelle: "Wochenplan", pruefung: "geprueft", gelesenAm: 5 });
const rel = (art) => ({ von: "p", nach: "s", art, quelle: "plan", version: "1", beginn: 0, ende: 100 });
const MOTS = [...new Set([...BINDUNGEN, ...RELATION_ARTEN, "optionell", "", null, undefined, 7])];

describe("C3 · la table vient de modell/audit54.js : un seul vocabulaire", () => {
  it("le mot unique est celui du concept et du dossier", () => { expect(VOKABULAR).toEqual(BINDUNGEN); });
  it("chaque mot de zeit/vertraege.js se rapporte à un mot unique, dans l'ordre", () => {
    expect(RELATION_ARTEN.map(einheitlich)).toEqual(BINDUNGEN);
    expect(AUS_VERTRAEGE).toEqual({ pflicht: "pflicht", alternative: "alternativ", optional: "fakultativ", vorlaeufig: "provisorisch" });
    expect(RELATION_ARTEN.map((w) => NACH_VERTRAEGE[einheitlich(w)])).toEqual([...RELATION_ARTEN]);
  });
  it("un mot inconnu reste inconnu (jamais deviné)", () => { for (const m of ["optionell", "", null, undefined, 7, {}]) expect(einheitlich(m)).toBeNull(); });
  it("la porte utilise la table d'audit54 : aucune copie (le fichier de la porte n'écrit pas les mots de zeit)", async () => {
    const fs = await import("node:fs");
    const t = fs.readFileSync("src/modules/v2/dossier/beziehungWortTor.js", "utf8");
    expect(t).toMatch(/from "\.\.\/modell\/audit54\.js"/);
    expect(t).not.toMatch(/audit54Tor/);
    expect(t).not.toMatch(/vorlaeufig|optional|alternative["']/);
    expect(typeof AUDIT54.bindungEinheitlich).toBe("function");
  });
});

const AN = { an: () => true }, AUS = { an: () => false };
describe("C3 · AN : le même mot est lu des deux côtés", () => {
  it("dossier/beziehung.js comprend les mots de zeit/vertraege.js", () => {
    const f = beziehungPruefer(AN);
    for (const w of [...RELATION_ARTEN, ...BINDUNGEN]) expect(f(bz(w))).toEqual({ ok: true, fehler: [] });
  });
  it("zeit/vertraege.js comprend les mots du dossier", () => {
    const f = relationPruefer(AN);
    for (const w of [...BINDUNGEN, ...RELATION_ARTEN]) expect(f(rel(w))).toEqual({ ok: true, fehler: [] });
  });
  it("« alternative » compte comme « alternativ » : la gruppe reste exigée", () => {
    expect(beziehungPruefer(AN)({ ...bz("alternative"), gruppe: null }).fehler).toEqual(["Beziehung: alternativ braucht eine gruppe"]);
  });
  it("un mot inconnu reste une erreur, dans les deux moteurs (jamais deviné)", () => {
    expect(beziehungPruefer(AN)(bz("optionell")).fehler).toEqual(["Beziehung: bindung unbekannt (optionell)"]);
    expect(relationPruefer(AN)(rel("optionell")).fehler).toEqual(["Relation: art unbekannt"]);
    for (const m of ["", null, undefined, 7]) { expect(beziehungPruefer(AN)(bz(m)).ok).toBe(false); expect(relationPruefer(AN)(rel(m)).ok).toBe(false); }
  });
  it("beziehung() construit avec le mot unique ; début, fin, source, version, lecture, vérification, visibilité sont portés", () => {
    const b = beziehungBauer(AN)({ ...bz("optional"), version: "v3" });
    expect(b.bindung).toBe("fakultativ");
    expect(b.segment).toEqual({ von: 0, bis: 60 });
    expect(b.quelle).toBe("Wochenplan"); expect(b.version).toBe("v3"); expect(b.gelesenAm).toBe(5);
    expect(b.pruefung).toBe("geprueft"); expect(b.sichtbarkeit).toBe("fachbereich");
    expect(Object.isFrozen(b)).toBe(true);
    expect(beziehungBauer(AN)({ ...bz("fakultativ") }).id).toBe(beziehungBauer(AN)({ ...bz("optional") }).id);   // la même relation relue garde son identité
  });
  it("les valeurs stockées ne bougent pas : l'objet reçu n'est jamais réécrit", () => {
    const o = bz("optional"), avant = JSON.stringify(o); beziehungPruefer(AN)(o); beziehungBauer(AN)(o);
    const r = rel("fakultativ"), avantR = JSON.stringify(r); relationPruefer(AN)(r);
    expect(JSON.stringify(o)).toBe(avant); expect(JSON.stringify(r)).toBe(avantR);
  });
  it("les moteurs eux-mêmes gardent leurs deux vocabulaires (rien n'est modifié chez eux)", () => {
    expect(pruefeBeziehung(bz("optional")).ok).toBe(false); expect(pruefeRelation(rel("fakultativ")).ok).toBe(false);
  });
});

describe("C3 · AUS : calcul identique à la prod (référence calculée à l'exécution, même processus)", () => {
  it("la porte AUS rend le moteur lui-même (toBe) : donc mot par mot le même résultat", () => {
    expect(beziehungPruefer(AUS)).toBe(pruefeBeziehung); expect(relationPruefer(AUS)).toBe(pruefeRelation); expect(beziehungBauer(AUS)).toBe(beziehung);
    for (const m of MOTS) {
      expect(JSON.stringify(beziehungPruefer(AUS)(bz(m)))).toBe(JSON.stringify(pruefeBeziehung(bz(m))));
      expect(JSON.stringify(relationPruefer(AUS)(rel(m)))).toBe(JSON.stringify(pruefeRelation(rel(m))));
    }
  });
  it("AUS refuse toujours le mot de l'autre vocabulaire (deux vocabulaires, comme en prod)", () => {
    expect(beziehungPruefer(AUS)(bz("optional")).ok).toBe(false);
    expect(relationPruefer(AUS)(rel("fakultativ")).ok).toBe(false);
    expect(() => beziehungBauer(AUS)({ ...bz("optional") })).toThrow(TypeError);
  });
  it("beziehung() sans clé rend le même objet qu'avant (id compris)", () => {
    expect(JSON.stringify(beziehungBauer(AUS)(bz("pflicht")))).toBe(JSON.stringify(beziehung(bz("pflicht"))));
  });
});

describe("C3 · la porte : la clé, et l'IDENTITÉ sous AUS", () => {
  const sans = () => schalterLeserSetzen(null);
  it("clé absente, « aus », autre valeur ou carte illisible → AUS", () => {
    for (const k of [undefined, "aus", "ja", "AN", true]) { schalterLeserSetzen(() => (k === undefined ? {} : { [V2_BEZIEHUNG_WORT]: k })); expect(beziehungWortAn()).toBe(false); }
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(beziehungWortAn()).toBe(false);
    sans();
  });
  it("AUS : chaque porte rend la fonction d'origine ELLE-MÊME (toBe)", () => {
    schalterLeserSetzen(() => ({})); 
    expect(beziehungPruefer()).toBe(pruefeBeziehung); expect(relationPruefer()).toBe(pruefeRelation); expect(beziehungBauer()).toBe(beziehung);
    sans();
  });
  it("AN : les portes comprennent les deux vocabulaires", () => {
    schalterLeserSetzen(() => ({ [V2_BEZIEHUNG_WORT]: "an" }));
    expect(beziehungWortAn()).toBe(true);
    expect(beziehungPruefer()(bz("optional"))).toEqual({ ok: true, fehler: [] });
    expect(relationPruefer()(rel("fakultativ"))).toEqual({ ok: true, fehler: [] });
    expect(beziehungBauer()({ ...bz("vorlaeufig") }).bindung).toBe("provisorisch");
    sans();
  });
  it("aucune écriture : la porte n'appelle ni réseau ni stockage", () => {
    const f = globalThis.fetch; let appels = 0; globalThis.fetch = () => { appels += 1; return Promise.reject(new Error("réseau")); };
    try { schalterLeserSetzen(() => ({ [V2_BEZIEHUNG_WORT]: "an" })); beziehungPruefer()(bz("optional")); relationPruefer()(rel("fakultativ")); } finally { globalThis.fetch = f; sans(); }
    expect(appels).toBe(0);
  });
});
