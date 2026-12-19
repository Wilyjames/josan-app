// C2-MAXALTER (compte 2, lot F6, 19.12.2026) — concept 13.3 « Périmée » et 5.3 « durée de validité » : la proposition par
// défaut de maxAlter (LISTE-RESTE-V2-1218 §H) pour les 15 sources, lue depuis la table GÉNÉRÉE
// docs/v2-1216/quellen/maxalter.gen.json (scripts/c2-maxalter/maxalter.mjs). Aucune activation : rien dans src/ ne lit la table.
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, vi } from "vitest";
import { QUELLEN } from "../../anschluss/quellen.js";
import { quellenZeit } from "../../anschluss/quellenZeit.js";
import { quelleBewerten } from "../zeitachse.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));

const WURZEL = process.cwd();
const TABELLE = path.join(WURZEL, "docs/v2-1216/quellen/maxalter.gen.json");
const DOK = path.join(WURZEL, "docs/v2-1216/quellen/MAXALTER.md");
const T = JSON.parse(fs.readFileSync(TABELLE, "utf8"));
const T0 = Math.floor(Date.UTC(2026, 11, 19, 6, 0) / 60000);   // 19.12. 07:00 Berlin

// Toutes les sources lues à T0, tous les droits : seul l'âge décide.
const a = { stand: QUELLEN.map((q) => ({ quelle: q.name, stand: "gelesen" })) };
const L = { darf: { plan: true, fuhrpark: true, unterkunft: true, material: true, verwaltung: true, personalakte: true, antraege: true } };
const FELDER = ["weeks", "sd", "qualis", "maDokumente", "dokumentTypen", "antraege", "schulungen", "verf", "fuhrpark", "unterkuenfte", "material", "vertretungsplan", "katalog"];
const zeiten = Object.fromEntries(FELDER.map((f) => [f, T0]));
const lauf = (jetzt, maxAlter) => quellenZeit(a, { zeiten, L, jetzt, ...(maxAlter ? { maxAlter } : {}) });

describe("concept 13.3 / 5.3 · maxAlter : la table générée", () => {
  it("la table est à jour (scripts/c2-maxalter/maxalter.mjs --check : registre, belege fichier:ligne)", () => {
    const aus = execFileSync(process.execPath, [path.join(WURZEL, "scripts/c2-maxalter/maxalter.mjs"), "--check"], { encoding: "utf8" });
    expect(aus).toContain("à jour");
  });

  it("exactement les 15 sources du registre, dans son ordre, chacune en minutes entières > 0, avec preuve et conséquence", () => {
    expect(QUELLEN).toHaveLength(15);
    expect(Object.keys(T.maxAlter)).toEqual(QUELLEN.map((q) => q.name));
    for (const q of T.quellen) {
      expect(Number.isInteger(q.minuten) && q.minuten > 0, q.name).toBe(true);
      expect(T.maxAlter[q.name]).toBe(q.minuten);
      expect(q.belege.length, q.name).toBeGreaterThan(0);
      for (const b of q.belege) expect(b.ort, q.name).toMatch(/^[\w./-]+\.(js|md|jsx):\d+$/);
      expect(q.folge.length, q.name).toBeGreaterThan(20);
      expect(q.text, q.name).not.toMatch(/\bh\b/);   // « Std. », jamais « h »
    }
  });

  it("valeurs proposées : 30 Min. (Katalog), 24 Std. (Betrieb), 7 Tage (Stamm)", () => {
    const je = (m) => T.quellen.filter((q) => q.minuten === m).map((q) => q.name);
    expect(je(30)).toEqual(["Zwilling-Katalog"]);
    expect(je(1440)).toEqual(["Wochenplan", "Abwesenheiten", "Verfügbarkeit", "Fahrzeug-Zuordnungen", "Unterkünfte", "Material-Bewegungen", "Vertretungsplan"]);
    expect(je(10080)).toEqual(["Stammdaten", "Qualifikationen", "Mitarbeiter-Dokumente", "Schulungen", "Fahrzeuge", "Führerscheine", "Material"]);
  });
});

