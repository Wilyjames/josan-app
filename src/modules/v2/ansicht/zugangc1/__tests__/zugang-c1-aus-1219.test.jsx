// ============================================================
//  C2-ZUGANG-C1 (lot F41, 19.12.2026) · la clé concept:v2_zugang_c1_1219 — preuve « AUS = octet » et fiche.
//   ① clé AUS : le rendu (renderToStaticMarkup) de Lage voll, Lage (verdicts), Dossier et Krise (P), toutes les autres clés AN,
//      a la MÊME empreinte sha256 que sur la pose m (origin/reprise/pose-1218-m @ 2a5c88e806, sans ce lot) :
//      zugang-c1-aus-1219.json, écrit UNE fois sur la pose m par ZC1_AUS_SCHREIBEN=1 (le même banc) ;
//   ② clé AUS : V2Stil rend une seule <style> (la feuille V2E), la liste de la Lage garde son style d'avant ;
//   ③ clé AN : V2Stil ajoute la feuille <style data-zugang-c1>, la liste de la Lage n'a plus de style en ligne ;
//   ④ la fiche docs/schalter/concept-v2-zugang-c1-1219.md : Profil (allemand), Empfehlung: an, Rückweg.
//  Données INVENTÉES (copie). Rejoué en UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2Stil } from "../../Teile.jsx";
import { V2E_CSS } from "../../stil.js";
import { V2LageKopf } from "../../V2LageKopf.jsx";
import { LageVollAnsicht } from "../../lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../lage/kopie.js";
import { V2Dossier } from "../../V2Dossier.jsx";
import { V2Krise } from "../../V2Krise.jsx";

const ALLE = ["ecran_dossier_1217", "ecran_krise_1217", "ecran_lage_1217", "ecran_lage_voll_1218", "ecran_wochenplan_1217", "krise_voll_1218", "krise_finition_1218",
  "warum_1218", "ausfuehrung_1218", "dossier_1218", "audit_19_1218", "libellen_1218", "bedingungen_libell_1218", "lage_gesten_1218", "lage_kopf_details_1218"];
const SCHALTER = "concept:v2_zugang_c1_1219";
function setzen({ zugang = false, ohne = [] } = {}) {
  const k = Object.fromEntries(ALLE.map((x) => ["concept:v2_" + x, "an"]));
  for (const x of ohne) delete k[x];
  if (zugang) k[SCHALTER] = "an";
  _readFromFuerBank(k); schalterLeserSetzen(() => k); akteurLeserSetzen(() => ({ drole: "chefin" }));
}
afterEach(() => { _readFromFuerBank({}); schalterLeserSetzen(null); akteurLeserSetzen(null); });

const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 96 }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
const EINS = [["a", "2026-12-14", 8, "A", false], ["b", "2026-12-14", 8, "B", true], ["c", "2026-12-15", 8, "A", false], ["d", "2026-12-16", 6, "B", false], ["e", "2026-12-17", 8, "A", true]]
  .map(([sid, iso, stunden, baustelle, ok]) => ({ sid, iso, stunden, baustelle, geplant: true, stufen: { 3: ok } }));
const SZENEN = {
  lageVoll: [() => h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440, stand: KOPIE_STAND, kopf: null, quellen: {} },
    kette: KETTE, einsaetze: EINS, heute: "2026-12-16", onGehZu: () => {}, dossierAn: true }), []],
  lage: [() => h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14", onGehZu: () => {} }), ["concept:v2_ecran_lage_voll_1218"]],
  dossier: [() => h(V2Dossier, null), []],
  krise: [() => h(V2Krise, null), []],
};
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const DATEI = path.join(path.dirname(new URL(import.meta.url).pathname), "zugang-c1-aus-1219.json");

describe("C2-ZUGANG-C1 · concept:v2_zugang_c1_1219", () => {
  it("① clé AUS : chaque écran rend à l'octet ce qu'il rendait sur la pose m (empreintes sha256)", () => {
    const jetzt = {};
    for (const [name, [el, ohne]] of Object.entries(SZENEN)) { setzen({ ohne }); const m = r(el()); jetzt[name] = { sha256: sha(m), laenge: m.length }; }
    if (process.env.ZC1_AUS_SCHREIBEN === "1") fs.writeFileSync(DATEI, JSON.stringify(jetzt, null, 2) + "\n");
    expect(jetzt).toEqual(JSON.parse(fs.readFileSync(DATEI, "utf8")));
  });
  it("② clé AUS : V2Stil = une seule feuille V2E ; la Kette garde son style d'avant", () => {
    setzen();
    expect(r(h(V2Stil))).toBe(r(h("style", null, V2E_CSS)));
    setzen({ ohne: [] });
    expect(r(SZENEN.lageVoll[0]())).toContain('<ol class="v2l-kette" style="list-style:none;margin:0;padding:0">');
  });
  it("③ clé AN : la feuille des cibles 2.75rem s'ajoute ; plus de style en ligne sur la Kette", () => {
    setzen({ zugang: true });
    const s = r(h(V2Stil));
    expect(s.startsWith(r(h("style", null, V2E_CSS)))).toBe(true);
    expect(s).toContain("<style data-zugang-c1=\"\">");
    expect(s).toContain("min-height:2.75rem;min-width:2.75rem");
    expect(r(SZENEN.lageVoll[0]())).toContain('<ol class="v2l-kette">');
  });
  it("④ la fiche : Profil (allemand), Empfehlung: an, Rückweg", () => {
    const f = fs.readFileSync(path.join(process.cwd(), "docs/schalter/concept-v2-zugang-c1-1219.md"), "utf8");
    expect(f).toMatch(/\*\*Profil\*\* :/);
    expect(f).toMatch(/Empfehlung: an/);
    expect(f).toMatch(/\*\*Rückweg\*\*/);
    expect(f).toContain(SCHALTER);
  });
});
