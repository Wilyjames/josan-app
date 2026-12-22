// ============================================================
//  PLANSPIEL · KRISE · FINANZENDE (C2-KONZEPT, 22.12.2026, clé planspiel:krise_finanzende_1222, livrée AUS) — concept ch. 09.
//   ① la clé : lue « an » (true) seulement ; erreur : AUS ;
//   ② AUS : « Krise durchspielen » sans partie 9 (rien chargé) ;
//   ③ les niveaux = le catalogue RÉEL (lesen/pupitre.gen.json) : zuordnen joué Stufe 4 ; verfolgen et Zahlung plafonnés à la
//     Stufe 1 avec la raison écrite du catalogue ; Storno : aucun geste dans l'app → « nur gelesen » ;
//   ④ un registre INVENTÉ : seules les Rechnungen des Baustellen de la crise ; storniert, bezahlt, überfällig, offen, colonne vide
//     = « nicht gelesen » (règle du Planspiel, lesen/innen/finanzen.js) ; l'Ergebnis reste une Prognose tant que tout n'est pas
//     bezahlt ou storniert ; aucun montant ;
//   ⑤ « nicht gelesen » / refus : sans Baustellen, sans registre, sans la sicht « Finanzen » ;
//   ⑥ aucune écriture (l'entrée ressort identique) ; ⑦ la source : aucun <select>, aucun px sauf 1px, aucun supabase, aucun sSet.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GEN from "../../lesen/pupitre.gen.json";
import { standText, KRISE_FINANZENDE_SCHALTER, kriseFinanzendeAn, deckelVon, stufeFuer, SCHRITTE, finanzende } from "../kriseFinanzende1222.js";
import { KonzeptKrise } from "../KonzeptKrise1221.jsx";
import KriseFinanzende from "../KriseFinanzende1222.jsx";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const HEUTE = "2026-12-22";
const RECHTE = ["finanzen"];
// registre inventé (aucun vrai nom de client, aucun montant lu à l'écran)
const REG = () => ({ stand: "21.12.2026", rows: [
  { nr: "R-1", baustelle: "Nord", status: "Storniert", offen: "", ersatzNr: "R-1b", faellig: "2026-12-01" },
  { nr: "R-2", baustelle: "nord ", status: "", offen: "0", faellig: "2026-12-05" },
  { nr: "R-3", baustelle: "Nord", status: "", offen: "120", faellig: "2026-12-10" },
  { nr: "R-4", baustelle: "Süd", status: "", offen: "80", faellig: "2027-01-15" },
  { nr: "R-5", baustelle: "Süd", status: "", offen: "", faellig: "2027-01-20" },
  { nr: "R-9", baustelle: "Anderswo", status: "", offen: "50", faellig: "2026-12-01" },
] });
const lauf = (extra = {}) => finanzende({ rechnreg: REG(), baustellen: ["Nord", "Süd"], gen: GEN, rechte: RECHTE, heute: HEUTE, ...extra });

describe("① ② la clé", () => {
  it("lue « an » (true) seulement ; toute erreur : AUS", () => {
    expect(KRISE_FINANZENDE_SCHALTER).toBe("planspiel:krise_finanzende_1222");
    for (const v of [false, undefined, "an", "aus", 1]) expect(kriseFinanzendeAn((k) => (k === KRISE_FINANZENDE_SCHALTER ? v : false))).toBe(false);
    expect(kriseFinanzendeAn(() => { throw new Error("x"); })).toBe(false);
    expect(kriseFinanzendeAn((k) => k === KRISE_FINANZENDE_SCHALTER)).toBe(true);
  });
  it("② AUS (clé absente au banc) : la crise sans partie 9", () => {
    const html = renderToStaticMarkup(createElement(KonzeptKrise, { stand: null, heute: HEUTE, rolle: "chefin" }));
    expect(html).toContain("Krise durchspielen");
    expect(html).not.toContain("data-krise-finanzende-1222");
    expect(html).not.toContain("Bis zum Ergebnis");
  });
});

