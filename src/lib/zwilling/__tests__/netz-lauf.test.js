// ============================================================
//  BANC · NETZ 1c — UN PASSAGE DU MOTEUR (src/lib/zwilling/netzLauf.js) et son instantané (netzKern.gen.json).
//   ① la clé d'Anlass = kennungAus de l'app ;
//   ② le calendrier : un créneau dû dès son 1er jour ouvré (week-end et jours fériés sautés), jusqu'à sa fin ;
//   ③ les dossiers en cours : étape courante, fin, abgebrochen ignoré ;
//   ④ un passage : Glocke → proposition ; paie → rien ; un Ablauf par objet ; décisions non lues → rien ; dédoublonné ;
//   ⑤ l'instantané du registre = ce que le code donne (sinon : node scripts/netz-kern-generieren.mjs) ;
//   ⑥ le noyau se charge seul : imports fermés, aucune horloge, aucun réseau, aucun magasin, aucune paie ;
//   ⑦ les faits des groupes D2 : réunis, filtrés, rangés par groupe ; chaque fait à créer sert un lien.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { netzLauf, kalenderFaellig, dossierFakten, anlassKennung, ereignisseSammeln, NETZ_EREIGNIS_GRUPPEN, MAX_ZEILEN } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE, FEHLENDE_SIGNALE } from "../drahtVorschlaege.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";
import { kennungAus } from "../../../modules/tagesbericht/ablauf.js";
import { kernInhalt } from "../../../../scripts/netz-kern-generieren.mjs";

const ENT = Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e }));
const ABL = (ids) => ids.map((id) => ({ id, name: id, schritte: [{ nr: 1, funktion_id: "f", titel: `${id} 1`, frist_werktage: 1 }, { nr: 2, funktion_id: "f", titel: `${id} 2`, frist_werktage: 1 }] }));
const LAGE = (over = {}) => ({ heute: "2026-12-01", feiertage: [], funktionen: [{ id: "f", name: "f" }], aufgaben: [],
  ablaeufe: ABL(["arbeitsunfall", "abwesenheit_ersatz", "ust_bwa", "projekt_controlling", "tank_kontrolle", "monatsabschluss_lohn", "wochenplan_bestaetigung", "neue_baustelle", "sicherungsplan", "nichtkonformitaet", "unterweisung_schulung", "prozess_verbesserung", "audit_probe"]),
  entscheidungen: ENT, glocken: [], dossiers: [], ...over });
const lauf = (over) => netzLauf({ lage: LAGE(over), register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });

describe("① la clé d'Anlass", () => {
  it("identique à kennungAus de l'app", () => {
    for (const s of ["Arbeitsunfall Baustelle Süd", "AUDIT-TEST 28.11", "arbeitsunfall:u1", "Ä Ö Ü ß", "x", "  Großer   Auftrag  "]) expect(anlassKennung(s), s).toBe(kennungAus(s));
  });
});

describe("② le calendrier", () => {
  const k = (t, f) => kalenderFaellig(t, f).map((x) => `${x.kadenz}:${x.objekt}`);
  it("mardi 1er décembre : semaine 49 et mois de décembre dus ; trimestre et semestre aussi (créneaux déjà ouverts)", () => {
    expect(k("2026-12-01")).toEqual(["woechentlich:2026-W49", "monatlich:2026-12", "quartal:2026-Q4", "halbjaehrlich:2026-H2", "jaehrlich:2026"]);
  });
  it("le 1er janvier férié (vendredi) : rien de l'année neuve avant le lundi 4", () => {
    const frei = ["2027-01-01"];
    // le vendredi 1er janvier 2027 est encore dans la semaine ISO 53 de 2026 (ouverte le lundi 28.12) : seule elle est due
    expect(k("2027-01-01", frei)).toEqual(["woechentlich:2026-W53"]);
    expect(k("2027-01-02", frei)).toEqual(["woechentlich:2026-W53"]);
    expect(k("2027-01-04", frei)).toEqual(["woechentlich:2027-W01", "monatlich:2027-01", "quartal:2027-Q1", "halbjaehrlich:2027-H1", "jaehrlich:2027"]);
  });
  it("D4 : Führerschein en janvier et juillet (semestre), le 1er jour ouvré ; samedi 1er août → la semaine reste celle du lundi", () => {
    expect(k("2026-07-01")).toContain("halbjaehrlich:2026-H2");
    expect(k("2026-08-01")).toContain("woechentlich:2026-W31");
    expect(k("2026-08-01")).not.toContain("monatlich:2026-08");
    expect(k("2026-08-03")).toContain("monatlich:2026-08");
    expect(kalenderFaellig("pas une date")).toEqual([]);
  });
});

