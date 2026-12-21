// ============================================================
//  c3 · K-SZENARIEN-ECHT (19.12.2026) — l'entrée unique « Was willst du wissen? » sur la SEMAINE RÉELLE.
//
//  CE QUE LE BANC TIENT.
//   ① la clé concept:v2_szenarien_echt_1219 : lue « an » seulement ;
//   ② AUS à l'octet : l'AVANT est CALCULÉ au moment du banc (K-EMPREINTES-2) = l'arbre TESTÉ (HEAD) moins les 2 blocs du lot dans
//     V2Zwilling.jsx (liste fermée _szenarienEchtLot.js, chaque bloc EXACTEMENT 1 fois, sinon « NON PROUVÉ ») ; aucun sha de base, aucune
//     empreinte. Le rendu de V2Szenarien est celui de l'avant clé absente / « aus » / « AN », avec et sans les clés d'exercice (R3) ;
//   ③ AN, clés d'exercice ÉTEINTES : la question métier d'abord, le bandeau « Simulation · keine Änderungen am
//     Einsatzplan », les 4 questions ; aucune trace de l'Übung fictive ; plan non déposé → « Wochenplan: nicht gelesen » ;
//   ④ le modèle sur l'état réel (monde de banc inventé _echtWelt.js) : « Jemand fällt aus » (moteur entfernen),
//     « Ein Fahrzeug fällt weg » (verdicts réels vs copie), Fuhrpark absent → « nicht gelesen » ; aucun identifiant
//     technique dans les textes ;
//   ⑤ aucune écriture : l'état de l'app est gelé en profondeur et ressort identique ;
//   ⑥ la source : aucun lookbehind, aucun px, aucun <select>, ni kriseWelt, ni supabase, ni clé d'exercice lue.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { V2Szenarien } from "../../modules/v2/ansicht/zwilling/V2Zwilling.jsx";
import { SzenarienEcht } from "../../modules/v2/ansicht/szenarienEcht/SzenarienEcht.jsx";
import { V2_SZENARIEN_ECHT, v2SzenarienEchtAn } from "../../modules/v2/ansicht/szenarienEcht/schalter.js";
import * as M from "../../modules/v2/ansicht/szenarienEcht/modell.js";
import { entfernen as entfernenEcht } from "../../modules/v2/resilienz/fragilitaet.js";
import { segmentText } from "../../modules/v2/anschluss/echt.js";
import { avantRendern, vorherLot, kopf } from "../_avantLot1219.js";
import { LOT_DATEIEN } from "./_szenarienEchtLot.js";

const CLE = "concept:v2_szenarien_echt_1219";
const ECHT = "concept:v2_echte_daten_1217";
const R3 = "concept:v2_ecran_szenarien_1218";
const H = "2026-12-15";
const WURZEL = path.resolve(__dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const KLEIN = "src/__tests__/c3-szenarien-echt-1219";
const OPT = { wurzel: WURZEL, lot: LOT_DATEIEN, dump: `${KLEIN}/_szenarienEchtDump.jsx` };
const FP = () => ({ fahrzeuge: [{ id: "F1", kennzeichen: "XX-1", status: "verfuegbar", sitze: 5 }],
  zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "e05", von: "2026-12-17", bis: "2026-12-17" }] });
