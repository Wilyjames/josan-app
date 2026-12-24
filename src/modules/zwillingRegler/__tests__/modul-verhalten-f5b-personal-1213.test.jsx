// ============================================================
//  Z1 · F5b (13.12.2026) — BANC DU GROUPE « PERSONAL » (clé zwilling:modul_verhalten_1213).
//  Bestätigungen, Urlaub, Stammdaten, Dokumente, Schulungen, PSA, Vorsorge : la règle (pure), AUS = rien rendu ni lu,
//  le montage sur une ligne existante, le nombre de lignes des hôtes = la base. Données INVENTÉES, aucune personne réelle,
//  aucune donnée de santé, aucun montant.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const GELESEN = { keys: [] };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (k, d) => { GELESEN.keys.push(k); return d; } };
});

import { nachweisBefund, nachweisZeilen, psaBefund, unterweisungBefund, bestaetigungBefund, urlaubBefund, stammBefund, schichtStunden } from "../verhalten/personalZwilling.js";
import PersonalZwilling, { StammZwilling, personalView, naechsteWoche } from "../verhalten/PersonalZwilling.jsx";
import { risikoBild } from "../verhalten/bestaetigungRisiko.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
}
const basisZeilen = (f) => execFileSync("git", ["show", `a0b5dde6bc:${f}`], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").length;
const VB = "src/modules/verwaltung/components/VerwaltungBereich.jsx";
const SD = "src/modules/stammdaten/StammdatenSchirm.jsx";
function mitClient(el) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, el));
}

beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; });

const HEUTE = "2026-12-14";
const A = { id: "m1", name: "Anna Beispiel", funktionen: ["100 SI"] };
const B = { id: "m2", name: "Bruno Muster", funktionen: ["100 SI"] };
const C = { id: "m3", name: "Clara Probe", funktionen: ["100 SI"] };
const s = (ma, datum, x = {}) => ({ maId: ma.id, name: ma.name, datum, funktion: "100 SI", von: "07:00", bis: "15:00", baustelle: "Baustelle Nord (erfunden)", ...x });
const typ = (id, kategorie, x = {}) => ({ id, name: `Typ ${id}`, kategorie, pflicht: true, ...x });
const dok = (id, ma, typId, ablaufAm, x = {}) => ({ id, mitarbeiterId: ma.id, typId, ablaufAm, pruefung: { status: "geprueft" }, createdAt: "2026-12-01T09:00:00Z", ...x });

describe("① Nachweise gegen den künftigen Plan (règle paramétrée : dokumente, psa, medizinisch, stamm)", () => {
  const typen = [typ("t-schein", "schein"), typ("t-med", "medizinisch", { name: "Untersuchung (erfunden)" }), typ("t-psa", "psa_quittung")];
  const doks = [dok("d1", A, "t-schein", "2026-12-20"), dok("d2", A, "t-med", "2026-12-18"), dok("d3", A, "t-psa", "2027-06-01"),
    dok("d4", B, "t-schein", "2027-06-01"), dok("d5", B, "t-med", "2027-06-01"), dok("d6", B, "t-psa", "2026-12-10")];
  const plan = [s(A, "2026-12-15"), s(A, "2026-12-22"), s(A, "2026-12-23"), s(B, "2026-12-16")];
  const daten = { mitarbeiter: [A, B], maDokumente: doks, dokumentTypen: typen, maFunktionen: {}, schichten: plan, heute: HEUTE };
  it("dokumente : un Schein qui expire AVANT une Schicht → rouge, à la première Schicht touchée ; le médical n'y est pas", () => {
    const b = nachweisBefund({ ...daten, art: "dokumente", maDokumente: doks.filter((d) => d.id !== "d6") });
    expect(b.zeilen).toHaveLength(1);
    expect(b.zeilen[0]).toMatchObject({ wer: "Anna Beispiel", was: "Typ t-schein", ton: "rot", klein: "2 Schichten" });
    expect(b.zeilen[0].grund).toBe("läuft ab am 20.12.2026 — Schicht Di 22.12.");
    expect(b.zahlen[0].n).toBe(2);
    expect(JSON.stringify(b)).not.toMatch(/Untersuchung/);
  });
  it("medizinisch : seulement « Vorsorge fällig am … » contre la Schicht — jamais le nom du type", () => {
    const b = nachweisBefund({ ...daten, art: "medizinisch" });
    expect(b.zeilen[0].grund).toBe("Vorsorge fällig am 18.12.2026 — Schicht Di 22.12.");
    expect(b.zeilen[0].was).toBe("Vorsorge");
    expect(JSON.stringify(b)).not.toMatch(/Untersuchung|t-med/);
  });
  it("psa : quittance périmée → rouge ; stock sous le minimum sans commande → rouge, commandé → orange", () => {
    const b = psaBefund({ ...daten, psaArtikel: [{ id: "a1", name: "Warnweste (erfunden)", bestand: 1, mindest: 5 }, { id: "a2", name: "Helm (erfunden)", bestand: 0, mindest: 2 }], psaBestellungen: [{ id: "b1", artikelId: "a2", menge: 4, status: "bestellt" }] });
    expect(b.zeilen[0]).toMatchObject({ wer: "Bruno Muster", ton: "rot" });
    expect(b.zeilen[0].grund).toMatch(/^abgelaufen seit 10\.12\./);
    const lager = b.zeilen.filter((z) => z.art === "lager");
    expect(lager.map((z) => [z.wer, z.ton])).toEqual([["Warnweste (erfunden)", "rot"], ["Helm (erfunden)", "orange"]]);
    expect(b.zahlen.map((z) => z.n)).toEqual([1, 2, 1]);
  });
  it("tout valable → calme ; un papier non contrôlé → orange « Kontrolle offen »", () => {
    const ruhig = nachweisBefund({ ...daten, art: "dokumente", maDokumente: doks.filter((d) => d.id !== "d6"), schichten: [s(B, "2026-12-16")] });
    expect(ruhig.ruhig).toBe(true);
    const z = nachweisZeilen({ ...daten, art: "dokumente", maDokumente: [dok("d9", B, "t-schein", "2027-06-01", { pruefung: { status: "unklar" } })], schichten: [s(B, "2026-12-16")] });
    expect(z[0].ton).toBe("orange");
  });
});