describe("③ les niveaux viennent du catalogue réel", () => {
  it("plafonds et raisons du catalogue : zuordnen 4 ; verfolgen 1 ; Zahlung 1 (« Fakt des Kontos ») ; Storno sans geste", () => {
    expect(deckelVon(GEN, "D2.ln.rechnungBestaetigen", "ln.rechnungBestaetigenMitPlan").deckel).toBe(4);
    expect(deckelVon(GEN, "D2.ln.zahlungseingang", "ln.zahlungseingangSetzen")).toEqual({ deckel: 1, grund: "Ob Geld eingegangen ist, ist ein Fakt des Kontos: nur wer es sieht, trägt es ein: höchstens Stufe 1" });
    expect(deckelVon(GEN, "D1.app.manuelleRechnung", "app.manuelleRechnungBezahltUmschalten")).toEqual({ deckel: 1, grund: "Wird über einen Zustand des offenen Fensters geschrieben: kein Schreibweg außerhalb: höchstens Stufe 1" });   // sans « (App.jsx: …) »
    expect(deckelVon(GEN, "gibt.es.nicht", "x")).toEqual({ deckel: null, grund: "nicht im Katalog" });
    const st = Object.fromEntries(SCHRITTE.map((s) => [s.key, stufeFuer(GEN, s)]));
    expect([st.zuordnen.wirksam, st.verfolgen.wirksam, st.storno.wirksam, st.zahlung.wirksam]).toEqual([4, 1, null, 1]);
    expect(st.zuordnen.stufeName).toBe("Allein mit Einspruch");
    expect(st.zuordnen.grund).toBe("");
    expect(st.zahlung.stufeName).toBe("Signal");
    expect(st.zahlung.grund).toMatch(/Fakt des Kontos/);
    expect(st.storno.stufeName).toBe("nur gelesen");
    for (const s of Object.values(st)) expect(s.gewuenscht).toBe(4);
  });
});

describe("④ un registre inventé, les Baustellen de la crise", () => {
  it("seulement Nord et Süd ; états par la règle du Planspiel ; aucun montant", () => {
    const r = lauf();
    expect(r.gelesen).toBe(true);
    expect(r.registerStand).toBe("21.12.2026");
    expect(r.rechnungen.map((x) => [x.nr, x.zustand])).toEqual([["R-1", "storniert"], ["R-2", "bezahlt"], ["R-3", "ueberfaellig"], ["R-4", "offen"], ["R-5", "unbekannt"]]);
    expect(r.rechnungen.find((x) => x.nr === "R-1").zustandText).toBe("storniert (Ersatz R-1b)");
    expect(r.summe).toEqual({ offen: 1, ueberfaellig: 1, bezahlt: 1, storniert: 1, gutschrift: 0, unbekannt: 1 });
    const b = Object.fromEntries(r.schritte.map((s) => [s.key, s.betroffen]));
    expect(b.zuordnen).toHaveLength(5);
    expect(b.verfolgen).toEqual(["R-3 (überfällig)"]);
    expect(b.storno).toEqual(["R-1 (storniert (Ersatz R-1b))"]);
    expect(b.zahlung).toEqual(["R-3 (überfällig)", "R-4 (offen)"]);
    expect(r.ergebnis).toBe("Ergebnis: 1 bezahlt, 1 offen, 1 überfällig, 1 storniert, 1 nicht gelesen. Bis alles bezahlt oder storniert ist, bleibt das Ergebnis eine Prognose.");
    expect(JSON.stringify(r)).not.toMatch(/R-9|Anderswo|€|\b120\b|\b80\b/);
  });
  it("tout bezahlt ou storniert : l'Ergebnis steht fest ; aucune Rechnung : dit", () => {
    const fertig = finanzende({ rechnreg: { stand: "x", rows: [{ nr: "A", baustelle: "Nord", offen: "0" }, { nr: "B", baustelle: "Nord", status: "storno" }] }, baustellen: ["Nord"], gen: GEN, rechte: RECHTE, heute: HEUTE });
    expect(fertig.ergebnis).toBe("Ergebnis: alle 2 Rechnungen sind bezahlt oder storniert — das Ergebnis steht fest.");
    const leer = lauf({ baustellen: ["Ost"] });
    expect(leer.rechnungen).toEqual([]);
    expect(leer.ergebnis).toMatch(/keine Rechnung zu diesen Baustellen/);
    expect(leer.schritte.find((s) => s.key === "zuordnen").leer).toMatch(/keine Rechnung zu den Baustellen der Krise/);
  });
});

