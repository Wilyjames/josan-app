// ============================================================
//  PLAN SMART 12.11 · CH10 — L'ERFAHRUNG RELIÉE PARTOUT.
//
//  Fin du chantier : une leçon de banc liée à une Baustelle (par son client)
//  apparaît ① dans son Verbunden comme « gilt hier », ② dans la chaîne de fin
//  de chantier comme étape, ③ dans la bande de planification.
//
//  Ce banc joue la partie MODULE (src/modules/erfahrung, src/modules/ketten,
//  l'Akte). La partie src/lib (verbunden.js, ketten/repository.js) est un
//  PATCH remis à A.chef-lib avec son propre banc
//  (docs/smart-f4/PATCH-CH10-banc.test.js.txt) : ce banc-ci ne la suppose pas.
//  Monde inventé, aucun réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { lehreId, lehrenFuer } from "../../../lib/erfahrung/lehren.js";
import { ketteDefinition } from "../../../lib/ketten/kette.js";
import { BAUSTELLENENDE_KETTE } from "../../../lib/ketten/baustellenende.js";
import { erfahrungSaetze } from "../../../lib/smart/erfahrungSaetze.js";
import { lektionenFuerLage, baustellenDerWoche } from "../lageQuellen.js";
import {
  SMART_ERFAHRUNG_VERBUNDEN, erfahrungVerbundenAn, kundeDerBaustelle, lehreKontextFuerBaustelle,
  lehrenDerBaustelle, lektionSchritte, lektionSchritteFuerKontext, ketteMitLehren,
} from "../verbundenLehren.js";
import { SCHRITT_WORT, WIRKUNG_WORT } from "../../ketten/wortlaut.js";

const ROOT = resolve(__dirname, "../../../..");
const quelle = (p) => readFileSync(resolve(ROOT, p), "utf8");

const lehre = (text, geltung, extra = {}) => ({
  id: lehreId({ bereich: "ln", geltung, text }), text, bereich: "ln", geltung,
  aktion: "kontakt_unterschrift", quelle: { verlaufIds: ["v1", "v2"] },
  autor: "Teamleitung (erfunden)", autorRolle: "teamleiter", am: "2026-11-01T08:00:00.000Z", ...extra,
});
const HIER = lehre("Vor dem Start klären, wer unterschreibt.", { kunde: "Kunde A (erfunden)" });
const FREMD = lehre("Andere Firma: Nachtkontakt anrufen.", { kunde: "Kunde B (erfunden)" });
const OHNE_AKTION = lehre("Nur ein Hinweis.", { kunde: "Kunde A (erfunden)" }, { aktion: null });
const LEHREN = [HIER, FREMD, OHNE_AKTION];

const WOCHE = {
  tag: "2026-W46", monday: "2026-11-09",
  blocks: [{ titles: ["Baustelle A (erfunden)"], days: [{ kunde: "Kunde A (erfunden)", uhrzeit: "07:00" }], pers: [] }],
};
const WEEKS = [WOCHE];
const NAME = "Baustelle A (erfunden)";

describe("l'interrupteur smart.erfahrung_verbunden", () => {
  it("AUS par défaut", () => {
    expect(SMART_ERFAHRUNG_VERBUNDEN).toBe("smart.erfahrung_verbunden");
    expect(erfahrungVerbundenAn({})).toBe(false);
    expect(erfahrungVerbundenAn(null)).toBe(false);
    expect(erfahrungVerbundenAn({ [SMART_ERFAHRUNG_VERBUNDEN]: "an" })).toBe(false);
    expect(erfahrungVerbundenAn({ [SMART_ERFAHRUNG_VERBUNDEN]: "ein" })).toBe(true);
  });
});