describe("② Unterweisungen : validité enregistrée contre la date de la Schicht", () => {
  it("expirée avant une Schicht → orange, à renouveler (23.12 : aucune Sperre n'y tient) ; aucune → orange ; le manque d'un thème est lu chez les collègues", () => {
    const b = unterweisungBefund({ mitarbeiter: [A, B, C], heute: HEUTE,
      schulungen: [{ id: "u1", mitarbeiterId: "m1", thema: "Sicherheitsunterweisung (erfunden)", datum: "2025-12-19", ablaufAm: "2026-12-19" }, { id: "u2", mitarbeiterId: "m2", thema: "Sicherheitsunterweisung (erfunden)", datum: "2026-06-01", ablaufAm: "2027-06-01" }],
      schichten: [s(A, "2026-12-15"), s(A, "2026-12-21"), s(B, "2026-12-16"), s(C, "2026-12-17")] });
    expect(b.zeilen[0]).toMatchObject({ wer: "Anna Beispiel", ton: "orange", grund: "gilt nur bis 19.12.2026 — Schicht Mo 21.12." });
    expect(b.zeilen[0].warum[0]).toContain("Gesperrt ist die Person dadurch nicht");
    expect(b.zeilen[1]).toMatchObject({ wer: "Clara Probe", ton: "orange" });
    expect(b.zahlen.map((z) => z.n)).toEqual([1, 1, 1]);
    expect(b.sub).toMatch(/Liste der Pflicht-Themen ist in der App nicht eingetragen/);
    expect(b.zeilen[1].warum[1]).toMatch(/^Kollegen mit .+ haben: Sicherheitsunterweisung \(erfunden\) \(2 von 2\)\.$/);   // N6 24.12 : gelesen aus den Akten der Kollegen
  });
  it("une Gruppenunterweisung sans fin vaut pour chacun → calme", () => {
    const b = unterweisungBefund({ mitarbeiter: [A], heute: HEUTE, schulungen: [{ id: "g", thema: "Gruppe (erfunden)", datum: "2026-01-01" }], schichten: [s(A, "2026-12-15")] });
    expect(b.ruhig).toBe(true);
  });
});

