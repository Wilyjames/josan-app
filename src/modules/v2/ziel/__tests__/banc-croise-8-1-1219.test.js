// V2 · ZIEL · C2-BANC-CROISE (I37) — banc croisé direct ↔ inversé, concept 8.1 : « les deux utilisent les mêmes règles et le
// même état de départ ». Complète kreuz-8-1-1219 (faisabilité oui/non sur des mondes ziel, non refait ici) :
//  ① l'adaptateur pur ziel/weltBruecke.js traduit Welt ⇄ zustand SANS PERTE (aller-retour exact) ;
//  ② direct → inversé : la solution du simulateur direct (szenario/gesamt.js), IMPOSÉE au jumeau inversé (ziel/suche.js,
//     juge R-B branché), donne la même couverture et les mêmes trous, engagement par engagement ;
//  ③ inversé → direct : chaque variante du jumeau inversé, rejouée dans le direct sur ses seules ressources, donne la
//     couverture annoncée (engagements et minutes) ;
//  ④ ≥ 500 tirages à graine fixe sur décembre, la nuit du 24./25.10 (heure d'hiver) et celle du 28./29.03 (heure d'été).
// Écart réel = it.fails + une ligne dans docs/plan-1217/audit/BANC-CROISE.md. À lancer sous TZ=UTC ET TZ=Europe/Berlin.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { gesamtPruefen } from "../../szenario/gesamt.js";
import { zielSuche } from "../varianten.js";
import { slotsVon, passt, fahrerDa } from "../suche.js";
import { rbPruefer } from "../rbPruefer.js";
import { hausZustand } from "../hausregeln.js";
import { ueberlappt } from "../../kern/index.js";
import { zustandAusWelt, weltAusZustand } from "../weltBruecke.js";
import { zielSucheKreuz, kreuzZustand, KREUZ_REGELN } from "../../szenario/kreuzRichter.js";
import { kriseWelt } from "../../ansicht/kriseWelt.js";
import { abwaegungsWelt } from "../../ansicht/choix/choixWelt.js";
import { uebungsWelt } from "../../ansicht/inverse/strategieWelt.js";
import { zufallsZustand } from "./_kreuzWelt.js";
import { zufallsWelt, SAETZE, SATZ_NAMEN, realWoche, realWinterzeit, realSommerzeit } from "./_kreuzTirage.js";
import { schichtSegment } from "../../kern/index.js";
import { zustand09, mandat09 } from "./_kapitel09.js";
// PAIE (V2-RECETTE 19.12, ordre COORD) : git grep n'ouvre JAMAIS un fichier de paie — tout chemin contenant « lohn » (casse ignorée :
// LohnAusgleichHinweis.jsx, app-audit-lohn-*) et les noms de PAIE_NAME sont exclus par pathspec, AVANT toute lecture.
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
import { execFileSync as __execFile } from "node:child_process";
const __OHNE_PAIE = [":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/woche.js", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/lohnPruefung.js", ":(exclude,glob)**/maLohnSicht.js", ":(exclude,icase,glob)**/lohn*", ":(exclude)src/modules/lohn", ":!src/lib/woche.js"];   // n°66 (C3 NP-1220) : + **/lohn*, src/modules/lohn, src/lib/woche.js (pathspec 12:06Z complète)

const N = 600;                                   // 200 tirages par calendrier
const TIRAGES = Array.from({ length: N }, (_, i) => ({ seed: i + 1, satz: SATZ_NAMEN[i % 3] }));
const REAL = { realWoche, realWinterzeit, realSommerzeit };

// ---------- les deux sens ----------
/** Le juge du jumeau inversé tel que l'app le branche aujourd'hui (realZustand) : R-B pour les personnes, repos de la maison. */
function zielZustand(zustand) {
  const z = hausZustand(zustand);
  return { ...z, pruefer: rbPruefer({ engagements: z.engagements, ressourcen: z.ressourcen, zuteilungen: z.bestehend || [], quellen: z.quellen, regeln: z.regeln }) };
}
const sucheHeute = (m, z) => zielSuche(m, zielZustand(z));
const mandatAlle = (z) => ({ id: "kreuz", ziel: { neue: z.engagements.map((e) => e.engagementId) }, geschuetzt: [], hebel: ["intern", "miete"], robustheit: [],
  empfaenger: { entscheider: "Geschäftsführung" }, planFest: (z.bestehend || []).some((b) => z.engagements.some((e) => e.engagementId === b.engagementId)) });
const trou = (f) => (f.domaene === "personal" ? Array(f.anzahl || 1).fill(`person:${f.funktion}`) : f.typ === "fahrzeug" ? ["fahrzeug"] : []);

/** Le simulateur direct : par engagement, les trous de personnel et de véhicule, et le conducteur manquant à part. */
function direkt(welt) {
  const g = gesamtPruefen(welt);
  const je = new Map(g.jeEngagement.map((x) => [x.engagementId, {
    trous: x.luecken.flatMap(trou).sort(),
    fahrer: x.luecken.some((f) => f.domaene === "fahrzeug" && f.funktion === "fahrer"),
    minuten: x.minuten,
  }]));
  return { g, je };
}

/** La solution du direct IMPOSÉE au jumeau inversé : chaque affectation jugée par ses règles (passt + juge R-B + repos). */
function aufgezwungen(zustand, zuteilungen, bauen) {
  const z = bauen(zustand);
  const ruhe = z.regeln.ruheMinuten;
  const rIdx = new Map(z.ressourcen.map((r) => [r.id, r]));
  const je = new Map(), abgelehnt = [];
  const gehalten = [];
  for (const e of z.engagements) {
    const frei = slotsVon(e).map((s) => ({ s, rid: null }));
    for (const t of zuteilungen.filter((x) => x.engagementId === e.engagementId)) {
      const art = t.rolle === "fahrzeug" ? "fahrzeug" : "person";
      const i = frei.findIndex((f) => !f.rid && f.s.art === art && (art !== "person" || f.s.funktion === t.rolle));
      const r = rIdx.get(t.ressourceId);
      const pr = i >= 0 && r ? passt(r, frei[i].s, e, { pruefer: z.pruefer }) : { ok: false, grund: "kein_slot" };
      if (!pr.ok) { abgelehnt.push(`${e.engagementId}:${t.ressourceId}:${pr.grund}`); continue; }
      frei[i].rid = r.id;
      gehalten.push({ rid: r.id, typ: r.typ, seg: e.segment, eng: e.engagementId });
    }
    const trous = frei.filter((f) => !f.rid).map((f) => (f.s.art === "person" ? `person:${f.s.funktion}` : f.s.art)).sort();
    const fahrer = !trous.length && z.regeln.fahrerRegel === true && !fahrerDa(frei.map((f) => ({ s: f.s })), frei.map((f) => ({ r: rIdx.get(f.rid) })));
    je.set(e.engagementId, { trous, fahrer });
  }
  // une ressource × deux engagements : chevauchement, ou repos de la maison pour une personne
  for (let a = 0; a < gehalten.length; a += 1) for (let b = a + 1; b < gehalten.length; b += 1) {
    const x = gehalten[a], y = gehalten[b];
    if (x.rid !== y.rid || x.eng === y.eng) continue;
    const abst = Math.max(0, x.seg.von <= y.seg.von ? y.seg.von - x.seg.bis : x.seg.von - y.seg.bis);
    if (ueberlappt(x.seg, y.seg) || (x.typ === "person" && abst < ruhe)) abgelehnt.push(`${x.rid}:${x.eng}+${y.eng}:kollision`);
  }
  return { je, abgelehnt };
}

/** Sens ② sur un monde : écarts { annahme (affectations du direct refusées), luecken (trous différents), fahrer }. */
function sensDirektInvers(welt, bauen) {
  const d = direkt(welt);
  const imp = aufgezwungen(zustandAusWelt(welt), d.g.zuteilungen.filter((t) => !t.zweitfunktion && !String(t.ressourceId).startsWith("bett:")), bauen);
  const luecken = [], fahrer = [];
  for (const [id, x] of d.je) {
    const y = imp.je.get(id);
    if (JSON.stringify(x.trous) !== JSON.stringify(y.trous)) luecken.push(`${id}:${x.trous.join("+")}≠${y.trous.join("+")}`);
    if (!x.trous.length && x.fahrer !== y.fahrer) fahrer.push(`${id}:${x.fahrer ? "direkt" : "invers"}`);   // seul le conducteur diffère
  }
  return { annahme: imp.abgelehnt, luecken, fahrer };
}

/** Le monde direct réduit à une variante : ses engagements couverts, ses seules ressources, chacune liée à ses Baustellen. */
function weltDerVariante(welt, v) {
  const bs = new Map();
  const eng = new Map(welt.engagements.map((e) => [e.engagementId, e]));
  for (const t of v.zuteilungen) { const s = bs.get(t.ressourceId) || new Set(); s.add(eng.get(t.engagementId).baustelle); bs.set(t.ressourceId, s); }
  const w = JSON.parse(JSON.stringify(welt));
  w.engagements = w.engagements.filter((e) => v.abgedeckt.includes(e.engagementId));
  w.personal.ressourcen = w.personal.ressourcen.filter((r) => bs.has(r.id)).map((r) => ({ ...r, eigenschaften: { ...r.eigenschaften, baustellen: [...bs.get(r.id)] } }));
  if (w.fahrzeug) w.fahrzeug.fahrzeuge = w.fahrzeug.fahrzeuge.filter((f) => bs.has(f.id)).map((f) => ({ ...f, eigenschaften: { ...f.eigenschaften, zulaessigFuer: [...bs.get(f.id)] } }));
  return w;
}

/** Sens ③ sur un monde : écarts { nein (engagement annoncé, refusé par le direct, par domaine), minuten }. */
function sensInversDirekt(welt, suche) {
  const z = zustandAusWelt(welt);
  const r = suche(mandatAlle(z), z);
  const nein = [], minuten = [];
  let n = 0;
  for (const v of r.varianten) {
    if (!v.abgedeckt.length) continue;
    n += 1;
    const g = gesamtPruefen(weltDerVariante(welt, v));
    const blockiert = g.jeEngagement.filter((x) => x.blockiert.some((dom) => dom !== "bett"));
    for (const x of blockiert) nein.push(`${v.key}:${x.engagementId}:${x.luecken.map((f) => f.funktion || f.typ).join("+")}`);
    const m = g.jeEngagement.filter((x) => !x.blockiert.some((dom) => dom !== "bett")).reduce((s, x) => s + x.minuten.gefordert, 0);
    if (!blockiert.length && m !== v.volumen.minuten) minuten.push(`${v.key}:${m}≠${v.volumen.minuten}`);
  }
  return { varianten: n, nein, minuten };
}

const alleWelten = () => [
  ["kriseWelt (Übungswelt ch. 09)", kriseWelt()],
  ...Object.entries(REAL).map(([k, f]) => [k, f()]),
  ...TIRAGES.map(({ seed, satz }) => [`${satz}#${seed}`, zufallsWelt(seed, satz)]),
];
const sammeln = (f) => {
  const out = {};
  for (const [name, w] of alleWelten()) {
    const r = f(w);
    for (const [k, v] of Object.entries(r)) if (Array.isArray(v)) for (const x of v) (out[k] = out[k] || []).push(`${name}|${x}`);
  }
  return out;
};

// ---------- ① l'adaptateur ----------
describe("concept 8.1 · weltBruecke : Welt ⇄ zustand sans perte", () => {
  it("calendriers : 25.10 = nuit de 540 min, 29.03 = nuit de 420 min, décembre 480 (mêmes minutes sous UTC et Berlin)", () => {
    const d = (s) => s.bis - s.von;
    expect([d(SAETZE.dezember.N1), d(SAETZE.winterzeit.N1), d(SAETZE.sommerzeit.N1)]).toEqual([480, 540, 420]);
    expect(SAETZE.winterzeit.N1).toEqual(schichtSegment("2026-10-24", "22:00", "06:00"));
  });
  it(`Welt → zustand → Welt identique : Übungswelt ch. 09, 3 états réalistes, ${N} tirages`, () => {
    for (const [name, w] of alleWelten()) expect(weltAusZustand(zustandAusWelt(w)), name).toEqual(w);
  });
  it("zustand → Welt → zustand identique : Übungswelten 8.2 et 8.5, 400 mondes ziel du banc kreuz, et les zustand nés d'une Welt", () => {
    const SEG = schichtSegment("2026-12-14", "22:00", "06:00"), SEG2 = schichtSegment("2026-12-15", "22:00", "06:00"), SEG3 = schichtSegment("2026-12-15", "14:00", "21:00");
    const zs = [abwaegungsWelt().zustand, uebungsWelt("2026-12-19").zustand,
      ...Array.from({ length: 400 }, (_, i) => zufallsZustand(i + 1, { SEG, SEG2, SEG3 })), ...alleWelten().map(([, w]) => zustandAusWelt(w))];
    for (const z of zs) expect(zustandAusWelt(weltAusZustand(z))).toEqual(z);
  });
  it("même résultat après traduction : gesamtPruefen et zielSuche rendent la même chose avant et après l'aller-retour", () => {
    for (const [name, w] of alleWelten().slice(0, 60)) {
      expect(gesamtPruefen(weltAusZustand(zustandAusWelt(w))).summe, name).toEqual(gesamtPruefen(w).summe);
      const z = zustandAusWelt(w);
      const a = sucheHeute(mandatAlle(z), z), b = sucheHeute(mandatAlle(z), zustandAusWelt(weltAusZustand(z)));
      expect(b.varianten.map((v) => [v.key, v.abgedeckt, v.volumen.minuten]), name).toEqual(a.varianten.map((v) => [v.key, v.abgedeckt, v.volumen.minuten]));
    }
  });
  it("pur et sans effet : l'entrée n'est pas modifiée", () => {
    const w = realWoche(), avant = JSON.stringify(w);
    weltAusZustand(zustandAusWelt(w));
    expect(JSON.stringify(w)).toBe(avant);
  });
});

// ---------- ② direct → inversé ----------
describe("concept 8.1 · la solution du direct, imposée au jumeau inversé", () => {
  const heute = sammeln((w) => sensDirektInvers(w, zielZustand));
  const kreuz = sammeln((w) => sensDirektInvers(w, kreuzZustand));
  it.fails("ÉCART 2 (corrigé sous clé AUS par szenario/kreuzRichter.js) : aujourd'hui le jumeau inversé refuse un véhicule que le direct admet « zu bestätigen » (disponibilité non lue)", () => {
    expect(heute.annahme || []).toEqual([]);
  });
  it("corrigé : chaque affectation de personnel ou de véhicule du direct est admise par les règles du jumeau inversé", () => {
    expect(kreuz.annahme || []).toEqual([]);
  });
  it("corrigé : mêmes trous (personnel par fonction, véhicule), engagement par engagement — donc même couverture", () => {
    expect(kreuz.luecken || []).toEqual([]);
  });
  it("sans le correctif, les seuls trous différents viennent de l'écart 2 (véhicule à disponibilité non lue)", () => {
    const vNull = new Set((heute.annahme || []).map((x) => x.split(":").slice(0, 1).join(":")));
    expect((heute.luecken || []).filter((x) => !vNull.has(x.split(":")[0]))).toEqual([]);
  });
  it.fails("ÉCART 1 (corrigé sous clé AUS, regeln.fahrerRegel) : aujourd'hui le direct refuse une équipe sans permis valide, le jumeau inversé ne le sait pas", () => {
    expect(heute.fahrer || []).toEqual([]);
  });
  it("corrigé : même verdict sur le conducteur des deux côtés", () => {
    expect(kreuz.fahrer || []).toEqual([]);
  });
});

// ---------- ③ inversé → direct ----------
describe("concept 8.1 · la variante du jumeau inversé, rejouée dans le direct", () => {
  const heute = sammeln((w) => sensInversDirekt(w, sucheHeute));
  const kreuz = sammeln((w) => sensInversDirekt(w, zielSucheKreuz));
  const fahrer = (l) => (l || []).filter((x) => x.endsWith(":fahrer"));
  it("le banc juge réellement : plus de la moitié des mondes ont une variante non vide", () => {
    const mit = alleWelten().filter(([, w]) => sensInversDirekt(w, zielSucheKreuz).varianten > 0).length;
    expect(mit).toBeGreaterThan(N / 2);
  });
  it.fails("ÉCART 2 vu de ce côté : aujourd'hui le jumeau inversé propose des véhicules que le direct refuse (atelier, déjà pris ailleurs)", () => {
    expect((heute.nein || []).filter((x) => !x.endsWith(":fahrer"))).toEqual([]);
  });
  it.fails("ÉCART 1 vu de ce côté : aujourd'hui une variante peut partir sans conducteur", () => {
    expect(fahrer(heute.nein)).toEqual([]);
  });
  it("corrigé : avec zielSucheKreuz, toute variante annoncée est couverte par le direct (véhicule et conducteur compris)", () => {
    expect(kreuz.nein || []).toEqual([]);
  });
  it("corrigé : les minutes annoncées sont celles que le direct compte", () => {
    expect(kreuz.minuten || []).toEqual([]);
  });
  it("les règles communes sont nommées", () => {
    expect(KREUZ_REGELN).toContain("Führerschein im Team (R-C)");
  });
});

// ---------- clé AUS : rien ne change ----------

/** Empreinte de la sortie du jumeau inversé SANS la clé (ni fahrerRegel, ni kreuzRichter), sur 600 tirages + ch. 09 + 8.2. */
function abdruck() {
  const out = [];
  for (const [name, w] of alleWelten()) {
    const z = zustandAusWelt(w);
    out.push([name, sucheHeute(mandatAlle(z), z).varianten.map((v) => [v.key, v.abgedeckt, v.zuteilungen.map((t) => `${t.ressourceId}>${t.engagementId}`), v.volumen.minuten, v.zustand])]);
  }
  const r = zielSuche(mandat09(), zustand09());
  out.push(["ch09", r.varianten.map((v) => [v.key, v.kosten.summe, v.abgedeckt])]);
  const a = abwaegungsWelt();
  out.push(["8.2", zielSuche(a.mandat, a.zustand).varianten.map((v) => [v.key, v.abgedeckt, v.zuteilungen.map((t) => t.ressourceId)])]);
  return crypto.createHash("sha256").update(JSON.stringify(out)).digest("hex").slice(0, 16);
}
// Relevée sur ziel/suche.js et ziel/varianten.js d'origin/reprise/c2-integration-1219 (f9d48721f7), AVANT ce lot.
const ABDRUCK_VORHER = "f826907b256c5925";

describe("concept 8.1 · clé concept:v2_banc_croise_1219 AUS = sortie identique", () => {
  it("sans regeln.fahrerRegel, le jumeau inversé rend exactement la même chose qu'avant ce lot (empreinte de 600 tirages, ch. 09, 8.2)", () => {
    expect(abdruck()).toBe(ABDRUCK_VORHER);
  });
  it("aucun écran ni moteur n'importe weltBruecke.js ; kreuzRichter.js seulement par l'aiguillage hausSchalter.js ; seul kreuzRichter.js allume fahrerRegel", () => {
    const wurzel = path.resolve(__dirname, "../../../../..");
    const grep = (re) => { try { return execFileSync("git", ["grep", "--untracked", "-lE", re, "--", "src", ...__OHNE_PAIE], { cwd: wurzel, encoding: "utf8" }).trim().split("\n").filter((f) => f && !f.includes("/__tests__/")); } catch { return []; } };
    expect(grep("from \"[./a-z0-9]*weltBruecke(\\.js)?\"")).toEqual([]);
    // I37b : le seul importeur est l'aiguillage de clé (concept:v2_banc_croise_1219, AUS = zielSuche lui-même)
    expect(grep("from \"[./a-zA-Z0-9]*kreuzRichter(\\.js)?\"")).toEqual(["src/modules/v2/ansicht/haus/hausSchalter.js"]);
    expect(grep("fahrerRegel").sort()).toEqual(["src/modules/v2/szenario/kreuzRichter.js", "src/modules/v2/ziel/suche.js", "src/modules/v2/ziel/varianten.js"]);
    expect(fs.readFileSync(path.join(wurzel, "src/modules/v2/ziel/index.js"), "utf8")).not.toMatch(/weltBruecke|kreuzRichter/);
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les git grep de ce banc ne parcourent aucun fichier de paie", () => {
  it("git ls-files (suivis + non suivis) avec les mêmes pathspecs : des NOMS seulement, rien n'est ouvert", () => {
    const ls = (...spec) => __execFile("git", ["ls-files", "--cached", "--others", "--exclude-standard", "--", ...spec], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n").filter(Boolean);
    const istPaie = (f) => /lohn/i.test(f) || __PAIE_NAME.test(f);
    const gesucht = ls("src", ...__OHNE_PAIE);
    expect(gesucht.length).toBeGreaterThan(100);
    expect(gesucht.filter(istPaie)).toEqual([]);
    expect(ls("src").filter(istPaie).length).toBeGreaterThan(0);   // l'exclusion porte sur de VRAIS fichiers
    const alle = ls("src");   // la liste complète (des noms) ; aucun chemin de paie n'est nommé à git
    for (const f of ["src/lib/woche.js", "src/components/LohnAusgleichHinweis.jsx", "src/modules/zeitbefund/maLohnSicht.js"]) if (alle.includes(f)) expect(gesucht, f).not.toContain(f);
  });
});
