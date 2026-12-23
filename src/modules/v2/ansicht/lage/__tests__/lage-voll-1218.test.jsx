// ============================================================
//  V2 · LAGE COMPLÈTE (plan 1217, V2-TERRAIN LOT 3, 18.12) — concept 10.2 (maquette du poste de direction), 2.2, 6.1, 6.4–6.6, 13.1, 10.7.
//  ① modèle : liste bereit / fragil / blockiert + compteurs, mode Festgestellt / Prognose / Simulation, Umfang APRÈS le calcul,
//    ordre expliqué ; volet de décision ; 7 maillons (le 6 jamais lu) ; 69 Std. par Schicht, davon fällig ; indicateurs
//    (Basis Plan) ; frise ; mode expert.
//  ② recette R51 (280,5 / 211,5 → 69 Std., 75,4 %), R52 (dates, base, dernier maillon visibles), R55 (aucun zéro fictif).
//  ③ clé AUS (lage_voll absente, « aus », « AN »…) : V2LageKopf rend le haut de Lage d'hier ; lage AUS : rien.
//  ④ AN : rendu (marque, Kopie, trois modes, Simulation avec bandeau permanent, volet, Experte).
//  ⑤ gardes : hôte sans ligne ajoutée, Leitstand.jsx à l'octet ; pas d'écriture ; pas de <select>, pas de px hors 1px ; pas de paie.
//  Données INVENTÉES (A, B, X, Y).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
vi.mock("../../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { V2_LAGE_VOLL, lageVollAn } from "../schalter.js";
import { einsatzListe, entscheidung, kette7, offeneSchichten, kennzahlen, zeitleiste, experte, perimeterListe, SIMULATION_BAND } from "../modell.js";
import { kopieVerdikte, simulationVerdikte, KOPIE_JETZT } from "../kopie.js";
import { LageVollAnsicht } from "../V2LageVoll.jsx";
import { V2LageKopf } from "../../V2LageKopf.jsx";
import { V2_ECRAN_LAGE } from "../../schalter.js";
import { lageKopf } from "../../lageKopf.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "e3b8bcbfbb";   // reprise/v2-raccord-abdeckung-1218, départ du LOT 3
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
import { leitstandOhneErgaenzungen as ohneErgaenzungen } from "../../../__tests__/_leitstandErgaenzungen.js";   // arbitrage COORD 21:55 : UNE liste nommée des compléments permis de Leitstand.jsx (MZ-A, QUELLEN-L4, …) ; un complément inconnu reste et fait tomber la garde
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const KETTE = { glieder: [
  { nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 0 }, { nr: 5, gemessen: false }, { nr: 6, get gemessen() { throw new Error("Lohn gelesen"); } }, { nr: 7, gemessen: false },
] };
const QUELLE = () => ({ verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: "Mo 14.12.2026, 18:00", kopf: null, quellen: {} });

describe("① modèle", () => {
  it("Einsätze : blockiert puis fragil puis bereit, compteurs, ordre expliqué ; mêmes ids que la copie 17.2", () => {
    const v = kopieVerdikte();
    const l = einsatzListe(v, { jetzt: KOPIE_JETZT });
    expect(l.zaehler).toEqual({ blockiert: 1, fragil: 1, bereit: 0 });
    expect(l.gruppen.map((g) => g.key)).toEqual(["blockiert", "fragil", "bereit"]);
    expect(l.gruppen.flatMap((g) => g.eintraege.map((x) => x.id)).sort()).toEqual(v.map((x) => x.id).sort());
    expect(l.gruppen[0].eintraege[0].regel).toBe("größte Abweichung zum Ziel");
  });
  it("Festgestellt = commencé, Prognose = à venir ; Umfang filtre APRÈS le calcul", () => {
    const v = kopieVerdikte();
    expect(einsatzListe(v, { modus: "festgestellt", jetzt: KOPIE_JETZT }).gesamt).toBe(0);
    expect(einsatzListe(v, { modus: "prognose", jetzt: KOPIE_JETZT }).gesamt).toBe(2);
    expect(einsatzListe(v, { modus: "festgestellt", jetzt: KOPIE_JETZT + 600 }).gesamt).toBe(2);
    const nurB = einsatzListe(v, { jetzt: KOPIE_JETZT, baustelle: "B" });
    expect(nurB.gesamt).toBe(1);
    expect(perimeterListe(v)).toEqual(["A", "B"]);
    expect(v.length).toBe(2);
  });
  it("une urgence qui devient irréversible dans l'heure passe devant (6.5), la règle est dite", () => {
    const v = kopieVerdikte();
    const l = einsatzListe(v, { jetzt: KOPIE_JETZT + 4 * 60 - 30 });
    expect(l.gruppen.flatMap((g) => g.eintraege).every((x) => /unumkehrbar/.test(x.regel))).toBe(true);
  });
  it("volet de décision : site, plage, rôle en défaut, temps restant, titulaire « noch nicht benannt » (aucune source dans l'app)", () => {
    const b = kopieVerdikte().find((x) => x.baustelle === "B");
    const e = entscheidung(b, { jetzt: KOPIE_JETZT });
    expect(e).toMatchObject({ ort: "B", zeit: "Mo 14.12., 22–6 Uhr", rolle: "1 × SA", frist: "noch 4 Std. bis Schichtbeginn", zustaendig: "noch nicht benannt" });   // LAGE KLAR 23.12
    expect(entscheidung(b, { jetzt: KOPIE_JETZT + 300 }).frist).toBe("Schicht läuft");
    expect(entscheidung(b, { jetzt: KOPIE_JETZT + 2000 }).frist).toBe("Schicht vorbei");
    expect(entscheidung({ id: "x", zustand: "bereit" }, { jetzt: 1 }).frist).toBe("nicht gelesen");
    expect(entscheidung(null)).toBe(null);
  });
  it("7 maillons : valeur ou « nicht gemessen » ; le 6 n'est JAMAIS lu ; maillon 2 : postes ouverts et équipes complètes", () => {
    const g = kette7(KETTE, kopieVerdikte());
    expect(g.map((x) => x.wert)).toEqual(["280,5 Std.", "280,5 Std.", "211,5 Std.", "0 Std.", "nicht gemessen", "nicht gelesen", "nicht gemessen"]);
    expect(g[1].zusatz).toBe("Posten offen: 1 · Teams vollständig: 1 von 2");
    expect(g[5].zusatz).toBe("kein Lohn im Zwilling");
    expect(kette7(null).every((x) => x.wert === "nicht gemessen" || x.wert === "nicht gelesen")).toBe(true);
  });
  it("69 Std. par Schicht : offen, überfällig (jour passé sans réponse), davon fällig ; non lu → « nicht gelesen », jamais 0", () => {
    const e = [
      { sid: "a", iso: "2026-12-14", stunden: 8, baustelle: "A", geplant: true, stufen: { 3: false } },
      { sid: "b", iso: "2026-12-16", stunden: 8, baustelle: "B", geplant: true, stufen: { 3: true } },
      { sid: "c", iso: "2026-12-17", stunden: 4, baustelle: "B", geplant: true, stufen: { 3: false } },
      { sid: "d", iso: "2026-12-15", stunden: 8, baustelle: "A", geplant: true, stufen: { 3: true } },
    ];
    const o = offeneSchichten(e, { heute: "2026-12-16" });
    expect(o.offen.map((x) => [x.id, x.ueberfaellig])).toEqual([["a", true], ["c", false]]);
    expect(o.ueberfaellig).toBe(1);
    expect(o.faellig).toBe("50 %");
    expect(o.gesamt).toBe("57,1 %");
    expect(offeneSchichten(null)).toMatchObject({ gelesen: false, faellig: null });
  });
  it("indicateurs : Bedarfsdeckung « Basis Plan » ; sans temps : « nicht gemessen », jamais 0", () => {
    const k = kennzahlen(kopieVerdikte());
    expect(k.find((x) => x.key === "bedarf")).toMatchObject({ wert: "50 %", basis: "Basis Plan" });
    expect(k.find((x) => x.key === "bereitschaft").wert).toBe("0 %");
    expect(k.find((x) => x.key === "dokument").basis).toBe("0 von 2 Einsätzen bestimmbar");
    expect(kennzahlen([]).every((x) => x.wert === "nicht gemessen")).toBe(true);
  });
  it("frise : six horizons ; au-delà de la semaine lue : « nicht gelesen »", () => {
    const z = zeitleiste(kopieVerdikte(), { jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440 });
    expect(z.map((x) => x.key)).toEqual(["vergangen", "jetzt", "24h", "7t", "30t", "90t"]);
    expect(z.find((x) => x.key === "24h").anzahl).toBe(2);
    expect(z.find((x) => x.key === "30t")).toMatchObject({ gelesen: false, anzahl: null });
  });
  it("Simulation : la copie avec renfort fictif Y (2 fragiles, aucun bloqué) ; mode expert : version, règles, objets", () => {
    expect(einsatzListe(simulationVerdikte(), { modus: "simulation" }).zaehler).toEqual({ blockiert: 0, fragil: 2, bereit: 0 });
    const ex = experte({ verdikte: kopieVerdikte(), kopie: true });
    expect(ex.version).toMatch(/Kopie/);
    expect(ex.regeln).toContain("Lohn wird nicht gelesen und nicht freigegeben");
    expect(ex.objekte.length).toBe(2);
    expect(experte({ kopie: false, kopf: { rechnungsId: "r-1", von: "2026-12-14", bis: "2026-12-20", datum: "2026-12-16" } })).toMatchObject({ version: "Rechnung r-1", fenster: "2026-12-14 – 2026-12-20", stand: "2026-12-16" });
  });
});

describe("② recette R51, R52, R55", () => {
  it("R51 : 280,5 Std. planifiées, 211,5 confirmées → 69 Std. à examiner, 75,4 %", () => {
    const k = lageKopf(KETTE);
    expect(k.satz).toBe("69 Std. noch zu klären");
    expect(k.quote).toBe("75,4 %");
    const html = r(h(LageVollAnsicht, { quelle: QUELLE(), kette: KETTE }));
    expect(html).toContain("69 Std. noch zu klären");
    expect(html).toContain("75,4 %");
  });
  it("R52 : la date de la lecture, la base (Basis Plan) et le dernier maillon (Bilanz) sont visibles", () => {
    const html = r(h(LageVollAnsicht, { quelle: QUELLE(), kette: KETTE }));
    expect(html).toContain("Stand: Mo 14.12.2026, 18:00");
    expect(html).toContain("Basis Plan");
    expect(html).toMatch(/7 · Bilanz/);
  });
  it("R55 : planning non lu / semaine vide → aucun zéro fictif ; maillons non mesurés jamais 0", () => {
    const leer = r(h(LageVollAnsicht, { quelle: { ...QUELLE(), verdikte: [] }, kette: null, einsaetze: null }));
    expect(leer).toContain("Bestätigung nicht gemessen");
    expect(leer).toContain("davon fällig: <span data-v2l-faellig=\"\">nicht gelesen");
    expect((leer.match(/data-gemessen="nein"/g) || []).length).toBe(7);
    expect(leer).not.toMatch(/>0 Std\.</);
    expect(kennzahlen([]).map((x) => x.wert)).toEqual(["nicht gemessen", "nicht gemessen", "nicht gemessen"]);
  });
});

describe("③ clé AUS", () => {
  it("lage_voll AUS (toutes les valeurs) : V2LageKopf rend le haut de Lage d'hier ; lage AUS : rien", () => {
    for (const v of AUS_WERTE) {
      karte(v === undefined ? { [V2_ECRAN_LAGE]: "an" } : { [V2_ECRAN_LAGE]: "an", [V2_LAGE_VOLL]: v });
      expect(lageVollAn()).toBe(false);
      const html = r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }));
      expect(html).toContain('data-anker="v2.lage.kopf"');
      expect(html).not.toContain("v2.lage.voll");
    }
    karte({ [V2_LAGE_VOLL]: "an" });
    expect(r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }))).toBe("");
  });
});