describe("③ Bestätigungen : l'image du risque (risikoBild) relue, pas recopiée", () => {
  const z = (name, x = {}) => ({ name, offen: [], pendeln: [], geaendert: [], abgelehnt: [], erinnerungen: [], ...x });
  it("refus → rouge en tête, « hält nicht » ; sans risque → calme", () => {
    const bild = risikoBild({ zeilen: [z("Bruno Muster", { offen: [{ id: "e2", tag: 3 }] }), z("Anna Beispiel", { abgelehnt: [{ id: "e1", tag: 1, baustelle: "Nord (erfunden)" }] })], conf2: {}, monday: HEUTE, jetzt: new Date("2026-12-10T10:00:00Z") });
    const oeffnen = vi.fn();
    const b = bestaetigungBefund({ bild, monday: HEUTE, oeffnen });
    expect(b.titel).toBe("1 Schicht hält bis Montag voraussichtlich nicht");
    expect(b.zeilen[0]).toMatchObject({ wer: "Anna Beispiel", ton: "rot", tag: "Di 15.12." });
    expect(b.aktion.text).toBe("Akte Anna Beispiel öffnen");
    b.aktion.los(); expect(oeffnen).toHaveBeenCalled();
    const ruhig = bestaetigungBefund({ bild: risikoBild({ zeilen: [], conf2: {}, monday: HEUTE }), monday: HEUTE });
    expect(ruhig.ruhig).toBe(true);
  });
  it("la semaine jugée : le prochain lundi du plan", () => {
    const w = naechsteWoche([{ monday: "2026-12-07", tag: "a" }, { monday: "2026-12-21", tag: "c" }, { monday: "2026-12-14", tag: "b" }], "2026-12-15");
    expect(w.tag).toBe("c");
  });
});

describe("④ Urlaub : à chaque Antrag, Schichten et heures, couverture, options", () => {
  const ant = (x = {}) => ({ id: "a1", typ: "urlaub", maId: "m1", name: "Anna Beispiel", von: "2026-12-21", bis: "2026-12-23", status: "beantragt", ...x });
  it("Schichten sans remplaçant → rouge et l'option le dit ; heures comptées ; Urlaub accordé = pas remplaçant", () => {
    const b = urlaubBefund({ heute: HEUTE, mitarbeiter: [A, B, C], antraege: [ant(), { id: "g", typ: "urlaub", maId: "m3", von: "2026-12-22", bis: "2026-12-22", status: "genehmigt" }],
      schichten: [s(A, "2026-12-21"), s(A, "2026-12-22"), s(B, "2026-12-21"), s(B, "2026-12-22")] });
    expect(b.zeilen[0]).toMatchObject({ wer: "Anna Beispiel", klein: "2 Schichten · 16 Std.", ton: "rot" });
    expect(b.zeilen[0].grund).toMatch(/^1 Schicht ohne Vertretung/);
    expect(b.zeilen[0].warum[0]).toMatch(/Mo 21\.12\..*1 mögliche Vertretung: Clara Probe/);
    expect(b.zeilen[0].warum[1]).toMatch(/Di 22\.12\..*keine Vertretung frei/);
    expect(b.zahlen.map((z) => z.n)).toEqual([1, 2, 1]);
  });
  it("aucune Schicht → « genehmigen ohne Planänderung » ; décidé ou passé → calme ; heures inconnues → « nicht gemessen »", () => {
    expect(urlaubBefund({ heute: HEUTE, mitarbeiter: [A], antraege: [ant()], schichten: [] }).zeilen[0].grund).toMatch(/ohne Planänderung/);
    expect(urlaubBefund({ heute: HEUTE, mitarbeiter: [A], antraege: [ant({ status: "genehmigt" }), ant({ von: "2026-12-01", bis: "2026-12-02" })], schichten: [] }).ruhig).toBe(true);
    expect(schichtStunden({ von: "", bis: "" })).toBe(null);
    expect(schichtStunden({ von: "22:00", bis: "06:00" })).toBe(8);
    expect(urlaubBefund({ heute: HEUTE, mitarbeiter: [A, B], antraege: [ant()], schichten: [s(A, "2026-12-21", { von: "" })] }).zeilen[0].klein).toMatch(/Stunden nicht gemessen/);
  });
});