const TECHNISCH = /KW51-2026\||v2·|\bv2-[0-9a-f]{6}|\be0[1-6]\b|\bF1\b|\bz1\b|engagementId|ressourceId/;

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("① la clé", () => {
  it("son nom ; lue « an » seulement", () => {
    expect(V2_SZENARIEN_ECHT).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(v2SzenarienEchtAn(), JSON.stringify(k)).toBe(false);
    }
    _readFromFuerBank({ [CLE]: "an", [ECHT]: "an" }); expect(v2SzenarienEchtAn()).toBe(true);
  });
  it("clé AN sans concept:v2_echte_daten_1217 AN (AUS ou absente) : éteinte — V2Szenarien comme hier", () => {
    for (const echt of [undefined, "aus", "", "AN"]) {
      const basis = echt === undefined ? {} : { [ECHT]: echt };
      _readFromFuerBank({ ...basis, [CLE]: "an" }); expect(v2SzenarienEchtAn(), String(echt)).toBe(false);
      expect(renderToStaticMarkup(createElement(V2Szenarien, {})), String(echt)).toBe("");   // R3 éteinte : null, comme hier
      for (const r3 of [{ [R3]: "an" }]) {
        _readFromFuerBank({ ...basis, ...r3 }); const ref = renderToStaticMarkup(createElement(V2Szenarien, {}));
        _readFromFuerBank({ ...basis, ...r3, [CLE]: "an" }); const html = renderToStaticMarkup(createElement(V2Szenarien, {}));
        expect(html, String(echt)).toBe(ref); expect(html).not.toMatch(/data-v2-szenarien-echt/);
      }
    }
  });
});

describe("② AUS à l'octet : l'avant = HEAD moins le lot (CALCULÉ)", () => {
  let AVANT;
  beforeAll(() => { AVANT = avantRendern(OPT); }, 900000);   // réf, fichier ou bloc introuvable → NON PROUVÉ (rouge)
  it("V2Zwilling.jsx : HEAD moins nos 2 blocs (liste fermée, chacun une fois) ne porte plus rien du lot ; l'avant est calculé sur l'arbre testé", () => {
    const f = "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
    const s = lies(f);
    expect(s.split("\n").filter((l) => l.includes("K-SZENARIEN-ECHT"))).toHaveLength(2);
    const ohne = vorherLot(s, LOT_DATEIEN[f], f);
    expect(ohne).not.toMatch(/SzenarienEcht|szenarienEcht|K-SZENARIEN-ECHT/);
    expect(AVANT.sha).toMatch(/^[0-9a-f]{40}$/);
    expect(AVANT.sha).toBe(kopf(WURZEL));
  });
  for (const basis of [{}, { [R3]: "an" }, { [ECHT]: "an" }, { [R3]: "an", [ECHT]: "an" }]) {
    it(`V2Szenarien : l'avant = clé absente / « aus » / « AN » (cartes ${JSON.stringify(basis)})`, () => {
      const avant = AVANT.daten[JSON.stringify(basis)];
      expect(typeof avant).toBe("string");
      _readFromFuerBank(basis);
      expect(renderToStaticMarkup(createElement(V2Szenarien, {}))).toBe(avant);
      for (const v of ["aus", "AN", "ein"]) {
        _readFromFuerBank({ ...basis, [CLE]: v });
        const html = renderToStaticMarkup(createElement(V2Szenarien, {}));
        expect(html).toBe(avant);
        expect(html).not.toMatch(/data-v2-szenarien-echt/);
      }
      if (!basis[R3]) expect(avant).toBe("");   // R3 éteinte : V2Szenarien ne rendait rien, et ne rend toujours rien
    });
  }
  it("contre-épreuve : clé AN avec echte_daten ET R3 AN → le rendu n'est plus celui de l'avant (le banc voit la clé)", () => {
    _readFromFuerBank({ [R3]: "an", [ECHT]: "an", [CLE]: "an" });
    const an = renderToStaticMarkup(createElement(V2Szenarien, {}));
    expect(an).not.toBe(AVANT.daten[JSON.stringify({ [R3]: "an", [ECHT]: "an" })]);
    expect(an).toMatch(/data-v2-szenarien-echt/);
  });
  it("contre-épreuve : un écart injecté dans le code de l'avant (V2Zwilling.jsx du worktree) → la comparaison est ROUGE", () => {
    const M = avantRendern({ ...OPT, mutation: (dir) => {
      const f = path.join(dir, "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx"); const alt = fs.readFileSync(f, "utf8");
      const satz = "export function V2Szenarien(";
      if (alt.split(satz).length - 1 !== 1) throw new Error("NON PROUVÉ : phrase de repère absente de l'avant");
      fs.writeFileSync(f, alt.replace(satz, () => "export function V2Szenarien(...args) { return <p data-mutation=\"1\">X</p>; }\nexport function V2SzenarienAlt("));
    } });
    const basis = { [R3]: "an" };
    _readFromFuerBank(basis);
    expect(renderToStaticMarkup(createElement(V2Szenarien, {}))).toBe(AVANT.daten[JSON.stringify(basis)]);
    expect(M.daten[JSON.stringify(basis)]).not.toBe(AVANT.daten[JSON.stringify(basis)]);
  }, 900000);
  it("NON PROUVÉ : réf absente, fichier du lot absent → ROUGE (jamais un vert)", () => {
    expect(() => avantRendern({ ...OPT, ref: "origin/reprise/gibt-es-nicht-1219" })).toThrow(/^NON PROUVÉ/);
    expect(() => avantRendern({ ...OPT, lot: { "src/modules/v2/ansicht/zwilling/gibtEsNicht1219.jsx": [["x", ""]] } })).toThrow(/^NON PROUVÉ/);
  }, 900000);
  it("une ligne du lot changée, ôtée ou doublée → bloc introuvable → ROUGE ; témoin : l'arbre testé passe (2 blocs)", () => {
    let bloecke = 0;
    for (const [f, liste] of Object.entries(LOT_DATEIEN)) {
      const heute = lies(f);
      expect(vorherLot(heute, liste, f)).not.toBe(heute);   // témoin
      for (const [neu] of liste) {
        bloecke++;
        const mitte = Math.floor(neu.length / 2);
        expect(() => vorherLot(heute.replace(neu, () => `${neu.slice(0, mitte)}X${neu.slice(mitte)}`), liste, f), "changé").toThrow(/^NON PROUVÉ/);
        expect(() => vorherLot(heute.replace(neu, () => ""), liste, f), "ôté").toThrow(/^NON PROUVÉ/);
        expect(() => vorherLot(heute.replace(neu, () => neu + neu), liste, f), "doublé").toThrow(/^NON PROUVÉ/);
      }
    }
    expect(bloecke).toBe(2);
  });
});