describe("④ clé AN", () => {
  it("la Lage complète : marque, Kopie, trois modes, liste et volet, 7 maillons, frise, Experte ; aucun <select>", () => {
    karte({ [V2_ECRAN_LAGE]: "an", [V2_LAGE_VOLL]: "an" });
    const html = r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14", onGehZu: () => {} }));
    expect(html).toContain('data-anker="v2.lage.voll"');
    for (const t of ["neu · V2", "alle Daten erfunden", "Festgestellt", "Prognose", "Simulation", "Ausgewählte Entscheidung", "Kette der Stunde", "Zeitleiste", "Experte", "Schichten prüfen", "Offene Schichten", "Überfällige"]) expect(html, t).toContain(t);
    expect((html.match(/data-glied=/g) || []).length).toBe(7);
    expect(html).not.toMatch(/<select/);
  });
  it("Simulation : bandeau permanent « keine Änderungen am Einsatzplan »", () => {
    const html = r(h(LageVollAnsicht, { quelle: QUELLE(), kette: KETTE, startModus: "simulation" }));
    expect(html).toContain(SIMULATION_BAND);
    expect(html).toContain('data-modus="simulation"');
  });
});

describe("⑤ gardes", () => {
  const D = "src/modules/v2/ansicht/lage";
  const dateien = fs.readdirSync(path.join(WURZEL, D)).filter((f) => /^[^.].*\.(jsx?|mjs)$/.test(f)).map((f) => `${D}/${f}`);
  it("V2LageKopf.jsx : ligne existante complétée, aucune ligne ajoutée ; Leitstand.jsx à l'octet", () => {
    expect(lies("src/modules/v2/ansicht/V2LageKopf.jsx").split("\n").length).toBe(basis("src/modules/v2/ansicht/V2LageKopf.jsx").split("\n").length);
    expect(ohneErgaenzungen(lies("src/modules/zwillingRegler/leitstand/Leitstand.jsx"))).toBe(basis("src/modules/zwillingRegler/leitstand/Leitstand.jsx"));
  });
  it("aucune écriture, aucun envoi ; pas de paie ni supabase ; pas de <select>, pas de px hors 1px, pas de « h »", () => {
    for (const p of dateien) {
      const s = lies(p);
      expect(s, p).not.toMatch(/\b(sSet|sDel|\.rpc\(|\.insert\(|\.upsert\(|notif\w*\()/);
      expect(s, p).not.toMatch(/supabase|lohn\.js|\/lohn|lohnsaetze|AbwesenheitenView|vertretungQuelle|woche\.js/i);
      expect(s, p).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, ""), p).not.toMatch(/\d+(\.\d+)?px\b/);
      expect(s, p).not.toMatch(/\d\s?h\b["'` <]/);
    }
  });
});
