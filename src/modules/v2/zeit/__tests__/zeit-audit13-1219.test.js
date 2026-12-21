// Banc C2-AUDIT-13 (lot F25) — seulement les écarts du rapport docs/plan-1217/audit/AUDIT-13.md (concept 13.1, 13.3, 13.4).
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import * as A from "../audit13.js";
import * as G from "../genau.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const MIN = (iso) => Math.floor(Date.parse(iso) / 60000);
const JETZT = MIN("2026-12-15T00:40:00Z");   // Di 15.12.2026 01:40 Berlin
const TAG = 1440;

describe("concept 13.1 · le curseur temporel agit sur la liste, les résultats et les hypothèses", () => {
  const E = [
    { id: "s1", von: JETZT - 2 * TAG, bis: JETZT - 2 * TAG + 480, eingang: JETZT - 5 * TAG, stand: "veroeffentlicht", ergebnis: "gedeckt" },
    { id: "s1k", ersetzt: "s1", von: JETZT - 2 * TAG, bis: JETZT - 2 * TAG + 480, eingang: JETZT - TAG, stand: "veroeffentlicht", ergebnis: "nicht gedeckt" },
    { id: "s2", von: JETZT + 3 * TAG, bis: JETZT + 3 * TAG + 480, stand: "entwurf" },
    { id: "s3", von: JETZT + 3 * TAG, bis: JETZT + 3 * TAG + 480 },
  ];
  it("rückblick : ce que Josan savait alors ; la correction reçue plus tard est à part, jamais fondue", () => {
    const r = A.zeitSchnitt(E, JETZT - 2 * TAG + 60, JETZT);
    expect(r.art).toBe("rueckblick");
    expect(r.bezugText).toBe("Rückblick · Bezugszeit 13.12.2026 02:40 (Berliner Zeit)");
    expect(r.zeilen.map((z) => [z.id, z.ergebnis])).toEqual([["s1", "gedeckt"]]);
    expect(r.spaeter).toEqual([{ id: "s1k", ersetzt: "s1", eingang: JETZT - TAG, text: "Korrektur zu s1 · eingegangen 14.12.2026 01:40" }]);
  });
  it("vorausschau : Planentwurf et Annahme jamais confondus avec le plan publié ; sans état → Annahme ; résultat absent → nicht gemessen", () => {
    const r = A.zeitSchnitt(E, JETZT + 3 * TAG + 60, JETZT);
    expect(r.art).toBe("vorausschau");
    expect(r.zeilen.map((z) => [z.id, z.standText, z.ergebnis])).toEqual([["s2", "Planentwurf", "nicht gemessen"], ["s3", "Annahme", "nicht gemessen"]]);
    expect(A.zeitSchnitt(E, JETZT, JETZT).zeilen).toEqual([]);
  });
});

describe("concept 13.3 · conséquence de l'état d'une source sur les conclusions", () => {
  const Q = [
    { name: "Wochenplan", gelesen: true, stand: JETZT - 10 },
    { name: "Material", gelesen: true, stand: JETZT - 3000, maxAlter: 1440 },
    { name: "Fahrzeuge", gelesen: true, widerspruch: true },
    { name: "Unterkünfte", gelesen: true, vollstaendig: false },
    { name: "Mitarbeiter-Dokumente", erlaubt: false },
  ];
  it("veraltet + condition ferme → ungültig ; veraltet sans condition ferme → nur Geschichte", () => {
    const r = A.schluesseNachQuellen([
      { id: "a", text: "Material reicht", braucht: [{ quelle: "Material", fest: true }] },
      { id: "b", text: "Lage", braucht: [{ quelle: "Wochenplan" }, { quelle: "Material" }] },
    ], Q, JETZT);
    expect(r[0]).toEqual({ id: "a", folge: "ungueltig", gruende: ["Material veraltet (feste Bedingung)"], text: "Material reicht · ungültig (Material veraltet (feste Bedingung))" });
    expect(r[1].folge).toBe("gilt");
    expect(r[1].text).toBe("Lage · gilt (Material veraltet (nur Geschichte))");
  });
  it("widerspruch → ausgesetzt ; nicht gelesen → wartet ; teilweise → begrenzt ; la pire l'emporte", () => {
    const r = A.schluesseNachQuellen([
      { id: "c", text: "Fahrt", braucht: [{ quelle: "Fahrzeuge" }, { quelle: "Unterkünfte" }] },
      { id: "d", text: "Bett", braucht: [{ quelle: "Unterkünfte" }] },
      { id: "e", text: "Kurs", braucht: [{ quelle: "Schulungen" }] },
    ], Q, JETZT);
    expect(r.map((x) => x.folge)).toEqual(["ausgesetzt", "begrenzt", "wartet"]);
    expect(r[1].text).toBe("Bett · gilt nur für den gelesenen Teil (Unterkünfte teilweise gelesen)");
  });
  it("nicht erlaubt : wartet, sans nommer la source protégée", () => {
    const [r] = A.schluesseNachQuellen([{ id: "f", text: "Einsatz", braucht: [{ quelle: "Mitarbeiter-Dokumente", fest: true }] }], Q, JETZT);
    expect(r.folge).toBe("wartet");
    expect(r.text).not.toContain("Mitarbeiter-Dokumente");
    expect(r.text).toBe("Einsatz · wartet (nicht alle Quellen für dieses Profil lesbar)");
  });
  it("score lisible (genau.js) : l'âge se compte sur la dernière lecture, pas sur le dernier changement", () => {
    expect(G.quelleZuverlaessigkeit({ name: "Stammdaten", gelesen: true, stand: JETZT - 3000, gelesenUm: JETZT - 5 }, JETZT).punkte).toBe(3);
    expect(G.quelleZuverlaessigkeit({ name: "Stammdaten", gelesen: true, stand: JETZT - 3000, gelesenUm: JETZT - 150 }, JETZT).gruende).toEqual(["gelesen vor 2,5 Std."]);
    expect(G.quelleZuverlaessigkeit({ name: "Stammdaten", gelesen: true, stand: JETZT - 3000 }, JETZT).gruende).toEqual(["Stand vor 50 Std. (über 24 Std.)"]);
  });
});