describe("③ AN, clés d'exercice éteintes", () => {
  it("la question métier d'abord, le bandeau, les 4 questions ; aucune Übung", () => {
    _readFromFuerBank({ [CLE]: "an", [ECHT]: "an" });
    const html = renderToStaticMarkup(createElement(SzenarienEcht, { stand: echtStand(), heute: H }));
    expect(html).toContain("Was willst du wissen?");
    expect(html).toContain("Simulation · keine Änderungen am Einsatzplan");
    for (const f of M.FRAGEN) expect(html).toContain(`data-frage="${f.id}"`);
    expect(html.indexOf("Was willst du wissen?")).toBeLessThan(html.indexOf("data-frage="));
    const sichtbar = html.replace(/<style>[\s\S]*?<\/style>/g, "");   // le CSS commun porte un sélecteur [data-fiktiv] : seul le texte visible compte
    expect(sichtbar).not.toMatch(/Übung|fiktiv|erfunden|kriseWelt/i);
    expect(html).not.toMatch(TECHNISCH);
    expect(html).not.toMatch(/<select/);
  });
  it("monté par V2Szenarien sous la clé (avec echte_daten), R3 ÉTEINTE", () => {
    _readFromFuerBank({ [CLE]: "an", [ECHT]: "an" });
    const html = renderToStaticMarkup(createElement(V2Szenarien, {}));
    expect(html).toContain("data-v2-szenarien-echt");
    expect(html).toContain("Wochenplan: nicht gelesen");   // aucun plan déposé : dit, jamais rempli
  });
  it("plan non déposé → « Wochenplan: nicht gelesen »", () => {
    _readFromFuerBank({ [CLE]: "an" });
    for (const st of [null, {}, { weeks: [] }]) {
      expect(renderToStaticMarkup(createElement(SzenarienEcht, { stand: st, heute: H }))).toContain("Wochenplan: nicht gelesen");
      expect(M.wocheLesen(st, { heute: H, profil: "chefin" }).gelesen).toBe(false);
    }
  });
});

