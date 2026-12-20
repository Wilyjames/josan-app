// ============================================================
//  C3 · A7 · ordre n°17 — I161g mz/01 HORS du fichier épinglé V2MeinZwilling.jsx (branche c3/mz01-hors-epingle-1219).
//  Le correctif de la clé fix:v2_mz_rechte_ungelesen_1219 passe par les modules que V2MeinZwilling appelle déjà :
//  anschluss/EchtAnsicht.jsx (useV2Verdikte, mode voll → mitRechten) et ansicht/mz/modell.js (mzModell → mitKopf).
//  Ce banc prouve : clé AUS (absente, « aus », « AN », true, "") → HTML de « Mein Zwilling » et de « Heute zuerst » IDENTIQUE À L'OCTET
//  au rendu « AVANT », CALCULÉ au moment du test (pas de relevé figé, refus R1 d'A9) : chaque scène est rendue deux fois, une fois
//  avec le vrai code et une fois avec rechteUngelesen.js remplacé par l'identité (vi.mock : mitRechten, mitKopf → leur entrée = le code
//  d'avant mz01). Contre-test : clé « an » → les scènes sensibles changent (le banc voit la clé).
//  Sans paie : mêmes remplacements que src/__tests__/c2-i161g-1219 (vi.mock par nom, _rechteLokal.js, _kern.js). Sous la wache.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
// « AVANT » calculé : un interrupteur ; IDENT = true → mitRechten / mitKopf rendent leur entrée (le code sans mz01).
const ETAT = vi.hoisted(() => ({ ident: false }));
vi.mock("../../modules/v2/ansicht/mzRechte/rechteUngelesen.js", async (importOriginal) => {
  const o = await importOriginal();
  return { ...o, mitRechten: (w, L) => (ETAT.ident ? w : o.mitRechten(w, L)), mitKopf: (m) => (ETAT.ident ? m : o.mitKopf(m)) };
});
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
const HEUTE = "2026-12-16";
const LEER = { heute: HEUTE, schritte: [], auftraege: [] };
const ZWEI = { heute: HEUTE, schritte: [{ aufgabe_id: "s1", titel: "Bericht prüfen", funktion: "Einsatzleitung", frist: "2026-12-17" }],
  auftraege: [{ id: "a1", titel: "Ersatz für Baustelle 4", funktion: "Einsatzleitung", frist: "2026-12-18" }] };
const Schirm = () => h("p", { id: "alt" }, "hier");
const GEMEINSAM = { liste: () => [] };
const vorher = (s, k) => { ETAT.ident = true; try { return s.run(k); } finally { ETAT.ident = false; } };   // le rendu « avant », calculé
afterEach(() => { ETAT.ident = false; schalterLeserSetzen(null); akteurLeserSetzen(null); _appStandLeeren(); rechteLeeren(); });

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

describe("c3 mz01 hors épinglé · clé AUS = le rendu « avant » calculé, à l'octet", () => {
  it(`${SZENEN.length} scènes ; clé absente : vrai code = avant (identité), à l'octet`, () => {
    expect(SZENEN.length).toBe(144);
    for (const s of SZENEN) { const a = vorher(s, ohne); expect(a.length, s.id).toBeGreaterThan(0); expect(s.run(ohne), s.id).toBe(a); }
  });
  for (const w of ["aus", "AN", "true", ""]) {
    it(`clé « ${w} » (pas « an » strict) → vrai code = avant, à l'octet`, () => {
      for (const s of SZENEN) expect(s.run(mitWert(w)), s.id).toBe(vorher(s, mitWert(w)));
    });
  }
  it("contre-test : clé « an » → des scènes MZ et HZ (echte_daten AN, droits non lus ou lecture incomplète) diffèrent de l'avant", () => {
    const anders = SZENEN.filter((s) => s.run(mitWert("an")) !== vorher(s, mitWert("an"))).map((s) => s.id);
    expect(anders.some((id) => id.startsWith("mz|echt=an") && id.includes("rechte=0"))).toBe(true);
    expect(anders.some((id) => id.startsWith("mz|echt=an") && id.includes("stand=ohneQualis"))).toBe(true);
    expect(anders.some((id) => id.startsWith("hz|echt=an") && id.includes("rechte=0"))).toBe(true);
    expect(anders.filter((id) => id.includes("echt=-"))).toEqual([]);   // echte_daten absente : la clé ne mord jamais
  });
});
