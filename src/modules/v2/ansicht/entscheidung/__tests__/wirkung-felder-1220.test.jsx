// V2 · ENTSCHEIDUNG ANLEGEN · C3 (20.12.2026, RESTE-CONCEPT 14-05, concept 14.1 « Variantes ») — banc des champs impact local /
// transversal / réserves. ① clé concept:v2_dossier_wirkung_felder_1220 AUS : même formulaire (HTML), même dossier (dossierBauen
// rend la même valeur, même avec des champs saisis) ; ② AN : trois champs par option, rangés dans `ergebnis` de la variante et portés par
// l'écriture EXISTANTE (zumSpeichern, pur : aucune nouvelle écriture) ; absent → « nicht gelesen » ; coût jamais inventé ;
// ③ règles d'écran. Calcul pur + renderToStaticMarkup, aucun serveur, aucune écriture appelée.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { ANLEGEN_SCHALTER } from "../schalter.js";
import { SPEICHER_SCHALTER, zumSpeichern } from "../../../dossier/speicher.js";
import { dossierBauen } from "../modell.js";
import { EntscheidungAnlegen } from "../EntscheidungAnlegen.jsx";
import { WirkungAnzeige } from "../WirkungFelder1220.jsx";
import { wirkungAn, wirkungErgebnis, wirkungLesen, kostenText, WIRKUNG_SCHALTER, MAX_FELD } from "../wirkungFelder1220.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const sichtbar = (t) => t.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
const karte = (...an) => (k) => an.includes(k);
const BASIS = [ANLEGEN_SCHALTER, SPEICHER_SCHALTER];
const DIENSTE = { rpc: async () => ({ fehler: true }), gesten: () => [], handeln: async () => ({ lief: false }), nein: async () => ({ lief: false }), lesung: async () => null, jetzt: () => 0, buero: () => true, bueroProfile: [] };
const FORM = { objekt: "Beispiel", optionen: [{ name: "A", geste: null, lokal: "Eine Schicht weniger", quer: "Zwei andere Einsätze betroffen", reserven: "Nur bei Zusage" }, { name: "B", geste: null }] };
const OPT = { stichtag: 29000000, verantwortlich: "Büro", anschluss: null, erlaubt: [] };