describe("④ le modèle sur l'état réel", () => {
  beforeEach(() => _readFromFuerBank({ [ECHT]: "an" }));
  it("les personnes de la semaine, par leur nom ; les sources non lues sont dites", () => {
    const w = M.wocheLesen(echtStand(), { heute: H, profil: "chefin" });
    expect(w.gelesen).toBe(true);
    expect(M.personenDerWoche(w).map((p) => p.name)).toEqual(["Person MA-01", "Person MA-02", "Person MA-03", "Person MA-04", "Person MA-05", "Person MA-06"]);
    expect(M.nichtGelesen(w)).toEqual(["Mitarbeiter-Dokumente", "Schulungen"]);
  });
  it("règle des noms : Mitarbeiter = « Du » pour lui seul, « eine Person » pour les autres ; sans profil = « eine Person »", () => {
    const ma = M.wocheLesen(echtStand(), { heute: H, profil: "mitarbeiter", selbst: "e01" });
    expect(M.personenDerWoche(ma).map((p) => p.name).sort()).toEqual(["Du", "eine Person", "eine Person", "eine Person", "eine Person", "eine Person"]);
    expect(M.ausfall(ma, "e04").fehler).toBe("Im Plan ist jemand doppelt eingeteilt (Du (Mo 14.12.2026)). Erst wenn das geklärt ist, kann die Simulation hier rechnen.");
    const keiner = M.wocheLesen(echtStand(), { heute: H });
    expect(new Set(M.personenDerWoche(keiner).map((p) => p.name))).toEqual(new Set(["eine Person"]));
  });
  it("données réelles sans Kürzel (id = UUID) : le vrai nom au bureau, jamais l'id", () => {
    const st = echtStand();
    const U = (i) => `3f2c9a10-0000-4000-8000-00000000000${i}`;
    st.sd.mitarbeiter = st.sd.mitarbeiter.map((m, i) => ({ id: U(i + 1), name: `Echte Person ${i + 1}` }));
    for (const b of st.weeks[0].blocks) for (const p of b.pers) for (const d of p.perDay) if (d && d.maId) { const i = Number(d.maId.slice(1)); d.maId = U(i); d.gemeldet = `Echte Person ${i}`; }
    st.qualis = st.qualis.map((q) => ({ ...q, maId: q.maId ? U(Number(String(q.maId).slice(1))) : q.maId, 0: q[0] && U(Number(String(q[0]).slice(1))) }));
    st.verf = Object.fromEntries(Object.entries(st.verf).map(([k, v]) => [U(Number(k.slice(1))), v]));
    st.week = st.weeks[0];
    const w = M.wocheLesen(st, { heute: H, profil: "chefin" });
    const personen = M.personenDerWoche(w);
    expect(personen.length).toBeGreaterThan(0);
    for (const p of personen) expect(p.name).toMatch(/^Echte Person \d$/);
    const alles = JSON.stringify([personen.map((p) => p.name), ...personen.map((p) => { const r = M.ausfall(w, p.schluessel); return { z: r.zeilen, n: r.name, f: r.fehler, b: r.bestehend }; }), M.doppelt(w)]);
    expect(alles).not.toMatch(/3f2c9a10|name:|\be0\d\b/);
  });
  it("« Jemand fällt aus » : Schichten touchées, ce qui manque, en mots", () => {
    const w = M.wocheLesen(echtStand(), { heute: H, profil: "chefin" });
    const r = M.ausfall(w, "e01");
    expect(r.name).toBe("Person MA-01");
    expect(r.zeilen.map((z) => `${z.wo} · ${z.wann}`)).toEqual(["Nord · Mo 14.12.2026, 22–6 Uhr", "Nord · Di 15.12.2026, 22–6 Uhr", "Süd · Mo 14.12.2026, 22–6 Uhr"]);
    for (const z of r.zeilen) {
      expect(z.zustand).toBe("nicht_moeglich");
      expect(z.fehlt).toBe("1 × 100 SI, 1 × 150 SA");
      expect(z.stunden).toMatch(/ Std\.$/);
    }
    expect(JSON.stringify({ ...r, zeilen: r.zeilen })).not.toMatch(TECHNISCH);
    expect(M.ausfall(w, null)).toBeNull();
    expect(M.ausfall({ gelesen: false }, "e01")).toBeNull();
  });
  it("le plan réel a une double affectation (MA-01, lundi) : le moteur ne peut pas replier → c'est DIT, avec la personne", () => {
    const w = M.wocheLesen(echtStand(), { heute: H, profil: "chefin" });
    expect(M.doppelt(w)).toEqual(["Person MA-01 (Mo 14.12.2026)"]);
    for (const k of ["e04", "e05", "e06"]) {
      const r = M.ausfall(w, k);
      expect(r.zeilen).toEqual([]);
      expect(r.fehler).toBe("Im Plan ist jemand doppelt eingeteilt (Person MA-01 (Mo 14.12.2026)). Erst wenn das geklärt ist, kann die Simulation hier rechnen.");
    }
  });
  it("contre-épreuve : sans la double affectation, les six se calculent", () => {
    const st = echtStand(); st.weeks[0].blocks[1].pers[0].perDay[0] = { funktion: "SIPO", gemeldet: "MA-04", maId: "e04" }; st.week = st.weeks[0];
    const w = M.wocheLesen(st, { heute: H, profil: "chefin" });
    expect(M.doppelt(w)).toEqual([]);
    for (const p of M.personenDerWoche(w)) expect(M.ausfall(w, p.schluessel).fehler, p.name).toBeUndefined();
  });
  it("constat « bereits doppelt » : absent avec le moteur d'aujourd'hui ; repris tel quel d'un moteur qui le rend (c3/fragilitaet-doppel-1219)", () => {
    const w = M.wocheLesen(echtStand(), { heute: H, profil: "chefin" });
    expect(M.ausfall(w, "e01").bestehend).toEqual([]);
    const echt = M.ausfall(w, "e01");
    const zeuge = (...a) => ({ ...entfernenEcht(...a), bestehendeDoppelbelegung: [{ person: "MA-01", tag: "Mo 14.12.", text: "Bereits doppelt eingeteilt: MA-01 (Mo 14.12.)" }] });
    const r = M.ausfall(w, "e01", { rechnen: zeuge });
    expect(r.bestehend).toEqual(["Bereits doppelt eingeteilt: Person MA-01 (Mo 14.12.2026)"]);   // notre règle des noms, pas le texte du moteur
    expect(r.zeilen).toEqual(echt.zeilen);
    expect(JSON.stringify(r.bestehend)).not.toMatch(TECHNISCH);
  });
  it("« Ein Fahrzeug fällt weg » : seule la Schicht qui en dépend se dégrade", () => {
    const st = echtStand({ fuhrpark: FP() });
    expect(M.fahrzeugeLesen(st)).toEqual({ gelesen: true, fahrzeuge: [{ schluessel: "F1", name: "XX-1" }] });
    const r = M.fahrzeugWeg(st, "F1", { heute: H });
    expect(r.name).toBe("XX-1");
    expect(r.zeilen).toEqual([{ wo: "West", wann: "Do 17.12.2026, 8–16:30 Uhr", vorher: "zu bestätigen", nachher: "nicht möglich", zustand: "nicht_moeglich" }]);
    expect(JSON.stringify(r)).not.toMatch(TECHNISCH);
    expect(M.fahrzeugWeg(st, "F9", { heute: H })).toBeNull();
  });
  it("TT.MM.JJJJ (réserve A3, COORD3 12:55Z) : rendu AN, aucune date sans année ; segmentText partagé inchangé", () => {
    _readFromFuerBank({ [CLE]: "an", [ECHT]: "an" });
    const st = echtStand({ fuhrpark: FP() });
    const html = [["ausfall", "e01"], ["ausfall", "e04"], ["fahrzeug", "F1"]]
      .map(([frage, wahl]) => renderToStaticMarkup(createElement(SzenarienEcht, { stand: st, heute: H, profil: "chefin", start: { frage, wahl } }))).join("\n");
    expect(html).toMatch(/\b\d{2}\.\d{2}\.\d{4}\b/);                       // des dates sont bien rendues…
    expect(html).not.toMatch(/\b\d{1,2}\.\d{1,2}\.(?!\d{4})/);              // …et aucune sans l'année (banc : lookahead seulement)
    expect(segmentText({ von: Date.UTC(2026, 11, 14, 21) / 60000, bis: Date.UTC(2026, 11, 15, 5) / 60000 })).toBe("Mo 14.12., 22–6 Uhr");   // autres écrans : comme hier
  });
  it("Fuhrpark non lu → « nicht gelesen », jamais une liste vide inventée", () => {
    _readFromFuerBank({ [CLE]: "an", [ECHT]: "an" });
    expect(M.fahrzeugeLesen(echtStand())).toEqual({ gelesen: false, fahrzeuge: [] });
    expect(M.fahrzeugWeg(echtStand(), "F1", { heute: H })).toBeNull();
  });
  it("une fonction se dit par son sigle", () => {
    expect(M.funktionText("100")).toBe("100 SI");
    expect(M.funktionText("150")).toBe("150 SA");
    expect(M.funktionText("")).toBe("Funktion ohne Namen");
  });
});