describe("③ les dossiers en cours", () => {
  it("étape courante → schritt ; tout fait → ende ; abgebrochen ou sans clé : ignoré", () => {
    const r = dossierFakten([
      { id: "funktion_folge:neue_baustelle:b1", modell: "neue_baustelle", anlass: "b1", schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen" }] },
      { id: "x", modell: "sicherungsplan", anlass: "b1", schritte: [{ nr: 1, stand: "erledigt" }] },
      { id: "y", modell: "nk", anlass: "n1", abgebrochen: true, schritte: [{ nr: 1, stand: "offen" }] },
      { id: "z", modell: "nk", anlass: "", schritte: [{ nr: 1, stand: "offen" }] },
    ]);
    expect(r.laufend).toEqual([{ ablauf: "neue_baustelle", anlass: "b1" }]);
    expect(r.fakten).toEqual([{ quelle: "schritt", typ: "neue_baustelle#2", objekt: "b1" }, { quelle: "ende", typ: "sicherungsplan", objekt: "b1" }]);
  });
});

describe("④ un passage", () => {
  it("une Glocke d'accident → proposer l'Ablauf, stufe 1 ; les cadences du 1er décembre → leurs Abläufe", () => {
    const r = lauf({ glocken: [{ typ: "arbeitsunfall", objekt: "u1" }] });
    expect(r.zeilen).toContainEqual({ tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: "arbeitsunfall:u1", quelle: "glocke:arbeitsunfall", draht_id: "S07", stufe: 1 });
    expect(r.zeilen).toContainEqual(expect.objectContaining({ tun: "starten", ablauf_id: "ust_bwa", anlass: "monatlich:2026-12", draht_id: "S48" }));
    expect(r.zeilen).toContainEqual(expect.objectContaining({ tun: "starten", ablauf_id: "wochenplan_bestaetigung", anlass: "woechentlich:2026-W49" }));
    for (const z of r.zeilen) expect(z.stufe).toBeLessThanOrEqual(1);
  });
  it("la paie ne produit aucune ligne (S47 Monatsabschluss Lohn, S05 Krank)", () => {
    const r = lauf({ glocken: [{ typ: "antrag_krank", objekt: "k1" }] });
    expect(r.zeilen.some((z) => ["S47", "S05", "S06", "S08", "S09"].includes(z.draht_id))).toBe(false);
    expect(r.zeilen.some((z) => z.ablauf_id === "monatsabschluss_lohn")).toBe(false);
  });
  it("un Ablauf par objet : déjà en cours pour cet objet → pas proposé ; sous-Ablauf proposé à l'étape ; sa fin renseigne l'étape", () => {
    const d = [{ id: "a", modell: "arbeitsunfall", anlass: "arbeitsunfall:u1", schritte: [{ nr: 1, stand: "offen" }] }];
    expect(lauf({ glocken: [{ typ: "arbeitsunfall", objekt: "u1" }], dossiers: d }).zeilen.some((z) => z.tun === "starten" && z.ablauf_id === "arbeitsunfall")).toBe(false);
    const nb = [{ id: "b", modell: "neue_baustelle", anlass: "b1", schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen" }] }];
    expect(lauf({ dossiers: nb }).zeilen).toContainEqual(expect.objectContaining({ tun: "starten", ablauf_id: "sicherungsplan", draht_id: "U01", anlass: "neue_baustelle#2:b1" }));
    const fin = [{ id: "c", modell: "sicherungsplan", anlass: "b1", schritte: [{ nr: 1, stand: "erledigt" }] }];
    expect(lauf({ dossiers: fin }).zeilen).toContainEqual(expect.objectContaining({ tun: "melden", ablauf_id: "neue_baustelle", nr: 2, draht_id: "U01" }));
  });
  it("décisions non lues → aucune ligne ; date absente → aucune ligne ; un lien « nein » ne propose rien", () => {
    expect(lauf({ entscheidungen: null }).zeilen).toEqual([]);
    expect(lauf({ heute: null }).zaehler.grund).toBe("ohne_tag");
    const nein = ENT.map((e) => (e.draht_id === "S07" ? { ...e, entscheidung: "nein" } : e));
    expect(lauf({ entscheidungen: nein, glocken: [{ typ: "arbeitsunfall", objekt: "u1" }] }).zeilen.some((z) => z.draht_id === "S07")).toBe(false);
  });
  it("la même Glocke deux fois → une ligne ; un type de Glocke illisible est ignoré ; plafond de volume", () => {
    const r = lauf({ glocken: [{ typ: "arbeitsunfall", objekt: "u1" }, { typ: "arbeitsunfall", objekt: "u1" }, { typ: "Böse; drop", objekt: "x" }] });
    expect(r.zeilen.filter((z) => z.anlass === "arbeitsunfall:u1" && z.tun === "starten")).toHaveLength(1);
    const viele = Array.from({ length: MAX_ZEILEN + 50 }, (_, i) => ({ typ: "arbeitsunfall", objekt: `u${i}` }));
    const g = lauf({ glocken: viele });
    expect(g.zeilen).toHaveLength(MAX_ZEILEN);
    expect(g.zaehler.gekappt).toBe(true);
  });
});

describe("⑤ l'instantané du registre", () => {
  it("netzKern.gen.json = ce que signalRegister() donne aujourd'hui", () => {
    const ist = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/netzKern.gen.json"), "utf8");
    expect(ist, "périmé : node scripts/netz-kern-generieren.mjs").toBe(kernInhalt());
  });
});

describe("⑥ le noyau se charge seul", () => {
  // M10 (04.12) lot T2 : netzLauf lit les listes fermées du lot dans drahtVorschlaege.js — lui-même du noyau, sans import (hier : verdrahtungKern seul)
  const KERN_DATEIEN = { "netzLauf.js": ["./verdrahtungKern.js", "./drahtVorschlaege.js"], "verdrahtungKern.js": ["./netzBasis.js"], "netzBasis.js": [], "drahtVorschlaege.js": [] };
  it("imports fermés : le noyau n'atteint ni React, ni Vite, ni le magasin, ni un module de paie", () => {
    for (const [f, erlaubt] of Object.entries(KERN_DATEIEN)) {
      const src = fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling", f), "utf8");
      const imp = [...src.matchAll(/^\s*(?:import|export)\s[^;]*?from\s+["']([^"']+)["']/gm)].map((m) => m[1]);
      expect(imp, f).toEqual(erlaubt);
      expect(src, f).not.toMatch(/import\(/);
      const code = src.replace(/\/\/.*$/gm, "");
      expect(code, f).not.toMatch(/Date\.now|new Date\(\)|fetch\(|supabase\.|localStorage|useState|Deno\./);
      expect(code, f).not.toMatch(/modules\/(lohn|urlaub|abwesenheit|zeitbefund)/);
    }
  });
});

describe("⑦ les faits des groupes D2", () => {
  it("réunis : groupe absent, éteint ou en erreur ignoré ; type hors de son groupe ou illisible écarté ; doublon une fois", () => {
    const r = ereignisseSammeln([
      { gruppe: "fuhrpark", data: [{ typ: "fuhrpark:wartung_faellig", objekt: "w1" }, { typ: "fuhrpark:wartung_faellig", objekt: "w1" },
        { typ: "rechnung:eingang", objekt: "x" }, { typ: "fuhrpark:bussgeld", objekt: "böse id" }, { typ: "Fuhrpark:X", objekt: "a" }] },
      { gruppe: "rechnung", data: null, error: true },
      { gruppe: "verwaltung", data: { aus: true } },
      { gruppe: "unbekannt", data: [{ typ: "unbekannt:x", objekt: "a" }] },
    ]);
    expect(r.ereignisse).toEqual([{ typ: "fuhrpark:wartung_faellig", objekt: "w1" }]);
    expect(r.zaehler).toEqual({ gruppen: 1, aus: 1, fehlt: 1, verworfen: 3 });
  });
  it("un passage : un fait d'Ereignis propose son lien ; un Ereignis inconnu ne propose rien", () => {
    const r = lauf({ ereignisse: [{ typ: "fuhrpark:wartung_faellig", objekt: "w1" }, { typ: "fuhrpark:nichts", objekt: "a" }],
      ablaeufe: ABL(["fahrzeug"]) });
    expect(r.zeilen).toEqual([expect.objectContaining({ tun: "starten", ablauf_id: "fahrzeug", anlass: "fuhrpark:wartung_faellig:w1",
      quelle: "ereignis:fuhrpark:wartung_faellig", draht_id: "S52", stufe: 1 })]);
    expect(r.zaehler.ereignisse).toBe(2);
  });
  it("chaque fait livré appartient à un groupe connu et sert un lien", () => {
    const vons = new Set(DRAHT_VORSCHLAEGE.map((d) => d.von));
    for (const f of FEHLENDE_SIGNALE.filter((x) => x.geliefert)) {
      expect(vons.has(f.von), f.von).toBe(true);
      expect(NETZ_EREIGNIS_GRUPPEN, f.von).toContain(f.von.split(":")[1]);
      expect(f.geliefert.schalter, f.von).toMatch(/^tagesbericht:netz_[a-z_]+$/);
      const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", fs.readdirSync(path.join(process.cwd(), "supabase/migrations"))
        .find((n) => n.startsWith(f.geliefert.migration))), "utf8");
      expect(mig, f.von).toContain(`'${f.von.slice("ereignis:".length)}'`);
      expect(mig, f.von).toContain(f.geliefert.schalter);
    }
  });
});

describe("⑧ G1 (M3 t25p) : une condition que le serveur ne peut pas juger ne propose rien", () => {
  const MIT = ABL(["mitarbeitergespraech", "urlaub_antrag", "fahrzeug_schaden"]);
  it("une antrag_neu (Urlaub compris) ne propose ni Gespräch ni Urlaub ; un Rückgabe-Protokoll ne propose pas de Schaden", () => {
    const r = lauf({ ablaeufe: MIT, glocken: [{ typ: "antrag_neu", objekt: "urlaub-ma-7-2026-12" }, { typ: "fz_protokoll", objekt: "p1" }] });
    expect(r.zeilen.filter((z) => !z.quelle.startsWith("kalender:"))).toEqual([]);   // seules les cadences du jour restent
    expect(r.zeilen.some((z) => ["S08", "S10", "S62"].includes(z.draht_id))).toBe(false);
  });
  it("témoin : sans la marque, la même Glocke proposerait l'entretien (la marque fait bien le travail)", () => {
    const ohneMarke = DRAHT_VORSCHLAEGE.map((d) => (d.id === "S10" ? { ...d, serverPruefbar: undefined } : d));
    const r = netzLauf({ lage: LAGE({ ablaeufe: MIT, glocken: [{ typ: "antrag_neu", objekt: "urlaub-ma-7-2026-12" }] }), register: KERN.register, vorschlaege: ohneMarke });
    expect(r.zeilen.some((z) => z.draht_id === "S10")).toBe(true);
  });
  it("seuls S08, S10 et S62 portent la marque ; G2 : aucun groupe « antrag »", () => {
    expect(DRAHT_VORSCHLAEGE.filter((d) => d.serverPruefbar === false).map((d) => d.id)).toEqual(["S05", "S08", "S09", "S10", "S62"]);   // M9 L5b (30.11) : S05 et S09 écoutent antrag_neu filtré par l'art, que la lage ne porte pas → G1 (hier : S08, S10, S62)
    expect(NETZ_EREIGNIS_GRUPPEN).not.toContain("antrag");
  });
});

describe("⑨ G5 (M3 t25p) : le titre des Aufgaben ne sert pas au passage serveur", () => {
  it("mêmes lignes avec titres, sans titres, et sans Aufgaben du tout", () => {
    const aufgaben = [{ id: "a1", funktion_id: "f", titel: "arbeitsunfall 1" }, { id: "a2", funktion_id: "f", titel: "ust_bwa 2" }];
    const over = { glocken: [{ typ: "arbeitsunfall", objekt: "u1" }], dossiers: [{ id: "b", modell: "neue_baustelle", anlass: "b1", schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen" }] }] };
    const mit = lauf({ ...over, aufgaben }).zeilen;
    expect(mit.length).toBeGreaterThan(3);
    expect(lauf({ ...over, aufgaben: aufgaben.map((a) => ({ id: a.id, funktion_id: a.funktion_id })) }).zeilen).toEqual(mit);
    expect(lauf({ ...over, aufgaben: [] }).zeilen).toEqual(mit);
  });
});