describe("① Verbunden : la leçon du client du chantier « gilt hier »", () => {
  it("le client se lit dans le plan, jamais deviné", () => {
    expect(kundeDerBaustelle(WEEKS, NAME)).toBe("Kunde A (erfunden)");
    expect(kundeDerBaustelle(WEEKS, "Inconnue")).toBe(null);
    expect(kundeDerBaustelle(null, NAME)).toBe(null);
  });
  it("AUS : le contexte d'hier, octet pour octet ({ kunde: null })", () => {
    expect(lehreKontextFuerBaustelle({ weeks: WEEKS }, NAME, { an: false })).toEqual({ kunde: null });
  });
  it("EIN : la leçon du client vaut ici, celle d'un autre client sort", () => {
    const k = lehreKontextFuerBaustelle({ weeks: WEEKS }, NAME, { an: true });
    expect(k).toEqual({ kunde: "Kunde A (erfunden)" });
    const r = lehrenFuer({ lehren: LEHREN, bereich: "ln", kontext: k });
    expect(r.treffen.map((t) => t.lehre.id)).toEqual(expect.arrayContaining([HIER.id, OHNE_AKTION.id]));
    expect(r.treffen.map((t) => t.lehre.id)).not.toContain(FREMD.id);
    expect(r.unklar).toEqual([]);
  });
  it("AUS, au contraire, laisse les deux clients en « vielleicht einschlägig » (le défaut corrigé)", () => {
    const r = lehrenFuer({ lehren: LEHREN, bereich: "ln", kontext: lehreKontextFuerBaustelle({ weeks: WEEKS }, NAME, { an: false }) });
    expect(r.treffen).toEqual([]);
    expect(r.unklar.map((u) => u.lehre.id)).toContain(FREMD.id);
  });
});