describe("⑤ aucune écriture", () => {
  const gel = (o) => { if (o && typeof o === "object" && !Object.isFrozen(o)) { Object.freeze(o); for (const v of Object.values(o)) gel(v); } return o; };
  it("l'état de l'app, gelé en profondeur, ressort identique", () => {
    _readFromFuerBank({ [CLE]: "an", [ECHT]: "an" });
    const st = gel(echtStand({ fuhrpark: FP() }));
    const vor = JSON.stringify(st);
    const w = M.wocheLesen(st, { heute: H, profil: "chefin" });
    for (const p of M.personenDerWoche(w)) M.ausfall(w, p.schluessel);
    M.fahrzeugWeg(st, "F1", { heute: H });
    renderToStaticMarkup(createElement(SzenarienEcht, { stand: st, heute: H }));
    expect(JSON.stringify(st)).toBe(vor);
  });
});

describe("⑥ la source", () => {
  const D = "src/modules/v2/ansicht/szenarienEcht";
  const dateien = fs.readdirSync(path.join(WURZEL, D)).filter((n) => /\.(jsx?|mjs)$/.test(n) && !/lohn/i.test(n));
  it("quatre fichiers, sans lookbehind, sans px, sans <select>, sans kriseWelt ni supabase, sans clé d'exercice", () => {
    expect(dateien.sort()).toEqual(["SzenarienEcht.jsx", "infoWertEcht.js", "modell.js", "schalter.js"]);   // + infoWertEcht.js (K-INFO-WERT-ECHT, clé AUS propre)
    for (const n of dateien) {
      const s = lies(`${D}/${n}`);
      const code = s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
      expect(code.includes("(?<!") || code.includes("(?<="), n).toBe(false);
      expect(code, n).not.toMatch(/\b(?:[2-9]|\d\d+)px\b/);
      expect(code, n).not.toMatch(/<select/);
      expect(code, n).not.toMatch(/kriseWelt|supabase|lohn|v2_ecran_szenarien_1218|v2_modi/i);
    }
  });
});
