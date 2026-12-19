// ============================================================
//  C3 · A7 · ordre n°17 — I161g mz/01 HORS du fichier épinglé V2MeinZwilling.jsx (branche c3/mz01-hors-epingle-1219).
//  Le correctif de la clé fix:v2_mz_rechte_ungelesen_1219 passe par les modules que V2MeinZwilling appelle déjà :
//  anschluss/EchtAnsicht.jsx (useV2Verdikte, mode voll → mitRechten) et ansicht/mz/modell.js (mzModell → mitKopf).
//  Ce banc prouve : clé AUS (absente, « aus », « AN », true) → HTML de « Mein Zwilling » et de « Heute zuerst » IDENTIQUE À L'OCTET
//  à la tête de l'essai adef2cda20 (empreintes sha256 relevées sur cette tête : __fixtures__/mz01-aus-adef2cda20.json,
//  MZ01_AUFNEHMEN=1 pour relever). Contre-test : clé « an » → les scènes sensibles changent (le banc voit la clé).
//  Sans paie : mêmes remplacements que src/__tests__/c2-i161g-1219 (vi.mock par nom, _rechteLokal.js, _kern.js). Sous la wache.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, afterEach, vi } from "vitest";
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheideQuelle: () => undefined, lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "" }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => undefined }));
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../c2-i161g-1219/_rechteLokal.js";
import { useV2Verdikte } from "../../modules/v2/anschluss/EchtAnsicht.jsx";
import { mitAudit104 } from "../../modules/v2/audit104/HeuteZuerst.jsx";
import { V2_AUDIT_104 } from "../../modules/v2/audit104/schalter.js";
import { V2_AUDIT_104_SUITE } from "../../modules/v2/audit104/suite.js";
import { V2_ECRAN_MZ } from "../../modules/v2/ansicht/mz/schalter.js";
import { V2MeinZwilling } from "../../modules/v2/ansicht/mz/V2MeinZwilling.jsx";

const KEY = "fix:v2_mz_rechte_ungelesen_1219";
const ECHT = "concept:v2_echte_daten_1217";
const FIX = path.resolve(__dirname, "__fixtures__/mz01-aus-adef2cda20.json");
const HEUTE = "2026-12-16";
const LEER = { heute: HEUTE, schritte: [], auftraege: [] };
const ZWEI = { heute: HEUTE, schritte: [{ aufgabe_id: "s1", titel: "Bericht prüfen", funktion: "Einsatzleitung", frist: "2026-12-17" }],
  auftraege: [{ id: "a1", titel: "Ersatz für Baustelle 4", funktion: "Einsatzleitung", frist: "2026-12-18" }] };
const Schirm = () => h("p", { id: "alt" }, "hier");
const GEMEINSAM = { liste: () => [] };
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); _appStandLeeren(); rechteLeeren(); });

function welt({ karte, stand, rechte, profil }) {
  _appStandLeeren(); schalterLeserSetzen(() => karte);
  if (stand) appStandMelden(stand, { an: () => true });
  if (rechte) alsProfil(profil); else rechteLeeren();
}
const mz = (o) => { welt(o); return renderToStaticMarkup(h(V2MeinZwilling, { profile: [o.profil], jetzt: 29000000 })); };
const hz = (o) => { welt(o); const W = mitAudit104(Schirm, { gemeinsamQuelle: GEMEINSAM, useVerdikte: useV2Verdikte }); return renderToStaticMarkup(h(W, { ich: { drole: o.profil }, start: o.start })); };

// Les scènes : écran × données × droits × suite × echte_daten. La clé est ajoutée par `mitWert`.
const SZENEN = [];
for (const echt of ["an", null]) for (const suite of [false, true]) for (const rechte of [true, false])
  for (const [sn, st] of [["voll", () => echtStand()], ["ohneQualis", () => echtStand({ qualis: null })], ["ohneStand", () => null]])
    for (const profil of ["einsatzleiter", "chefin"]) {
      const basis = { ...(echt ? { [ECHT]: echt } : {}), [V2_AUDIT_104]: "an", [V2_ECRAN_MZ]: "an", ...(suite ? { [V2_AUDIT_104_SUITE]: "an" } : {}) };
      const id = `echt=${echt || "-"}|suite=${suite ? 1 : 0}|rechte=${rechte ? 1 : 0}|stand=${sn}|${profil}`;
      SZENEN.push({ id: `mz|${id}`, run: (k) => mz({ karte: k(basis), stand: st(), rechte, profil }) });
      for (const [an, start] of [["leer", LEER], ["zwei", ZWEI]]) SZENEN.push({ id: `hz|${id}|start=${an}`, run: (k) => hz({ karte: k(basis), stand: st(), rechte, profil, start }) });
    }
const ohne = (b) => b;
const mitWert = (w) => (b) => ({ ...b, [KEY]: w });

describe("c3 mz01 hors épinglé · clé AUS = la tête adef2cda20 à l'octet", () => {
  const aufnehmen = process.env.MZ01_AUFNEHMEN === "1";
  it(`${SZENEN.length} scènes ; clé absente : empreintes = la tête${aufnehmen ? " (RELEVÉ)" : ""}`, () => {
    const ist = Object.fromEntries(SZENEN.map((s) => [s.id, sha(s.run(ohne))]));
    for (const [id, v] of Object.entries(ist)) expect(v.length, id).toBe(64);
    if (aufnehmen) { fs.mkdirSync(path.dirname(FIX), { recursive: true }); fs.writeFileSync(FIX, JSON.stringify(ist, null, 1) + "\n"); }
    const soll = JSON.parse(fs.readFileSync(FIX, "utf8"));
    expect(Object.keys(soll).length).toBe(SZENEN.length);
    for (const s of SZENEN) expect(ist[s.id], s.id).toBe(soll[s.id]);
  });
  for (const w of ["aus", "AN", "true", ""]) {
    it(`clé « ${w} » (pas « an » strict) → mêmes empreintes que la tête`, () => {
      const soll = JSON.parse(fs.readFileSync(FIX, "utf8"));
      for (const s of SZENEN) expect(sha(s.run(mitWert(w))), s.id).toBe(soll[s.id]);
    });
  }
  it("contre-test : clé « an » → des scènes MZ et HZ (echte_daten AN, droits non lus ou lecture incomplète) changent", () => {
    const soll = JSON.parse(fs.readFileSync(FIX, "utf8"));
    const anders = SZENEN.filter((s) => sha(s.run(mitWert("an"))) !== soll[s.id]).map((s) => s.id);
    expect(anders.some((id) => id.startsWith("mz|echt=an") && id.includes("rechte=0"))).toBe(true);
    expect(anders.some((id) => id.startsWith("mz|echt=an") && id.includes("stand=ohneQualis"))).toBe(true);
    expect(anders.some((id) => id.startsWith("hz|echt=an") && id.includes("rechte=0"))).toBe(true);
    // echte_daten absente : la clé ne mord jamais
    expect(anders.filter((id) => id.includes("echt=-"))).toEqual([]);
  });
});