describe("② la chaîne de fin de chantier : l'étape qu'une leçon exige", () => {
  const K = { kunde: "Kunde A (erfunden)" };
  it("EIN : une étape « lektion_beachten_ln » chez le LN-Management", () => {
    const s = lektionSchritte(LEHREN, K, { an: true });
    expect(s).toHaveLength(1);
    expect(s[0].code).toBe("lektion_beachten_ln");
    expect(s[0].traeger).toBe("lnb");
    expect(s[0].umkehrbar).toBe(true);
    expect(s[0].lehren.map((l) => l.id)).toEqual([HIER.id]);   // la leçon SANS action n'exige rien
    expect(s[0].aufgabe).toBe("Kontakt für die Unterschrift bestätigen");
  });
  it("AUS, leçon d'un autre client, ou magasin non lu : aucune étape", () => {
    expect(lektionSchritte(LEHREN, K, { an: false })).toEqual([]);
    expect(lektionSchritte([FREMD], K, { an: true })).toEqual([]);
    expect(lektionSchritte(null, K, { an: true })).toEqual([]);
  });
  it("la définition : six étapes EIN, la même instance AUS", () => {
    const mit = ketteMitLehren(BAUSTELLENENDE_KETTE, { lehren: LEHREN, kontext: K, bauen: ketteDefinition, an: true });
    expect(mit.schritte.map((s) => s.code)).toEqual([
      "ln_abschliessen", "material_zuruecknehmen", "unterkunft_beenden", "unterlagen_nachfordern",
      "abschluss_vorbereiten", "lektion_beachten_ln"]);
    expect(mit.kern).toBe("ln_abschliessen");
    expect(ketteMitLehren(BAUSTELLENENDE_KETTE, { lehren: LEHREN, kontext: K, bauen: ketteDefinition, an: false })).toBe(BAUSTELLENENDE_KETTE);
  });
  it("le contexte stocké porte le code, la tâche et les identifiants — jamais le texte de la leçon", () => {
    const ctx = lektionSchritteFuerKontext(LEHREN, K, { an: true });
    expect(ctx).toEqual([{ code: "lektion_beachten_ln", aufgabe: "Kontakt für die Unterschrift bestätigen", lehrenIds: [HIER.id] }]);
    expect(JSON.stringify(ctx)).not.toContain(HIER.text);
  });
  it("l'étape a ses mots (libellé et effet)", () => {
    expect(SCHRITT_WORT["kette.schritt.lektion_beachten"]).toBeTruthy();
    expect(WIRKUNG_WORT["kette.wirkung.lektion_beachten"]).toBeTruthy();
  });
  it("l'Akte pose les étapes dans le contexte de la fin de chantier (EIN seulement)", () => {
    const akte = quelle("src/modules/projekte/components/AkteAnsicht.jsx");
    expect(akte).toMatch(/kontext=\{endeKontext\}/);
    expect(akte).toMatch(/if \(!erfahrungAn\) return k;/);
    expect(akte).toMatch(/lektionSchritteFuerKontext\(/);
  });
  it("l'aperçu et la conduite de la chaîne lisent la définition AVEC le contexte", () => {
    expect(quelle("src/modules/ketten/components/ErsatzKetteHost.jsx")).toMatch(/vorschau\(\{ kette: ketteCode, drole, kontext:/);
    expect(quelle("src/modules/ketten/components/KetteSteuerung.jsx")).toMatch(/definitionVon\(kette\.kette, kette\.kontext\)/);
    expect(quelle("src/modules/ketten/steuerung.js")).toMatch(/definitionVon\(kette\.kette, kette\.kontext\)/);
  });
});

describe("③ la bande de planification dit la leçon du chantier", () => {
  it("plan : « Lektion gilt hier » avec le chantier et le client", () => {
    const lektionen = lektionenFuerLage(LEHREN, { baustellen: baustellenDerWoche(WOCHE) });
    const b = erfahrungSaetze(lektionen, { view: "plan", baustellen: [NAME] });
    expect(b.gelesen).toBe(true);
    const hier = b.saetze.find((s) => s.id === HIER.id);
    expect(hier).toBeTruthy();
    expect(hier.text).toBe("Lektion gilt hier");
    expect(hier.namen).toEqual(expect.arrayContaining([NAME, "Kunde A (erfunden)"]));
    expect(b.saetze.find((s) => s.id === FREMD.id)).toBeFalsy();
  });
  it("lehrenDerBaustelle : la même lecture, pour UN chantier", () => {
    const l = lehrenDerBaustelle(LEHREN, { weeks: WEEKS, name: NAME });
    expect(l.map((x) => x.id)).toEqual(expect.arrayContaining([HIER.id]));
    expect(l.map((x) => x.id)).not.toContain(FREMD.id);
    expect(lehrenDerBaustelle(null, { weeks: WEEKS, name: NAME })).toBe(null);
  });
});

describe("le Teamleiter écrit la leçon depuis l'Akte de son chantier", () => {
  it("la section Erfahrung de l'Akte, sous AUS, sous le client du chantier, trois domaines", () => {
    const akte = quelle("src/modules/projekte/components/AkteAnsicht.jsx");
    expect(akte).toMatch(/\{erfahrungAn && kasten && \(/);
    expect(akte).toMatch(/data-anker="akte\.erfahrung-schirm"/);
    expect(akte).toMatch(/<ErfahrungAbschnitt key=\{b\} bereich=\{b\} kontext=\{\{ kunde: kundeHier \}\}/);
  });
});

describe("le Prüfassistent cite les mois passés (V5 §7.5.6) — verrou de l'existant", () => {
  it("une cause revenue deux mois chez la même personne est citée, avec ses mois", async () => {
    const { pruefGedaechtnis } = await import("../../lohn/pruefassistent.js");
    const a = { name: "Person Eins (erfunden)", typ: "ist_fehlt" };
    const g = pruefGedaechtnis([{ monat: "2026-11", anomalien: [a] }, { monat: "2026-10", anomalien: [a] }, { monat: "2026-09", anomalien: [] }]);
    expect(g.gemessen).toBe(true);
    expect(g.monateGelesen).toBe(3);
    expect(g.wiederholt).toHaveLength(1);
    expect(g.wiederholt[0].monate).toEqual(["2026-11", "2026-10"]);
    expect(pruefGedaechtnis(null).gemessen).toBe(false);
  });
  it("l'écran porte le signe « Erfahrung » sur la mémoire", () => {
    expect(quelle("src/modules/lohn/components/PruefassistentPanel.jsx")).toMatch(/data-anker="lohn-pruef-gedaechtnis"[\s\S]{0,200}tt\("Erfahrung"\)/);
  });
});