describe("⑤ Stammdaten : Nachweise, Aufnahme d'un Eintritt, Schichten d'un Austritt", () => {
  it("un Eintritt avec une Schicht et des étapes ouvertes → rouge ; un Austritt dont une case porte encore la personne → neu zu besetzen", () => {
    const sd = { mitarbeiter: [{ id: "m4", name: "Dora Neu", eintritt: "2026-12-10" }], austritte: { m9: { name: "Emil Weg", datum: "2026-12-12" } } };
    const weeks = [{ tag: "KW51", monday: "2026-12-14", blocks: [{ titles: ["Nord (erfunden)", "Nord (erfunden)"], pers: [{ perDay: [null, { gemeldet: "Emil Weg", maId: "m9", funktion: "100 SI" }] }] }] }];
    const b = stammBefund({ sd, weeks, heute: HEUTE, schichten: [s({ id: "m4", name: "Dora Neu" }, "2026-12-16")], maDokumente: [], dokumentTypen: [], maFunktionen: {} });
    expect(b.zeilen[0]).toMatchObject({ wer: "Emil Weg", klein: "Austritt", ton: "rot", grund: "1 Schicht neu zu besetzen — erste Di 15.12." });
    const auf = b.zeilen.find((z) => z.art === "aufnahme");
    expect(auf).toMatchObject({ wer: "Dora Neu", ton: "rot" }); expect(auf.grund).toMatch(/erste Schicht Mi 16\.12\./);
    expect(b.zahlen.map((z) => z.n)).toEqual([0, 1, 1]);
  });
  it("rien → calme", () => {
    expect(stammBefund({ sd: { mitarbeiter: [] }, weeks: [], heute: HEUTE, schichten: [] }).ruhig).toBe(true);
  });
});

describe("⑥ AUS : rien rendu, rien lu ; AN : un panneau par vue ; montage sur des lignes existantes", () => {
  const vw = { maDokumente: [], dokumentTypen: [], maFunktionen: {}, schulungen: [], psaArtikel: [], psaBestellungen: [] };
  it("AUS (clé éteinte) : chaîne vide pour chaque vue et Stammdaten, aucune lecture", () => {
    for (const view of ["dokumente", "schulungen", "psakleidung", "medizinisch", "urlaubverw", "bestaetigungen", "kosten"])
      expect(mitClient(h(PersonalZwilling, { view, vw, med: true, weeks: [] })), view).toBe("");
    expect(mitClient(h(StammZwilling, { sd: { mitarbeiter: [] }, vw, weeks: [] }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
  });
  it("AN : chaque vue rend son panneau ; le médical seulement pour un profil qui le lit ; kosten : rien", () => {
    KARTE.an.add("zwilling:modul_verhalten_1213");
    expect(mitClient(h(PersonalZwilling, { view: "dokumente", vw, weeks: [], heute: HEUTE }))).toContain("Zwilling · Nachweise");
    expect(mitClient(h(PersonalZwilling, { view: "irgendwas", vw, weeks: [], heute: HEUTE }))).toContain("Zwilling · Nachweise");
    expect(mitClient(h(PersonalZwilling, { view: "schulungen", vw, weeks: [], heute: HEUTE }))).toContain("Zwilling · Unterweisungen");
    expect(mitClient(h(PersonalZwilling, { view: "psakleidung", vw, weeks: [], heute: HEUTE }))).toContain("Zwilling · PSA");
    expect(mitClient(h(PersonalZwilling, { view: "medizinisch", vw, med: true, weeks: [], heute: HEUTE }))).toContain("Zwilling · Vorsorge");
    expect(mitClient(h(PersonalZwilling, { view: "medizinisch", vw, med: false, weeks: [], heute: HEUTE }))).toBe("");
    expect(mitClient(h(PersonalZwilling, { view: "urlaubverw", vw, weeks: [], heute: HEUTE, antraege: [] }))).toContain("Kein Urlaubsantrag");
    expect(mitClient(h(PersonalZwilling, { view: "kosten", vw, weeks: [], heute: HEUTE }))).toBe("");
    expect(mitClient(h(StammZwilling, { sd: { mitarbeiter: [] }, vw, weeks: [], heute: HEUTE }))).toContain("Zwilling · Stammdaten");
    expect(personalView("dokumente")).toBe("dokumente");
  });
  it("montage : une ligne existante de la Personalakte et des Stammdaten ; nombre de lignes = la base", () => {
    aufBestehenderZeile(VB, "<PersonalZwilling view={view} vw={vw} mitarbeiter={ma} weeks={weeks} einstellungen={einstellungen} med={liestGesundheit(rolle)} akte={setAkteMaId} person={setSuchPerson} />");
    aufBestehenderZeile(VB, 'import PersonalZwilling from "../../zwillingRegler/verhalten/PersonalZwilling.jsx";');
    aufBestehenderZeile(SD, "<StammZwilling sd={sd} weeks={data.weeks} vw={vwFn} qualis={qualis}/>");
    aufBestehenderZeile(SD, 'import { StammZwilling } from "../zwillingRegler/verhalten/PersonalZwilling.jsx";');
    expect(lies(VB).split("\n").length).toBe(basisZeilen(VB));
    expect(lies(SD).split("\n").length).toBe(basisZeilen(SD));
  });
});
