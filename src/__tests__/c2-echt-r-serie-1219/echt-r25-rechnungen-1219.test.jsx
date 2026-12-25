// ============================================================
//  C2-ECHT-R-SERIE (I161) — R25 §18.2 « Facture multi-vacations puis avoir », sur les VRAIES tables (lecteur neuf
//  ansicht/rechnungen/rechnungenEcht.js, clé concept:v2_rechnungen_echt_1219 AUS, fiche docs/schalter/…-rechnungen-echt-1219.md).
//  Le client supabase est simulé (from().select()) avec des lignes au format des tables `rechnungen` / `rechnung_zuordnungen`
//  (20260717300000_p4_ln_re_tables.sql:143, :167). INVENTÉES. Scènes : ECHT (la vraie valeur à l'écran), FEHLT (table vide,
//  illisible → « nicht gelesen », 0 [data-v2-kopie]), KOPIE forcée (echte_daten absente → rien lu, contrôle rouge),
//  AUS (clé absente → client jamais appelé, rien rendu, aucun fichier de l'app n'importe le lecteur), Mitarbeiter (rien lu,
//  aucun montant), graphe d'import (aucun fichier de paie atteint ; un fichier de paie n'est jamais ouvert).
//  I161c : encaissements depuis le registre Rechnungsausgang (app_state `state:rechnreg`, format de
//  20260912160000_ln_und_rechnungen_prozesstabellen.sql:1476-1488 : nr, brutto, eingB, offen, status) — ECHT, FEHLT, double
//  encaissement, contre-épreuve sans doublon ; la table OBSOLÈTE rechnung_register_zeilen n'est jamais appelée.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { PAIE_NAME } from "../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12) : la liste complète, appliquée AVANT toute lecture
// PAIE (COORD 19.12) : git grep n'ouvre JAMAIS un fichier de paie (pathspec d'exclusion complet, insensible à la casse)
const OHNE_PAIE = [":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/lohn*/**", ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/woche.js", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/lohnPruefung.js", ":(exclude,glob)**/maLohnSicht.js", ":(exclude,icase)*lohn*", ":(exclude,icase,glob)**/*lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":(exclude)src/modules/lohn", ":!src/lib/woche.js"];   // n°66 (C3 NP-1220) : + pathspec 12:06Z (dossiers *lohn* au milieu du chemin, src/lib/woche.js)
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { alsProfil } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { A61, faulImTor, text, kopieMarken } from "./_buehne.jsx";
import { LOHN } from "../c2-sans-kopie-1219/schluessel.js";
import { rechnungenEchtLesen, V2_RECHNUNGEN_ECHT, KEIN_RECHT } from "../../modules/v2/ansicht/rechnungen/rechnungenEcht.js";
import { RechnungenEcht } from "../../modules/v2/ansicht/rechnungen/RechnungenEcht.jsx";

const ECHT = "concept:v2_echte_daten_1217";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); });
const B1 = "b-0001", B2 = "b-0002", B3 = "b-0003";
const TABELLEN = {
  rechnungen: [
    { id: "r1", nummer: "RE-1001", betrag: 1000, storno: false },            // 2 Baustellen confirmées + 1 Vorschlag non confirmé
    { id: "r2", nummer: "RE-1002", betrag: 600, storno: true },              // stornée → avoir entier
    { id: "r3", nummer: "GS-1003", betrag: -200, storno: false },            // avoir manuel sans facture d'origine
  ],
  rechnung_zuordnungen: [
    { rechnung_id: "r1", baustelle_id: B1, betrag_anteil: 600, bestaetigt_am: "2026-12-10T09:00:00Z" },
    { rechnung_id: "r1", baustelle_id: B2, betrag_anteil: 400, bestaetigt_am: "2026-12-10T09:00:00Z" },
    { rechnung_id: "r1", baustelle_id: B3, betrag_anteil: 100, bestaetigt_am: null },
    { rechnung_id: "r2", baustelle_id: B1, betrag_anteil: 600, bestaetigt_am: "2026-12-11T09:00:00Z" },
    { rechnung_id: "r3", baustelle_id: B2, betrag_anteil: 200, bestaetigt_am: "2026-12-12T09:00:00Z" },
  ],
};
// le registre Rechnungsausgang (INVENTÉ) : payée, stornée ET payée, payée deux fois (même numéro, casse/espaces), payée plus que
// facturée, sans montant encaissé
const REGISTER = { stand: "2026-12-18T07:00:00Z", rows: [
  { nr: "RE-1001", brutto: 1000, eingB: 1000, offen: 0, status: "bez." },
  { nr: "RE-1002", brutto: 600, eingB: 600, offen: 0, status: "Storniert" },
  { nr: "RE-1004", brutto: 500, eingB: 500, offen: 0, status: "bez." },
  { nr: "re-1004 ", brutto: 500, eingB: 500, offen: 0, status: "bez." },
  { nr: "RE-1005", brutto: 300, eingB: 350, offen: 0, status: "bez." },
  { nr: "RE-1006", brutto: 200, eingB: null, offen: 200, status: "offen" },
] };
const OHNE_DOPPEL = { stand: "2026-12-18T07:00:00Z", rows: [
  { nr: "RE-1001", brutto: 1000, eingB: 1000, offen: 0, status: "bez." },
  { nr: "RE-1004", brutto: 500, eingB: 200, offen: 300, status: "offen" },
] };
/** Le client de l'hôte, simulé : `daten[tabelle]` = lignes | "fehler" ; `daten.app_state[clé]` = valeur | "fehler" ; compte les appels. */
function client(daten) {
  const c = { aufrufe: [] };
  const antwort = (d) => (d === "fehler" ? { data: null, error: { message: "nein" } } : { data: d ?? null, error: null });
  c.from = (t) => ({ select: (sp) => {
    const q = { then: (ok, nein) => { c.aufrufe.push(`${t}(${sp})`); return Promise.resolve(antwort(daten[t])).then(ok, nein); } };   // appelé seulement si attendu
    q.eq = (k, v) => ({ maybeSingle: async () => {
      c.aufrufe.push(`${t}(${sp})[${k}=${v}]`);
      const tab = daten[t];
      if (tab === "fehler") return antwort("fehler");
      const w = tab && Object.prototype.hasOwnProperty.call(tab, v) ? tab[v] : undefined;
      return w === "fehler" ? antwort("fehler") : { data: w === undefined ? null : { value: w }, error: null };
    } });
    return q;
  } });
  return c;
}
const MIT_REGISTER = { ...TABELLEN, app_state: { "state:rechnreg": REGISTER } };
const REG_AUFRUF = "app_state(value)[key=state:rechnreg]";
const AN = { [V2_RECHNUNGEN_ECHT]: "an", [ECHT]: "an" };
async function szene(daten, { k = AN, profil = "chefin" } = {}) {
  alsProfil(profil); karte(k);
  const c = client(daten);
  const r = await rechnungenEchtLesen(c, { profil });
  const html = renderToStaticMarkup(h(RechnungenEcht, { r }));
  return { r, c, html, text: text(html) };
}
const MUSS = [/Rechnung RE-1001: berechnet 1\.000,00 € · Gutschrift 0,00 € · netto 1\.000,00 €/, /Rechnung RE-1002: berechnet 600,00 € · Gutschrift 600,00 € · netto 0,00 €/,
  /eine Baustelle · Rechnung RE-1001: netto 600,00 €/, /eine Baustelle · Rechnung RE-1001: netto 400,00 €/,   // I172f : jamais l'id brut (avant : Baustelle b-0001 / b-0002) /Gutschrift GS-1003 ohne bekannte Rechnung: nicht verrechnet\./,
  /Zahlungen: nicht gelesen \(Rechnungsausgang nicht gelesen\) · Erlös eingegangen: nicht gemessen/];