describe("⑤ nicht gelesen, refus", () => {
  it("sans Baustellen, sans registre, sans la sicht « Finanzen » : dit, aucun chiffre", () => {
    expect(lauf({ baustellen: [] })).toEqual({ gelesen: false, grund: "Erst die Krise durchspielen: dann stehen hier die Rechnungen ihrer Baustellen." });
    expect(lauf({ rechnreg: null }).grund).toBe("Rechnungsausgang: nicht gelesen. Ohne gelesenes Register wird nichts durchgespielt.");
    expect(lauf({ rechte: ["plan"] }).grund).toBe("Rechnungen nur mit der Sicht „Finanzen“ (Rechte des Profils).");
    expect(lauf({ rechte: null }).gelesen).toBe(false);
  });
  it("le premier rendu de la partie 9 : le titre et le geste, rien de lu", () => {
    const html = renderToStaticMarkup(createElement(KriseFinanzende, { baustellen: ["Nord"], laden: () => new Promise(() => {}) }));
    expect(html).toContain("9 · Bis zum Ergebnis: Rechnung, Storno, Zahlung");
    expect(html).toContain('data-geste="krise-finanzende"');
    expect(html).toContain("Von allein abspielen");
  });
});

describe("l'écran parle simplement (recette C2-PLAN-ABNAHME)", () => {
  it("la date de lecture : TT.MM.JJJJ et l'heure de Berlin, été comme hiver", () => {
    expect(standText("2026-12-22T04:00:49.649Z")).toMatch(/^22\.12\.2026, 05:00 Uhr$/);
    expect(standText("2026-07-01T22:30:00Z")).toMatch(/^02\.07\.2026, 00:30 Uhr$/);
    expect([standText("2026-12-22"), standText("21.12.2026"), standText(""), standText(null), standText("2026-99-99Tx")]).toEqual(["22.12.2026", "21.12.2026", "nicht gelesen", "nicht gelesen", "nicht gelesen"]);
    expect(lauf({ rechnreg: { ...REG(), stand: "2026-12-22T04:00:49.649Z" } }).registerStand).toBe("22.12.2026, 05:00 Uhr");
  });
  it("un pas plafonné dit pourquoi en mots simples ; ni numéro de niveau ni mot technique à l'écran", () => {
    const st = Object.fromEntries(lauf().schritte.map((x) => [x.key, x]));
    expect(st.zuordnen.warum).toBe(""); expect(st.verfolgen.warum).toMatch(/nur ein Mensch/); expect(st.zahlung.warum).toMatch(/wer das Konto sieht/);
    for (const x of Object.values(st)) expect(`${x.wer} ${x.warum || ""}`).not.toMatch(/Stufe \d|Signal|Zustand des offenen Fensters|Schreibweg/);
    expect(lies("src/modules/planspiel1215/host/KriseFinanzende1222.jsx")).not.toMatch(/verlangt Stufe|s\.grund|s\.stufeName/);
  });
});

describe("⑥ ⑦ écriture et source", () => {
  it("⑥ aucune écriture : le registre ressort identique", () => {
    const reg = REG(); const avant = JSON.stringify(reg);
    finanzende({ rechnreg: reg, baustellen: ["Nord", "Süd"], gen: GEN, rechte: RECHTE, heute: HEUTE });
    expect(JSON.stringify(reg)).toBe(avant);
  });
  it("⑦ aucun <select>, aucun px sauf 1px, aucun supabase, aucun sSet", () => {
    for (const f of ["src/modules/planspiel1215/host/kriseFinanzende1222.js", "src/modules/planspiel1215/host/KriseFinanzende1222.jsx"]) {
      const t = lies(f);
      expect(t).not.toMatch(/<select|supabase|sSet\(|\.insert\(|\.upsert\(|\.update\(|\.delete\(/i);
      expect(t.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
    }
  });
});