describe("concept 13.3 · quellenZeit avec la table : « veraltet » exactement au-delà de maxAlter", () => {
  const veraltet = (z) => z.zeilen.filter((x) => x.zustand === "veraltet").map((x) => x.quelle);
  it("à l'âge maxAlter pile : encore gelesen ; une minute de plus : veraltet — source par source", () => {
    for (const q of QUELLEN) {
      const m = T.maxAlter[q.name];
      expect(quelleBewerten({ name: q.name, gelesen: true, stand: T0, maxAlter: m }, T0 + m).zustand, q.name).toBe("gelesen");
      const b = quelleBewerten({ name: q.name, gelesen: true, stand: T0, maxAlter: m }, T0 + m + 1);
      expect(b.zustand, q.name).toBe("veraltet");
      expect(b.fuerVerdikt, q.name).toBe("nicht gelesen");   // concept 13.3 : invalider les décisions qui en dépendent fermement
    }
  });
  it("le bandeau entier : 31 Min. → Katalog ; 24 Std. + 1 → les sources du jour ; 7 Tage + 1 → toutes", () => {
    expect(veraltet(lauf(T0 + 30, T.maxAlter))).toEqual([]);
    expect(veraltet(lauf(T0 + 31, T.maxAlter))).toEqual(["Zwilling-Katalog"]);
    expect(veraltet(lauf(T0 + 1441, T.maxAlter))).toEqual(T.quellen.filter((q) => q.minuten <= 1440).map((q) => q.name));
    expect(veraltet(lauf(T0 + 10081, T.maxAlter))).toHaveLength(15);
    expect(lauf(T0 + 31, T.maxAlter).gueltigkeit).toBeNull();
  });
  it("une source « nicht erlaubt » reste « nicht erlaubt », même périmée (aucun détail dévoilé)", () => {
    const z = quellenZeit(a, { zeiten, L: { darf: { plan: true } }, jetzt: T0 + 10081, maxAlter: T.maxAlter });
    expect(z.zeilen.find((x) => x.quelle === "Fahrzeuge").zustand).toBe("nicht erlaubt");
    expect(z.zeilen.find((x) => x.quelle === "Fahrzeuge").um).toBeNull();
  });
});

describe("aucune activation : sans la table, l'app reste comme avant", () => {
  it("quellenZeit sans maxAlter : jamais « veraltet », phrase « Gültigkeitsdauer … nicht festgelegt »", () => {
    const z = lauf(T0 + 100000);
    expect(z.zeilen.every((x) => x.zustand === "gelesen")).toBe(true);
    expect(z.gueltigkeit).toMatch(/nicht festgelegt/);
  });
  // C2-BESOINS patch 12 (posé par le compte 1) : UN seul lecteur, anschluss/maxAlter.js, derrière concept:v2_maxalter_1219 AUS
  // (banc anschluss/__tests__/maxalter-band-1219.test.js : clé AUS = {} = l'argument d'avant).
  it("un seul fichier de src/ (hors bancs) lit la table : anschluss/maxAlter.js, sous sa clé", () => {
    const treffer = [];
    const gehe = (d) => {
      for (const e of __ohnePaie(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") gehe(p); }
        else if (/\.(js|jsx|mjs|ts|tsx)$/.test(e.name) && fs.readFileSync(p, "utf8").includes("maxalter.gen.json")) treffer.push(p);
      }
    };
    gehe(path.join(WURZEL, "src"));
    expect(treffer.map((p) => path.relative(WURZEL, p))).toEqual(["src/modules/v2/anschluss/maxAlter.js"]);
    expect(fs.readFileSync(treffer[0], "utf8")).toMatch(/an\(\) \? MAX_ALTER : LEER/);
  });
});

describe("le document MAXALTER.md suit la table", () => {
  const dok = fs.readFileSync(DOK, "utf8");
  it("chaque source y figure avec sa durée et sa source fichier:ligne", () => {
    for (const q of T.quellen) {
      const zeile = dok.split("\n").find((l) => l.startsWith(`| ${q.name} |`));
      expect(zeile, q.name).toBeTruthy();
      expect(zeile, q.name).toContain(q.text);
      expect(zeile, q.name).toContain(q.belege[0].ort);
    }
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
