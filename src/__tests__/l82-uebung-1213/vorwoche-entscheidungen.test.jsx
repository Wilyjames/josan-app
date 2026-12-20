// ============================================================
//  N2 · LIGNE 82 (13.12.2026) — « Übung mit der Vorwoche » : les DÉCISIONS réelles de la semaine close.
//   ① vorwocheEntscheidungen : fenêtre en jours de BERLIN, gestes reliés aux objets (gesteEreignis), jamais l'auteur,
//      le détail, le motif ; jamais paie, santé, personne ;
//   ② entscheidungsFragen : la réponse est le chiffre compté ; égalité en tête → pas de question ; libellés allemands ;
//   ③ vorwocheUebung : sans décisions, l'Übung d'hier à l'identique ; avec, les questions s'ajoutent ;
//   ④ l'écran : clé AUS → rien (aucune lecture) ; le rendu des questions, sans nom de personne ;
//   ⑤ rien n'est écrit ; le Leitstand n'embarque pas le module (chargé à la demande).
//  DONNÉES INVENTÉES. UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { vorwocheEntscheidungen, entscheidungsFragen } from "../../modules/zwillingRegler/uebung/vorwocheEntscheidungen.js";
import { vorwocheUebung } from "../../modules/zwillingRegler/uebung/vorwocheUebung.js";

const FENSTER = { montag: "2026-12-07", bis: "2026-12-13" };
const sch = (bi, d) => ({ weekTag: "07.12-13.12.26", bi, d });
const ev = (ts, domaene, aktion, ref, extra = {}) => ({ ts, domaene, aktion, ref, akteur: "Person Geheim", details: { grund: "privat" }, ...extra });
const LOG = [
  ev("2026-12-06T23:30:00.000Z", "planung", "schicht_geaendert", sch(0, 0)),          // lundi 07.12 00:30 à Berlin : dedans
  ev("2026-12-07T08:00:00.000Z", "planung", "schicht_geaendert", sch(0, 1)),
  ev("2026-12-08T08:00:00.000Z", "planung", "schicht_geaendert", sch(1, 1)),
  ev("2026-12-08T09:00:00.000Z", "planung", "aus_schicht_entfernt", sch(1, 1)),
  ev("2026-12-09T09:00:00.000Z", "durchfuehrung", "durchgefuehrt", { tag: "07.12-13.12.26", bi: 0, d: 2 }),
  ev("2026-12-10T09:00:00.000Z", "ln", "ln_pflicht_quittiert", "07.12-13.12.26|0|2"),
  ev("2026-12-13T23:30:00.000Z", "planung", "schicht_geaendert", sch(2, 0)),          // lundi 14.12 à Berlin : dehors
  ev("2026-12-06T22:30:00.000Z", "planung", "schicht_geaendert", sch(2, 1)),          // dimanche 06.12 23:30 à Berlin : dehors
  ev("2026-12-08T10:00:00.000Z", "lohn", "lohn_freigegeben", "x"),                    // paie : jamais
  ev("2026-12-08T10:00:00.000Z", "personalakte", "akte_geaendert", "x"),              // personne : jamais
  ev("2026-12-08T10:00:00.000Z", "planung", "krankmeldung_eingetragen", sch(0, 3)),   // santé : jamais
];

describe("① les décisions de la semaine close", () => {
  const e = vorwocheEntscheidungen(LOG, FENSTER);
  it("fenêtre en jours de Berlin, paie/personne/santé écartées", () => {
    expect(e).toHaveLength(6);
    expect(e.map((x) => x.domaene).sort()).toEqual(["durchfuehrung", "ln", "planung", "planung", "planung", "planung"]);
  });
  it("ni auteur, ni détail, ni motif ne sortent", () => {
    const s = JSON.stringify(e);
    expect(s).not.toMatch(/Person Geheim|privat|akteur|details|grund/);
    for (const x of e) expect(Object.keys(x).sort()).toEqual(["aktion", "domaene", "objekt_art", "objekt_ref", "ts"]);
  });
  it("sans fenêtre : rien", () => { expect(vorwocheEntscheidungen(LOG, null)).toEqual([]); });
});