const ZAHLUNG_MUSS = [/Zahlungen \(Rechnungsausgang, Stand 2026-12-18\): eingegangen 2\.450,00 € brutto · offen 200,00 € · 5 Rechnungen · 1 ohne Zahlungsbetrag \(nicht gemessen\) · 3 Hinweise zum doppelten Zahlungseingang/,
  /Rechnung RE-1004: 2-mal als eingegangen geführt \(500,00 € \+ 500,00 €\): doppelter Zahlungseingang, zu prüfen; einmal gezählt\./,
  /Rechnung RE-1005: 350,00 € eingegangen, 300,00 € berechnet: 50,00 € zu viel, zu erstatten oder zu klären\./,
  /Rechnung RE-1002: storniert, aber 600,00 € eingegangen: doppelte Einnahme möglich, zu prüfen\./,
  /Rechnungsausgang: gelesen/];   // I172e : sources en allemand (avant : state:rechnreg)
const zfehlt = (t) => ZAHLUNG_MUSS.filter((m) => !m.test(t)).map(String);
const nieRegisterTabelle = (c) => expect(c.aufrufe.filter((a) => /rechnung_register_zeilen/.test(a))).toEqual([]);
const fehlt = (t) => MUSS.filter((m) => !m.test(t)).map(String);

describe("R25 · factures réelles (banc vert d'origine : src/modules/v2/messen/__tests__/nutzen-18-6.test.js)", () => {
  it("porte A61 : faul est une fonction ; écran monté non vide", async () => {
    expect(A61.faul).toBe("function"); expect(faulImTor()).toBe("function");
    expect((await szene(TABELLEN)).text.length).toBeGreaterThan(100);
  });
  it("ECHT : net après avoir, imputations CONFIRMÉES par Baustelle (le Vorschlag n'impute rien), avoir sans facture signalé, paiements « nicht gelesen »", async () => {
    const s = await szene(TABELLEN);
    expect(fehlt(s.text), s.text).toEqual([]);
    expect(s.text).not.toMatch(/b-0003/);
    expect(s.text).not.toMatch(/Erlös eingegangen: \d/);
    expect(kopieMarken(s.html)).toEqual([]);
    expect(s.c.aufrufe).toEqual(["rechnungen(id,nummer,betrag,storno)", "rechnung_zuordnungen(rechnung_id,baustelle_id,betrag_anteil,bestaetigt_am)", REG_AUFRUF]);
  });
  it("I161c ECHT : encaissements réels du registre, chaque double encaissement signalé et compté une fois ; jamais rechnung_register_zeilen", async () => {
    const s = await szene(MIT_REGISTER);
    expect(zfehlt(s.text), s.text).toEqual([]);
    expect(fehlt(s.text).filter((m) => !/Zahlungen/.test(m))).toEqual([]);
    expect(s.r.zahlungsHinweise.map((h) => h.code).sort()).toEqual(["MEHR_EINGEGANGEN_ALS_BERECHNET", "STORNIERT_UND_BEZAHLT", "ZAHLUNG_DOPPELT_EINGEGANGEN"]);
    expect(s.text).not.toMatch(/Zahlungen: nicht gelesen/);
    expect(kopieMarken(s.html)).toEqual([]);
    nieRegisterTabelle(s.c);
    expect(s.c.aufrufe).toContain(REG_AUFRUF);
  });
  it("I161c FEHLT : registre absent, illisible, sans ligne ou JSON cassé → « Zahlungen: nicht gelesen », aucun encaissement chiffré", async () => {
    for (const app_state of [undefined, "fehler", { "state:rechnreg": "fehler" }, { "state:rechnreg": { stand: "x", rows: [] } }, { "state:rechnreg": "{kaputt" }, { "state:rechnreg": null }]) {
      const s = await szene({ ...TABELLEN, app_state });
      expect(s.text).toMatch(/Zahlungen: nicht gelesen \(Rechnungsausgang nicht gelesen\)/);
      expect(s.text).toMatch(/Rechnungsausgang: nicht gelesen/);   // I172e (avant : state:rechnreg)
      expect(s.text).not.toMatch(/state:rechnreg/);
      expect(s.text).not.toMatch(/eingegangen \d/);
      expect(s.html.includes("data-v2-kopie")).toBe(false);
      expect(zfehlt(s.text).length).toBe(ZAHLUNG_MUSS.length);
      nieRegisterTabelle(s.c);
    }
  });
  it("I161c contre-épreuve : registre sans doublon → « kein doppelter Zahlungseingang », 0 signal ; registre en JSON texte lu pareil", async () => {
    for (const w of [OHNE_DOPPEL, JSON.stringify(OHNE_DOPPEL)]) {
      const s = await szene({ ...TABELLEN, app_state: { "state:rechnreg": w } });
      expect(s.text).toMatch(/Zahlungen \(Rechnungsausgang, Stand 2026-12-18\): eingegangen 1\.200,00 € brutto · offen 300,00 € · 2 Rechnungen · kein doppelter Zahlungseingang/);
      expect(s.r.zahlungsHinweise).toEqual([]);
      expect(s.html).not.toMatch(/data-hinweis="(ZAHLUNG_DOPPELT_EINGEGANGEN|MEHR_EINGEGANGEN_ALS_BERECHNET|STORNIERT_UND_BEZAHLT)"/);
    }
  });
  it("FEHLT : table vide (RLS) ou illisible → « Rechnungen: nicht gelesen », 0 [data-v2-kopie], aucun montant", async () => {
    for (const d of [{ ...MIT_REGISTER, rechnungen: [] }, { ...MIT_REGISTER, rechnungen: "fehler" }, {}]) {
      const s = await szene(d);
      expect(s.c.aufrufe).not.toContain(REG_AUFRUF);
      expect(s.text).toMatch(/Rechnungen: nicht gelesen/);
      expect(s.html.includes("data-v2-kopie")).toBe(false);
      expect(s.text).not.toMatch(/€/);
      expect(fehlt(s.text).length).toBe(MUSS.length);
    }
    const z = await szene({ ...TABELLEN, rechnung_zuordnungen: "fehler" });   // factures lues, imputations non
    expect(z.text).toMatch(/Zuordnungen der Rechnungen: nicht gelesen/);   // I172e (avant : rechnung_zuordnungen)
    expect(z.text).not.toMatch(/rechnung_zuordnungen/);
    expect(z.text).not.toMatch(/Baustelle b-000/);
  });
  it("KOPIE forcée (echte_daten absente) → rien lu, rien rendu : le contrôle R25 est ROUGE", async () => {
    const s = await szene(MIT_REGISTER, { k: { [V2_RECHNUNGEN_ECHT]: "an" } });
    expect(s.r).toEqual({ aus: true });
    expect(s.c.aufrufe).toEqual([]);
    expect(fehlt(s.text).length).toBe(MUSS.length);
    expect(zfehlt(s.text).length).toBe(ZAHLUNG_MUSS.length);
  });
  it("AUS (clé absente, « aus », « AN ») → client jamais appelé, rien rendu ; aucun fichier de l'app n'importe le lecteur ni l'écran", async () => {
    for (const k of [{ [ECHT]: "an" }, { [ECHT]: "an", [V2_RECHNUNGEN_ECHT]: "aus" }, { [ECHT]: "an", [V2_RECHNUNGEN_ECHT]: "AN" }]) {
      const s = await szene(MIT_REGISTER, { k });
      expect(s.r).toEqual({ aus: true }); expect(s.c.aufrufe).toEqual([]); expect(s.html).toBe("");
    }
    const importeure = execFileSync("git", ["grep", "--untracked", "-lE", "rechnungenEcht|RechnungenEcht", "--", "src", ":!*__tests__*", ...OHNE_PAIE], { encoding: "utf8" }).trim().split("\n").sort();
    // 25.12 (JUMEAU-3) : la ville en prend la seule règle des paiements, un calcul sans lecture ni écran
    const FIN = "src/modules/planspiel1215/lesen/innen/modell1222/domaenen/finanzen.js";
    expect(fs.readFileSync(FIN, "utf8").match(/^import .*rechnungenEcht.*$/gmi)).toEqual(['import { zahlungenAusRegister } from "../../../../../v2/ansicht/rechnungen/rechnungenEcht.js";']);
    expect(importeure).toEqual([FIN, "src/modules/v2/ansicht/rechnungen/RechnungenEcht.jsx", "src/modules/v2/ansicht/rechnungen/rechnungenEcht.js"]);
  });
  it("Mitarbeiter (et tout profil hors Geld) : rien lu, aucun montant, la phrase « Keine Berechtigung »", async () => {
    for (const profil of ["mitarbeiter", "einsatzleiter", "lohnbuchhaltung", ""]) {
      const s = await szene(MIT_REGISTER, { profil });
      expect(s.c.aufrufe, profil).toEqual([]);
      expect(s.text, profil).not.toMatch(/€|RE-10|b-000|eingegangen|Zahlungen/);
      expect(s.text, profil).toContain(KEIN_RECHT);
    }
  });
  it("graphe d'import du lecteur et de l'écran : aucun fichier de paie atteint (un fichier de paie n'est jamais ouvert)", () => {
    const wurzel = process.cwd(), gesehen = new Set(), lohn = [];
    const loesen = (von, spec) => {
      const b = path.resolve(path.dirname(von), spec);
      for (const k of [b, `${b}.js`, `${b}.jsx`, path.join(b, "index.js")]) if (fs.existsSync(k) && fs.statSync(k).isFile()) return k;
      return null;
    };
    const gehen = (f) => {
      const rel = path.relative(wurzel, f).split(path.sep).join("/");
      if (gesehen.has(rel)) return;
      gesehen.add(rel);
      if (LOHN.test(rel)) { lohn.push(rel); return; }   // jamais ouvert
      if (!/\.(m?js|jsx)$/.test(f)) return;
      for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:^|\n)\s*(?:import|export)[^"'\n;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const spec = m[1] || m[2];
        if (!spec || !spec.startsWith(".")) continue;
        const z = loesen(f, spec); if (z) gehen(z);
      }
    };
    gehen(path.join(wurzel, "src/modules/v2/ansicht/rechnungen/rechnungenEcht.js"));
    gehen(path.join(wurzel, "src/modules/v2/ansicht/rechnungen/RechnungenEcht.jsx"));
    expect(gesehen.size).toBeGreaterThan(5);
    expect(lohn).toEqual([]);
  });
});

describe("PAIE (COORD 19.12) : le git grep ne parcourt aucun fichier de paie", () => {
  it("git ls-files (suivis + non suivis, mêmes pathspecs que git grep --untracked) : des NOMS seulement, rien n'est lu", () => {
    const ls = (...spec) => execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "--", ...spec], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n").filter(Boolean);
    const istPaie = (f) => PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f);
    const gesucht = ls("src", ":!*__tests__*", ...OHNE_PAIE);
    expect(gesucht.length).toBeGreaterThan(100);
    expect(gesucht.filter(istPaie)).toEqual([]);
    expect(ls("src").filter(istPaie).length).toBeGreaterThan(0);   // l'exclusion porte sur de VRAIS fichiers
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js"]) if (ls(f).length) expect(gesucht, f).not.toContain(f);
  });
});