describe("concept 13.4 · erreur absolue moyenne, biais et part évaluable PAR HORIZON, contre la référence simple", () => {
  it("cas chiffrés : 24 Std. et 7 Tage séparés ; horizon sans cas → nicht gemessen", () => {
    const a = JETZT;
    const r = A.fehlerJeHorizont([
      { ausgegeben: a, faellig: a + 600, prognose: 100, ist: 96, referenz: 90 },
      { ausgegeben: a, faellig: a + 600, prognose: 50, ist: 52, referenz: 50 },
      { ausgegeben: a, faellig: a + 5 * TAG, prognose: 100, ist: 90, referenz: 95 },
      { ausgegeben: a, faellig: a + 5 * TAG, prognose: 80, ist: null, referenz: 70, grund: "Woche nicht dokumentiert" },
    ]);
    expect(r.map((x) => x.horizont)).toEqual(["24h", "7t", "30t", "90t", "jenseits"]);
    expect(r[0].text).toBe("24 Std.: 2 von 2 auswertbar · mittlerer Fehler 3 Std. · Verzerrung +1 Std. · Referenz 4 Std.");
    expect(r[1].text).toBe("7 Tage: 1 von 2 auswertbar · mittlerer Fehler 10 Std. · Verzerrung +10 Std. · Referenz 5 Std.");
    expect(r[1].ausgeschlossen).toEqual(["Woche nicht dokumentiert"]);
    expect(r[1].besserAlsReferenz).toBe(false);
    expect(r[2].text).toBe("30 Tage: nicht gemessen");
  });
});

describe("clé AUS : concept:v2_zeit_audit13_1219 — app identique à l'octet", () => {
  it("la clé n'est AN que si read_from vaut \"an\"", () => {
    expect(A.zeitAudit13An(null)).toBe(false);
    expect(A.zeitAudit13An({ [A.ZEIT_AUDIT13_SCHLUESSEL]: "aus" })).toBe(false);
    expect(A.zeitAudit13An({ [A.ZEIT_AUDIT13_SCHLUESSEL]: "an" })).toBe(true);
  });
  it("aucun fichier de src (hors bancs) n'importe audit13.js ; zeit/index.js ne l'exporte pas", () => {
    const racine = join(__dirname, "../../../..");
    const treffer = [];
    const lauf = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") lauf(p); } else if (/\.(jsx?|tsx?)$/.test(n) && !p.endsWith("audit13.js") && !p.endsWith("zeit/schlussFolge.js") /* A16 QUELLEN 19.12 : seul importeur, derrière fix:schluss_veraltet_1219 AUS (banc a16-a20-quellen-1219 ①) */ && !p.endsWith("ansicht/zeit/V2ZeitBand.jsx") /* C2-SEUL-ZEITBAND I122 : derrière concept:v2_ecran_zeit_schnitt_1219 + cette clé AUS (banc zeit-schnitt-1219 ③) */ && !p.endsWith("v2/quellen/widerspruchLage.js") /* QUELLEN A42 #83 : importe le seul schluesseNachQuellen (liste des clés de sources), derrière fix:quellen_widerspruch_1219 AUS */ && /audit13(\.js)?["']/.test(readFileSync(p, "utf8"))) treffer.push(p); } };
    lauf(racine);
    expect(treffer).toEqual([]);
    expect(readFileSync(join(__dirname, "../index.js"), "utf8")).not.toContain("audit13");
  });
  it("la fiche existe, en allemand pour le Profil, Empfehlung: an", () => {
    const f = readFileSync(join(__dirname, "../../../../../docs/schalter/concept-v2-zeit-audit13-1219.md"), "utf8");
    expect(f).toMatch(/\*\*Profil\*\* : [A-ZÄÖÜ]/);
    expect(f).toContain("Empfehlung: an");
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
