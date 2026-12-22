// ============================================================
//  PLANSPIEL · LES ABLÄUFE JOUABLES (C2-PS-KONZEPT-T5, mission 3, 22.12.2026, clé planspiel:t5_ablaeufe_spiel_1222).
//   ① la clé : lue « an » (true) seulement ; AUS → spielAnlegen ne pose RIEN (mêmes descripteurs, `werte` reste une donnée) ;
//   ② AN : `spielAblaeufe` = les Abläufe du catalogue 1217 à la forme du lecteur (pas « system » → les Hände, « jedes » sans
//     bâtiment, Lohn gris, aucune Frist inventée) + un alias par Modell v1 que le catalogue remplace (KATALOG.json alt[].durch) ;
//     `spielAblauf(id)` : nom et textes des pas ;
//   ③ AN : `werte` porte « autopilot.meister » = la VRAIE clé zwilling:autopilot_1214, relue à chaque lecture ; l'origine suit ;
//     l'écriture de l'hôte (app.werte = …) garde ses valeurs ;
//   ④ la ville : les lignes changées n'agissent que si l'hôte a posé spielAblaeufe / spielAblauf (clé AUS : la ville d'hier) ;
//     les Modelle v1 (daten.json) n'ont ni `ort` ni `lohn` ni pas sans Funktion : les branches nouvelles ne les touchent pas ;
//   ⑤ spielErsatz1222.gen.json à jour (--pruefen) ; source : aucun <select>, aucun px sauf 1px, aucun supabase, aucune écriture ;
//     spaet.js 7 lignes, `datenLaden0` inchangé ; fiche Empfehlung: an.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { SPIEL_ABL_SCHALTER, AUTOPILOT_SCHALTER, SYSTEM_ORT, spielAblAn, spielAnlegen, spielListe, schrittAus, ablaufInfo, mitAutopilot } from "../spielAblaeufe1222.js";
import KAT from "../../lesen/ablaeufeKatalog1217.gen.json";
import ERSATZ from "../spielErsatz1222.gen.json";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");

describe("① la clé", () => {
  it("lue « an » (true) seulement ; toute erreur : AUS", () => {
    expect(SPIEL_ABL_SCHALTER).toBe("planspiel:t5_ablaeufe_spiel_1222");
    for (const w of [false, undefined, "an", 1]) expect(spielAblAn((k) => (k === SPIEL_ABL_SCHALTER ? w : false))).toBe(false);
    expect(spielAblAn(() => { throw new Error("x"); })).toBe(false);
    expect(spielAblAn((k) => k === SPIEL_ABL_SCHALTER)).toBe(true);
  });
  it("AUS : rien n'est posé — mêmes descripteurs, `werte` reste une donnée", () => {
    const app = { werte: { "soll.gesamt": 88 }, lesen: {} };
    const vorher = Object.getOwnPropertyDescriptors(app);
    expect(spielAnlegen(app, { an: () => false })).toBe(app);
    expect(Object.getOwnPropertyDescriptors(app)).toEqual(vorher);
    expect("spielAblaeufe" in app).toBe(false);
  });
});

describe("② les Abläufe du catalogue pour le lecteur", () => {
  const L = spielListe();
  it("chaque Ablauf du catalogue avec des pas ; un alias par Modell v1 remplacé, qui joue son remplaçant", () => {
    const mitSchritten = KAT.ablaeufe.filter((a) => a.schritte.length);
    expect(L.filter((a) => a.katalog1217 && !a.ersetztDurch)).toHaveLength(mitSchritten.length);
    const alias = L.filter((a) => a.ersetztDurch);
    const spielbar = Object.entries(ERSATZ.ersatz).filter(([, neu]) => L.some((x) => x.id === neu && !x.ersetztDurch));
    expect(alias.length).toBe(spielbar.length);   // 52 : monatsabschluss_lohn → un Ablauf Lohn sans pas, rien à jouer
    expect(alias.length).toBeGreaterThan(50);
    for (const a of alias) { const neu = L.find((x) => x.id === a.ersetztDurch); expect(a.schritte).toEqual(neu.schritte); expect(a.name).toBe(neu.name); }
    expect(new Set(L.map((a) => a.id)).size).toBe(L.length);
  });
  it("un pas : « system » → les Hände du Zwilling ; « jedes » sans bâtiment ; aucune Frist inventée", () => {
    expect(schrittAus({ profil: "system", titel: "Server meldet" }, 2)).toEqual({ nr: 2, p: null, ps: [], titel: "Server meldet", frist: null, ort: SYSTEM_ORT, system: true });
    expect(schrittAus({ profil: "jedes", titel: "x" }, 1)).toMatchObject({ p: null, ps: [], jedes: true, frist: null });
    expect(schrittAus({ profil: "verwaltung", titel: "x" }, 1)).toEqual({ nr: 1, p: "verwaltung", ps: ["verwaltung"], titel: "x", frist: null });
    for (const a of L) for (const s of a.schritte) expect(s.frist).toBe(null);
  });
  it("Lohn bleibt außen : un Ablauf du Bereich lohn est gris, chaque pas « lohn », aucun titre", () => {
    const k = spielListe({ ablaeufe: [{ id: "DL.x", name: "Lohn x", bereich: "lohn", schritte: [{ nr: 1, profil: "verwaltung", titel: "geheim" }] }] }, { ersatz: {} });
    expect(k[0]).toMatchObject({ lohn: true, schritte: [{ nr: 1, p: "lohn", ps: ["lohn"], titel: null, frist: null }] });
  });
  it("spielAblauf : nom et textes ; un alias dit son remplaçant ; inconnu : null", () => {
    const [alt, neu] = Object.entries(ERSATZ.ersatz)[0];
    const i = ablaufInfo(L, alt), n = L.find((x) => x.id === neu);
    expect(i.name).toBe(`${n.name} (ersetzt „${alt.replace(/_/g, " ")}“)`);
    expect(i.texte).toEqual(n.schritte.map((s) => s.titel || ""));
    expect(ablaufInfo(L, "gibt.es.nicht")).toBe(null);
  });
});

