// ============================================================
//  C2-FRISTEN-STADT (lot I150i, compte 2, 19.12.2026) — « Fristen und Fragilität » sur les VRAIES échéances
//  (fristenEcht.js, clé concept:v2_fristen_echt_1219 AUS, fiche docs/schalter/concept-v2-fristen-echt-1219.md).
//  Source : public.zwilling_fakten.frist, telle que la RPC zwilling_fakten_lesen la rend à l'app, posée sur la porte
//  v2FaktenLesen (anschluss/signaleTor.js) comme le fait signale1216/anbindung.js. Faits INVENTÉS, au format de la RPC.
//  Scènes : ECHT (la vraie Frist à l'écran) · FEHLT (porte absente / illisible → « nicht gelesen », 0 data-v2-kopie)
//  · KOPIE forcée (echte_daten absente → l'écran rend sa copie : le contrôle ECHT est ROUGE) · AUS (clé absente / ≠ « an » :
//  porte jamais lue, même HTML qu'avant) · MA (rien lu, rien d'autrui) · graphe d'import sans paie. Jamais un fichier de paie ouvert.
//  À lancer sous TZ=UTC ET TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";
import { v2FaktenTorSetzen } from "../../../anschluss/signaleTor.js";
import { A61, faulImTor, text, kopieMarken } from "../../../../../__tests__/c2-echt-r-serie-1219/_buehne.jsx";
import { LOHN } from "../../../../../__tests__/c2-sans-kopie-1219/schluessel.js";
import { V2Fristen } from "../V2Fristen.jsx";
import { V2_FRISTEN_FRAGIL_1219 } from "../fristenHost.jsx";
import { V2_FRISTEN_ECHT_1219, GESCHUETZT_V2, MA_SATZ, NICHT_GELADEN, fristenEchtAn, fristenEchtBild } from "../fristenEcht.js";
import { KOPIE_SATZ } from "../../tranche172.js";

const ECHTE = "concept:v2_echte_daten_1217";
const W = path.resolve(__dirname, "../../../../../..");
const AN = { [V2_FRISTEN_FRAGIL_1219]: "an", [ECHTE]: "an", [V2_FRISTEN_ECHT_1219]: "an" };
const ALT = "nicht gelesen · Für echte Daten sind Fristen und Bruchpunkte noch nicht angeschlossen.";
// Faits au format de zwilling_fakten_lesen().fakten (20261219540000_zwilling_fakt_fuer_mich.sql). INVENTÉS.
const FAKTEN = [
  { id: "netz:schicht:4711", quelle: "netz", herkunft: "netz", regel: "schicht_unbestaetigt", objekt_art: "schicht", objekt_ref: "ma:anna-muster", titel: "Anna Muster · Schicht nicht bestätigt · Köln", daten: { betrag: 1234 }, frist: "2026-12-21", schwere: "orange", fuer_mich: true },
  { id: "ereignis:fz:7", quelle: "ereignis", herkunft: "fuhrpark", regel: "tuev_faellig", objekt_art: "fahrzeug", objekt_ref: "K-XY-12", titel: "TÜV K-XY-12", daten: {}, frist: "2026-12-18", schwere: "rot" },
  { id: "kompass:bs:9", quelle: "kompass", herkunft: "kompass", regel: "unterweisung", objekt_art: "baustelle", objekt_ref: "b-9", titel: "Baustelle Hauptbahnhof Düsseldorf", daten: {}, frist: "2026-12-19", schwere: "info" },
  { id: "assistent:x", quelle: "assistent", herkunft: "ln_pruefscore", regel: null, objekt_art: "ln", objekt_ref: "ln-1", titel: "LN prüfen", daten: {}, frist: null, schwere: "info" },
  { id: "lohn:1", quelle: "netz", herkunft: "netz", regel: "lohn_pruefung", objekt_art: "person", objekt_ref: "ma:bert", titel: "Bert Beispiel Lohn 2.345,00 €", daten: {}, frist: "2026-12-20", schwere: "rot" },
  { id: "abw:1", quelle: "netz", herkunft: "netz", regel: "abwesenheit_offen", objekt_art: "person", objekt_ref: "ma:carla", titel: "Carla Krankmeldung", daten: {}, frist: "2026-12-20", schwere: "rot" },
  { id: "krank:2", quelle: "ereignis", herkunft: "krank_melden", regel: "x", objekt_art: "person", objekt_ref: "ma:dora", titel: "Dora krank", daten: {}, frist: "2026-12-22", schwere: "rot" },
];
// JUMEAU-3, 24.12.2026 (ordre du Chef : rien d'anonymisé) : le titre et le lieu d'une décision NON protégée se lisent, comme dans « Mein Überblick ».
// Restent interdits : tout fait protégé (paie, absence, maladie), l'objet référencé (`ma:…`), l'id, et les montants des `daten`.
const VERBOTEN = /Bert|Carla|Dora|krank|Krank|Lohn|€|1234|2\.345|ma:/;
const ZEIGT = [/Anna Muster · Schicht nicht bestätigt · Köln/, /TÜV K-XY-12/, /Baustelle Hauptbahnhof Düsseldorf/];
// Le contrôle ECHT : ce que l'écran DOIT montrer sur ces faits, le 19.12.2026.
const MUSS = [/Fahrzeug · Ereignis · dringend ?Entscheidung bis 18\.12\.2026/, /seit 1 Tag abgelaufen/, /Baustelle · Kompass · Hinweis ?Entscheidung bis 19\.12\.2026/,
  /heute fällig/, /Schicht · Netz · bald ?Entscheidung bis 21\.12\.2026/, /noch 2 Tage/, /Offene Fakten ohne Frist: 1/, /Geschützte Fakten werden hier nicht gezeigt: 3/];