describe("② les questions : la réponse est le chiffre compté", () => {
  const f = entscheidungsFragen(vorwocheEntscheidungen(LOG, FENSTER));
  const frage = (id) => f.find((x) => x.id === id);
  it("le Bereich qui a le plus décidé (Einsatzplanung, 4)", () => {
    const q = frage("entscheid_bereich");
    expect(q.richtig).toBe("b:planung");
    expect(q.optionen.map((o) => o.text)).toEqual(["Durchführung", "Einsatzplanung", "Leistungsnachweise"]);
    expect(q.erklaerung).toBe("Einsatzplanung 4 Entscheidungen · Durchführung 1 Entscheidung · Leistungsnachweise 1 Entscheidung.");
  });
  it("la décision la plus fréquente (« Schicht geändert », 3×), libellés allemands", () => {
    const q = frage("entscheid_aktion");
    expect(q.richtig).toBe("a:schicht_geaendert");
    expect(q.optionen.find((o) => o.key === q.richtig).text).toBe("Schicht geändert");
    expect(q.erklaerung).toMatch(/^Schicht geändert: 3×/);
  });
  it("les Schichten touchées : 4 objets distincts (planung 0|0, 0|1, 1|1 et Durchführung 0|2) → « 1 bis 5 »", () => {
    const q = frage("entscheid_schichten");
    expect(q.richtig).toBe("s1");
    expect(q.erklaerung).toBe("4 Schichten mit mindestens einer Entscheidung (laut Verlauf).");
  });
  it("égalité en tête : pas de question « le plus » ; rien de lu : aucune question", () => {
    const gleich = entscheidungsFragen([{ domaene: "ln", aktion: "x", objekt_art: "ln", objekt_ref: "a" }, { domaene: "planung", aktion: "y", objekt_art: "schicht", objekt_ref: "b" }]);
    expect(gleich.map((q) => q.id)).toEqual(["entscheid_schichten"]);
    expect(entscheidungsFragen([])).toEqual([]);
    expect(entscheidungsFragen(null)).toEqual([]);
  });
});

describe("③ l'Übung : hier à l'identique sans décisions", () => {
  const R = { kette: { glieder: [{ nr: 1, label: "Plan", gemessen: true, verlust: 10 }, { nr: 2, label: "Bestätigung", gemessen: true, verlust: 4 }], engpass: 1, basis: 100, ende: 40 }, bed: [] };
  it("sans second argument / tableau vide : les mêmes questions qu'hier", () => {
    const alt = vorwocheUebung(R);
    expect(alt.fragen.map((q) => q.id)).toEqual(["engpass", "ende"]);
    expect(vorwocheUebung(R, [])).toEqual(alt);
    expect(vorwocheUebung(R, null)).toEqual(alt);
    expect(vorwocheUebung(null)).toBeNull();
  });
  it("avec décisions : ajoutées après celles de la chaîne ; chaîne non mesurée : les décisions seules", () => {
    const f = entscheidungsFragen(vorwocheEntscheidungen(LOG, FENSTER));
    expect(vorwocheUebung(R, f).fragen.map((q) => q.id)).toEqual(["engpass", "ende", "entscheid_bereich", "entscheid_aktion", "entscheid_schichten"]);
    expect(vorwocheUebung(null, f).fragen).toHaveLength(3);
  });
});

describe("④ l'écran", () => {
  it("clé AUS : le Tor ne rend rien (aucune lecture n'est lancée)", async () => {
    const bf = await import("../../data/backendFlag.js"); bf._readFromFuerBank({});
    const { VorwocheUebungTor } = await import("../../modules/zwillingRegler/uebung/VorwocheUebung.jsx");
    expect(renderToStaticMarkup(createElement(VorwocheUebungTor, { daten: { weeks: [] }, faelle: [], heute: "2026-12-14" }))).toBe("");
  });
  it("le rendu des questions des décisions, sans nom de personne", async () => {
    const { default: V } = await import("../../modules/zwillingRegler/uebung/VorwocheUebung.jsx");
    const h = renderToStaticMarkup(createElement(V, { r: null, entscheidungen: entscheidungsFragen(vorwocheEntscheidungen(LOG, FENSTER)) }));
    expect(h).toContain("In welchem Bereich wurde in der Vorwoche am meisten entschieden?");
    expect(h).toContain("Welche Entscheidung kam in der Vorwoche am häufigsten vor?");
    expect(h).toContain("An wie vielen Schichten wurde in der Vorwoche etwas entschieden?");
    expect(h).not.toMatch(/Person Geheim|privat|<select|type="date"|undefined|NaN/);
  });
});

describe("⑤ rien n'est écrit, rien n'alourdit le Leitstand", () => {
  const lies = (...p) => fs.readFileSync(path.join(process.cwd(), ...p), "utf8");
  it("aucune écriture dans les modules de l'Übung", () => {
    for (const f of ["vorwocheEntscheidungen.js", "vorwocheUebung.js", "VorwocheUebung.jsx"]) {
      expect(lies("src", "modules", "zwillingRegler", "uebung", f)).not.toMatch(/\bsSet\(|logEreignis\(|\.upsert\(|\.insert\(|\.update\(|rpc\(/);
    }
  });
  it("vorwocheEntscheidungen.js et lib/verlauf.js : seulement par import() dans VorwocheUebung.jsx ; Leitstand.jsx ne les nomme pas", () => {
    const v = lies("src", "modules", "zwillingRegler", "uebung", "VorwocheUebung.jsx");
    expect(v).not.toMatch(/^import .*(vorwocheEntscheidungen|lib\/verlauf)/m);
    expect(v).toMatch(/import\("\.\/vorwocheEntscheidungen\.js"\)/);
    expect(lies("src", "modules", "zwillingRegler", "leitstand", "Leitstand.jsx")).not.toMatch(/vorwocheEntscheidungen|lib\/verlauf/);
    expect(lies("src", "modules", "zwillingRegler", "uebung", "vorwocheUebung.js")).not.toMatch(/^import .*(aktionen|bereiche|gesteObjekt|lib\/verlauf)/m);
  });
});