describe("③ l'Autopilot réel dans `werte`", () => {
  it("AN : autopilot.meister = la clé de l'app, relue ; l'écriture de l'hôte garde ses valeurs ; l'origine suit", () => {
    let karte = { [AUTOPILOT_SCHALTER]: true };
    const app = { werte: null };
    spielAnlegen(app, { an: () => true, schalter: (k) => karte[k] === true });
    expect(Object.getOwnPropertyDescriptor(app, "spielAblaeufe").enumerable).toBe(false);
    expect(Object.keys(app)).toEqual(["werte"]);
    expect(app.werte).toEqual({ "autopilot.meister": true });
    const w = { "soll.gesamt": 88 }; Object.defineProperty(w, "herkunft", { value: { "soll.gesamt": "Manuell" }, enumerable: false });
    app.werte = w;
    expect(app.werte).toEqual({ "soll.gesamt": 88, "autopilot.meister": true });
    expect(app.werte.herkunft).toEqual({ "soll.gesamt": "Manuell", "autopilot.meister": "Automatisch" });
    expect(app.werte).toBe(app.werte);   // même objet tant que rien ne change
    karte = {};
    expect(app.werte["autopilot.meister"]).toBe(false);
  });
  it("mitAutopilot : pur", () => {
    expect(mitAutopilot(null, true)).toEqual({ "autopilot.meister": true });
    expect(mitAutopilot({ a: 1 }, "an")).toEqual({ a: 1, "autopilot.meister": false });
  });
});

describe("④ la ville : neutre clé AUS", () => {
  const GEN = lies("src/modules/planspiel1215/host/planspiel.gen.js");
  it("chaque ligne nouvelle de la ville dépend de ce que l'hôte pose (spielAblaeufe / spielAblauf) ou de champs que les Modelle v1 n'ont pas", () => {
    for (const t of [lies("docs/planspiel-1215/adapter.js"), GEN]) {
      expect(t).toContain('S = window.PL_APP && typeof window.PL_APP.spielAblaeufe === "function" ? window.PL_APP.spielAblaeufe() : null; return Array.isArray(S) && S.length ? [...(l || []), ...S] : l;');
      expect(t).toContain("ablaeufe: () => ohneAlt(mitSpiel(L().ablaeufe), (a) => a && !a.katalog1217 && a.id),");
    }
    for (const t of [lies("docs/planspiel-1215/plan/p1-daten.js"), GEN]) {
      expect(t).toContain('typeof window.PL_APP.spielAblauf === "function" ? window.PL_APP.spielAblauf(id) : null');
      expect(t).toContain("ort: s.ort !== undefined ? s.ort : p && ORT.has(`prof.${p}`) ? `prof.${p}` : null");
    }
    for (const t of [lies("docs/planspiel-1215/plan/p2-motor.js"), GEN]) expect(t).toContain("if (pk && !(e.live && window.PL_APP && window.PL_APP.spielAblaeufe)) {");
    for (const t of [lies("docs/planspiel-1215/plan/p5-spiel.js"), GEN]) {
      expect(t).toContain('fr = s.frist == null ? "nicht gelesen"');
      expect(t).toContain('`Schritt ${s.nr} · ${s.p ? pn(s.p) : "Der Zwilling (App)"}`');
      expect(t).not.toMatch(/<select/);
    }
  });
  it("les Modelle v1 de la ville n'ont ni `ort`, ni `lohn`, ni pas sans Funktion, ni Frist absente", () => {
    const D = JSON.parse(lies("docs/planspiel-1215/daten.json")).listen.ablaeufe;
    expect(D.length).toBeGreaterThan(0);
    for (const a of D) { expect(a).not.toHaveProperty("lohn"); for (const s of a.schritte) { expect(s).not.toHaveProperty("ort"); expect(s.frist).not.toBe(null); expect(s.f == null && !!s.titel).toBe(false); } }
  });
});

describe("⑤ générés, source, fiche", () => {
  it("spielErsatz1222.gen.json à jour", () => {
    expect(execFileSync("node", ["scripts/planspiel-t5-trous-1222/ersatz-bauen.mjs", "--pruefen"], { cwd: WURZEL, encoding: "utf8" })).toContain("aktuell");
  });
  it("aucun <select>, aucun px sauf 1px, aucun supabase, aucune écriture ; spaet.js 7 lignes, datenLaden0 inchangé", () => {
    const s = lies("src/modules/planspiel1215/host/spielAblaeufe1222.js");
    expect(s).not.toMatch(/<select/i); expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\dpx/);
    expect(s).not.toMatch(/supabase|fetch\(|\.rpc\(|localStorage/);
    const sp = lies("src/modules/planspiel1215/host/spaet.js");
    expect(sp.trimEnd().split("\n")).toHaveLength(7);
    expect(sp).toMatch(/const machbarkeitAnlegen = \(a\) => (?:nachtragAnlegen\()?spielAnlegen\(machbarkeit0\(a\)\)\)?;/);   // T5 NACHTRAG 22.12 : enveloppé par nachtragAnlegen
    expect(sp).toMatch(/const app = machbarkeitAnlegen\((?:ausfallAnlegen\()?versucheAnlegen\(wennSimAnlegen\(app0\)\)\)?\);/);
  });
  it("la fiche : Empfehlung: an", () => {
    expect(lies("docs/schalter/planspiel-t5-ablaeufe-spiel-1222.md")).toMatch(/Empfehlung: an/);
  });
});