const fehlt = (t) => MUSS.filter((m) => !m.test(t)).map(String);
const ohneStil = (html) => html.replace(/<style[^]*?<\/style>/g, "");   // V2Stil nomme la classe .v2e-kopie dans sa feuille : seul le rendu compte
const KOPIE = (html) => { const x = ohneStil(html); return [...kopieMarken(x), ...[KOPIE_SATZ, "data-plan=", "Konzept 8.4", "v2e-kopie"].filter((m) => x.includes(m))]; };

let aufrufe = 0;
const OHNE = Symbol("porte non posée");
function tor(f) { aufrufe = 0; v2FaktenTorSetzen(f === OHNE ? null : () => { aufrufe += 1; if (f instanceof Error) throw f; return f; }); }
function szene({ k = AN, profil = "einsatzleiter", fakten = FAKTEN } = {}) {
  alsProfil(profil); schalterLeserSetzen(() => k); tor(fakten);
  const html = renderToStaticMarkup(h(V2Fristen));
  return { html, text: text(html) };
}
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-19T09:00:00Z")); });
afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); v2FaktenTorSetzen(null); rechteLeeren(); });

describe("C2-FRISTEN-STADT · Fristen réelles (zwilling_fakten.frist)", () => {
  it("porte A61 : faul est une fonction ; écran monté non vide", () => {
    expect(A61.faul).toBe("function"); expect(faulImTor()).toBe("function");
    const s = szene();
    expect(s.html).toContain('data-anker="v2.fristen"');
    expect(s.text.length).toBeGreaterThan(100);
  });

  it("ECHT : chaque Frist ouverte, la plus proche d'abord, en TT.MM.JJJJ et en jours ; Losgehen et Bruchpunkte « nicht gelesen » ; aucune copie", () => {
    const s = szene();
    expect(fehlt(s.text), s.text).toEqual([]);
    expect([...s.html.matchAll(/data-frist-echt="([^"]+)"/g)].map((m) => m[1])).toEqual(["2026-12-18", "2026-12-19", "2026-12-21"]);
    expect(s.text).toMatch(/Losgehen nicht gelesen Abfahrt und Vorlauf stehen nicht in der Quelle/);
    expect(s.text).toMatch(/Schwächster Punkt des Plans ?: nicht gelesen/);
    expect(KOPIE(s.html)).toEqual([]);
    expect(s.html.includes("data-v2-kopie")).toBe(false);
    expect(aufrufe).toBe(1);
  });

  it("ECHT : chaque décision dit ce qu'elle est et où ; ni montant, ni objet référencé ; paie et absences écartées", () => {
    const s = szene();
    for (const m of ZEIGT) expect(s.text).toMatch(m);
    expect(s.text).not.toMatch(VERBOTEN);
    expect(s.html).not.toMatch(VERBOTEN);
    expect(s.html).not.toContain("2026-12-20");    // les deux faits protégés (paie, absence) n'apparaissent pas
    expect(s.html).not.toContain("2026-12-22");    // herkunft « krank_melden » : écarté aussi
    expect(s.text).not.toMatch(/ Uhr| h\b|px/);
  });

  it("ECHT : le lieu vient de `daten.objekte` ; sans titre, la ligne d'avant ; un titre qui dit déjà le lieu ne le répète pas", () => {
    const b = fristenEchtBild({ profile: ["einsatzleiter"], heute: "2026-12-19", fakten: [
      { regel: "rechnung_fehlt", objekt_art: "baustelle", quelle: "kompass", schwere: "orange", frist: "2026-12-20", titel: "  Rechnung zur  Woche fehlt ", daten: { anzahl: 6, objekte: ["Probeheim Strecke", "Probeheim Strecke", "Testdorf", "Musterstadt"], betrag: 99 } },
      { regel: "x", objekt_art: "fahrzeug", quelle: "ereignis", schwere: "rot", frist: "2026-12-21", daten: { objekte: ["XX-UE 101"] } },
      { regel: "y", objekt_art: "baustelle", quelle: "netz", schwere: "info", frist: "2026-12-22", titel: "Plan fehlt · Testdorf", daten: { objekte: ["Testdorf"] } },
    ] });
    expect(b.zeilen.map((z) => [z.titel, z.wo])).toEqual([["Rechnung zur Woche fehlt", "Probeheim Strecke und 2 weitere"], ["", "XX-UE 101"], ["Plan fehlt · Testdorf", ""]]);
    expect(JSON.stringify(b)).not.toMatch(/99|anzahl/);
  });

  it("ECHT : file vide → « Keine offene Entscheidung mit Frist. » (lue, rien d'ouvert), toujours sans copie", () => {
    const s = szene({ fakten: [] });
    expect(s.text).toContain("Keine offene Entscheidung mit Frist.");
    expect(KOPIE(s.html)).toEqual([]);
  });

  it("FEHLT : porte non posée, qui lève, ou réponse illisible → « nicht gelesen », 0 data-v2-kopie, aucune Frist", () => {
    for (const f of [OHNE, new Error("nein"), "kaputt", { fakten: [] }, null]) {
      const s = szene({ fakten: f });
      expect(s.text, String(f)).toContain(`nicht gelesen · ${NICHT_GELADEN}`);
      expect(s.html.includes("data-v2-kopie")).toBe(false);
      expect(KOPIE(s.html)).toEqual([]);
      expect(s.html).not.toContain("data-frist-echt");
      expect(fehlt(s.text).length).toBe(MUSS.length);
    }
  });

  it("KOPIE forcée (echte_daten absente, clé Fristen-echt AN) → l'écran rend sa copie : le contrôle ECHT est ROUGE, la porte n'est pas lue", () => {
    const s = szene({ k: { [V2_FRISTEN_FRAGIL_1219]: "an", [V2_FRISTEN_ECHT_1219]: "an" } });
    expect(fristenEchtAn()).toBe(false);
    expect(fehlt(s.text).length).toBe(MUSS.length);
    expect(KOPIE(s.html).length).toBeGreaterThan(0);     // le détecteur de copie mord
    expect(s.html).not.toContain("data-frist-echt");
    expect(aufrufe).toBe(0);
  });

  it("AUS (clé absente, « aus », « AN », true) avec echte AN → la porte n'est jamais lue ; même HTML qu'avant (« nicht gelesen · … noch nicht angeschlossen. »)", () => {
    const vorher = szene({ k: { [V2_FRISTEN_FRAGIL_1219]: "an", [ECHTE]: "an" } }).html;
    expect(text(vorher)).toContain(ALT);
    expect(aufrufe).toBe(0);
    for (const v of ["aus", "AN", "ja", true]) {
      const s = szene({ k: { [V2_FRISTEN_FRAGIL_1219]: "an", [ECHTE]: "an", [V2_FRISTEN_ECHT_1219]: v } });
      expect(s.html, String(v)).toBe(vorher);
      expect(aufrufe).toBe(0);
    }
    // sans echte_daten, la clé ne change rien non plus : la copie d'hier, à l'octet
    const kopie = szene({ k: { [V2_FRISTEN_FRAGIL_1219]: "an" } }).html;
    expect(szene({ k: { [V2_FRISTEN_FRAGIL_1219]: "an", [V2_FRISTEN_ECHT_1219]: "an" } }).html).toBe(kopie);
    // aucun fichier de l'app n'importe le lecteur, sauf l'écran
    const imp = fs.readdirSync(path.join(W, "src/modules/v2/ansicht/fristen")).filter((n) => /\.jsx?$/.test(n) && fs.readFileSync(path.join(W, "src/modules/v2/ansicht/fristen", n), "utf8").includes("./fristenEcht.js"));
    expect(imp).toEqual(["V2Fristen.jsx"]);
  });

  it("MA (seul ou sans profil) : rien lu, rien d'autrui ; la phrase dit pourquoi", () => {
    for (const profil of ["mitarbeiter", ""]) {
      const s = szene({ profil });
      expect(aufrufe, profil).toBe(0);
      expect(s.html, profil).not.toContain("data-frist-echt");
      expect(s.text, profil).not.toMatch(/\d\d\.12\.2026/);
      expect(s.text, profil).toContain(MA_SATZ);
      expect(KOPIE(s.html)).toEqual([]);
    }
    expect(fristenEchtBild({ fakten: FAKTEN, profile: ["mitarbeiter"], heute: "2026-12-19" }).zeilen).toEqual([]);
    expect(fristenEchtBild({ fakten: FAKTEN, profile: ["mitarbeiter", "einsatzleiter"], heute: "2026-12-19" }).zeilen.length).toBe(3);
  });

  it("GESCHUETZT_V2 = la liste protégée de zwillingZustand/zustand.js (lue comme texte, non importée)", () => {
    const src = fs.readFileSync(path.join(W, "src/modules/zwillingZustand/zustand.js"), "utf8");
    const m = src.match(/export const GESCHUETZT = Object\.freeze\((\[[^\]]*\])\)/);
    expect(m).toBeTruthy();
    expect(JSON.parse(m[1])).toEqual([...GESCHUETZT_V2]);
  });

  it("graphe d'import du lecteur et de l'écran : aucun fichier de paie atteint (jamais ouvert), zustand.js non importé", () => {
    const gesehen = new Set(), lohn = [];
    const loesen = (von, spec) => {
      const b = path.resolve(path.dirname(von), spec);
      for (const k of [b, `${b}.js`, `${b}.jsx`, path.join(b, "index.js")]) if (fs.existsSync(k) && fs.statSync(k).isFile()) return k;
      return null;
    };
    const gehen = (f) => {
      const rel = path.relative(W, f).split(path.sep).join("/");
      if (gesehen.has(rel)) return;
      gesehen.add(rel);
      if (LOHN.test(rel)) { lohn.push(rel); return; }
      if (!/\.(m?js|jsx)$/.test(f)) return;
      for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:^|\n)\s*(?:import|export)[^"'\n;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const spec = m[1] || m[2];
        if (!spec || !spec.startsWith(".")) continue;
        const z = loesen(f, spec); if (z) gehen(z);
      }
    };
    gehen(path.join(W, "src/modules/v2/ansicht/fristen/fristenEcht.js"));
    gehen(path.join(W, "src/modules/v2/ansicht/fristen/V2Fristen.jsx"));
    expect(gesehen.size).toBeGreaterThan(5);
    expect(lohn).toEqual([]);
    expect([...gesehen].filter((x) => x.startsWith("src/modules/zwillingZustand/"))).toEqual([]);
  });
});