describe("① clé AUS : à l'octet", () => {
  it("wirkungAn : faux sans carte, « aus », autre valeur, carte qui lève", () => {
    expect(wirkungAn(() => undefined)).toBe(false);
    expect(wirkungAn(() => "aus")).toBe(false);
    expect(wirkungAn(() => "an")).toBe(false);
    expect(wirkungAn(() => { throw new Error("x"); })).toBe(false);
    expect(wirkungAn(karte(WIRKUNG_SCHALTER))).toBe(true);
  });
  it("formulaire : même HTML clé absente, hors clé, mêmes champs ; aucun champ d'impact", () => {
    const a = r(h(EntscheidungAnlegen, { dienste: DIENSTE, karte: karte(...BASIS) }));
    const b = r(h(EntscheidungAnlegen, { dienste: DIENSTE, karte: (k) => (k === WIRKUNG_SCHALTER ? "ja" : BASIS.includes(k)) }));
    expect(a.length).toBeGreaterThan(0); expect(b).toBe(a);
    expect(a).not.toMatch(/Lokale Auswirkung|Übergreifende Auswirkung|Vorbehalte|data-feld="lokal/);
  });
  it("dossierBauen : même valeur sans paramètre, avec wirkung:false et avec des champs saisis (rien n'est stocké)", () => {
    const sans = dossierBauen({ objekt: "Beispiel", optionen: [{ name: "A", geste: null }, { name: "B", geste: null }] }, OPT);
    const mit = dossierBauen(FORM, { ...OPT, wirkung: false });
    expect(sans.ok).toBe(true);
    expect(JSON.stringify(mit)).toBe(JSON.stringify(sans));
    expect(JSON.stringify(mit)).not.toMatch(/wirkungLokal|wirkungQuer|reserven|Eine Schicht/);
  });
});

describe("② clé AN : trois champs par option, rien d'inventé", () => {
  it("le formulaire porte les trois champs de chaque option (zone de texte, jamais une liste déroulante)", () => {
    const html = r(h(EntscheidungAnlegen, { dienste: DIENSTE, karte: karte(...BASIS, WIRKUNG_SCHALTER) }));
    for (const f of ["lokal", "quer", "reserven"]) for (const i of [0, 1]) expect(html).toContain(`data-feld="${f}-${i}"`);
    const t = sichtbar(html);
    expect(t).toMatch(/Lokale Auswirkung · Option 1/); expect(t).toMatch(/Übergreifende Auswirkung · Option 2/); expect(t).toMatch(/Vorbehalte · Option 1/);
    expect(html).not.toMatch(/<select/i);
  });
  it("dossierBauen AN : les textes saisis vont dans `ergebnis` de la variante ; mêmes identifiants qu'à AUS ; champs vides non stockés", () => {
    const aus = dossierBauen(FORM, OPT), an = dossierBauen(FORM, { ...OPT, wirkung: true });
    expect(an.ok).toBe(true);
    expect(an.dossier.id).toBe(aus.dossier.id);
    expect(an.dossier.varianten.map((v) => v.id)).toEqual(aus.dossier.varianten.map((v) => v.id));
    expect(an.dossier.varianten[0].ergebnis).toEqual({ wirkungLokal: "Eine Schicht weniger", wirkungQuer: "Zwei andere Einsätze betroffen", reserven: "Nur bei Zusage" });
    expect(an.dossier.varianten[1].ergebnis).toEqual({});
    expect(wirkungErgebnis({ lokal: "x".repeat(MAX_FELD + 50) }).wirkungLokal).toHaveLength(MAX_FELD);
    expect(wirkungErgebnis(null)).toEqual({});
  });
  it("l'écriture EXISTANTE (zumSpeichern, pur) porte les textes ; aucune nouvelle écriture, aucune clé refusée", () => {
    const an = dossierBauen(FORM, { ...OPT, wirkung: true });
    const z = zumSpeichern(an.dossier, an.gesten);
    expect(z.ok).toBe(true);
    expect(z.zeile.p_optionen[0].ergebnis.wirkungLokal).toBe("Eine Schicht weniger");
    expect(z.zeile.p_optionen[0].ergebnis.reserven).toBe("Nur bei Zusage");
    expect(Object.keys(z.zeile)).toEqual(["p_id", "p_objekt", "p_diagnose", "p_mandat", "p_optionen"]);   // la forme d'avant
  });
  it("lecture d'un dossier stocké : champ absent → « nicht gelesen » ; coût jamais inventé", () => {
    const stored = { optionen: [{ name: "A", ergebnis: { wirkungLokal: "Eine Schicht weniger" }, kosten: { wert: null, text: "nicht gemessen" } }, { name: "B" }] };
    const t = sichtbar(r(h(WirkungAnzeige, { d: stored })));
    expect(t).toMatch(/Lokale Auswirkung: Eine Schicht weniger/);
    expect(t).toMatch(/Übergreifende Auswirkung: nicht gelesen/);
    expect(t).toMatch(/Vorbehalte: nicht gelesen/);
    expect(t.match(/Kosten: nicht gemessen/g)).toHaveLength(2);
    expect(wirkungLesen(null).every((z) => z.text === null)).toBe(true);
    expect(kostenText({ kosten: { wert: 12 } })).toBe("Kosten: Preis nicht festgelegt");
    expect(sichtbar(r(h(WirkungAnzeige, { d: { optionen: [] } })))).toBe("");
    expect(sichtbar(r(h(WirkungAnzeige, { d: null })))).toBe("");
  });
});

describe("③ règles d'écran et aucune écriture", () => {
  const FICHIERS = ["wirkungFelder1220.js", "WirkungFelder1220.jsx"].map((f) => `src/modules/v2/ansicht/entscheidung/${f}`);
  it("pas de <select>, pas de px hors 1px, pas de lookbehind, pas d'appel d'écriture ni de réseau", () => {
    for (const f of FICHIERS) {
      const t = lies(f).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
      expect(t).not.toMatch(/<select/i);
      expect(t.replace(/\b1px\b/g, "")).not.toMatch(/\d\s?px\b/);
      expect(t).not.toMatch(/\(\?<[=!]/);
      expect(t).not.toMatch(/fetch\(|\.rpc\(|supabase|insert|upsert|appSupabase/);
    }
  });
  it("aucun mot de paie, de motif d'absence ou de montant dans les textes produits par les nouveaux fichiers", () => {
    const t = sichtbar(r(h(WirkungAnzeige, { d: { optionen: [{ name: "A" }] } })));
    expect(t).not.toMatch(/€|EUR|Lohn|Urlaub|Krank|Projekt/i);
  });
});
