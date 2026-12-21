// C2-EINSTELLEN-A (lot 22) — concept 6.2 · 13.1 : les seuils du modèle sont « eingestellt » (§2bis).
// Prouve : (1) chaque valeur par défaut = celle de sa source (texte relu, échoue si elle y change) ; (2) donner la valeur
// par défaut à la main = l'ancien résultat exact ; (3) une valeur donnée par l'appelant n'est jamais remplacée ;
// (4) clé AUS : aucun fichier de l'app n'importe voreinstellung.js → app identique à l'octet.
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { VOREINSTELLUNG, frischeEingestellt, wiederkehrEingestellt, rechtzeitigEingestellt } from "../voreinstellung.js";
import { frische } from "../messung.js";
import { wiederkehr } from "../entscheidung.js";
import { rechtzeitig } from "../ressourcen.js";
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

const SRC = resolve(__dirname, "../../../..");
const lies = (p) => readFileSync(join(SRC, p), "utf8");
// 22.12 (C2-GARDES-RETRAIT-4, point 4) : motif dans le fichier, plus de numéro de ligne

describe("concept 6.2 · 13.1 — sources des valeurs par défaut (modell)", () => {
  it("frisch ≤ 30 Min. = REGELKREIS_FRISCH_MIN (conceptReste/frische.js:22)", () => {
    expect(lies("modules/zwillingRegler/conceptReste/frische.js")).toMatch(/REGELKREIS_FRISCH_MIN = 30;/);
    expect(VOREINSTELLUNG.frischMin.wert).toBe(30);
  });
  it("veraltet ab 24 Std. = FRISCH_STUNDEN (stundenKette.js:115)", () => {
    expect(lies("modules/zwillingRegler/stundenKette.js")).toMatch(/FRISCH_STUNDEN = 24;/);
    expect(VOREINSTELLUNG.veraltetMin.wert).toBe(24 * 60);
  });
  it("Wiederkehr-Fenster 28 Tage = WIEDERKEHR_TAGE (koordination/logic.js:2396)", () => {
    expect(lies("modules/koordination/logic.js")).toMatch(/WIEDERKEHR_TAGE = 28;/);
    expect(VOREINSTELLUNG.wiederkehrFensterMin.wert).toBe(28 * 1440);
  });
  it("Vorbereitung 0 = Standard des Motors (ressourcen.js:103)", () => {
    expect(lies("modules/v2/modell/ressourcen.js")).toMatch(/vorbereitungMin = 0/);
    expect(VOREINSTELLUNG.vorbereitungMin.wert).toBe(0);
  });
  it("jede Voreinstellung nennt ihre Quelle", () => {
    for (const v of Object.values(VOREINSTELLUNG)) expect(v.quelle.length).toBeGreaterThan(10);
  });
});

describe("concept 6.2 — frische eingestellt", () => {
  const J = 100000;
  it.each([[0, "frisch"], [30, "frisch"], [31, "alternd"], [1439, "alternd"], [1440, "veraltet"], [5000, "veraltet"]])("Alter %i Min. → %s", (alter, stufe) => {
    const r = frischeEingestellt({ gelesenAm: J - alter, jetzt: J });
    expect(r).toEqual({ stufe, voreingestellt: ["frischMin", "veraltetMin"] });
    expect(r.stufe).toBe(frische({ gelesenAm: J - alter, jetzt: J, frischMin: 30, veraltetMin: 1440 }));
  });
  it("ohne Voreinstellung bleibt der Motor « unbekannt » (vorher)", () => {
    expect(frische({ gelesenAm: J - 10, jetzt: J })).toBe("unbekannt");
  });
  it("gegebene Schwellen bleiben, Ergebnis = Motor", () => {
    const o = { gelesenAm: J - 100, jetzt: J, frischMin: 50, veraltetMin: 90 };
    expect(frischeEingestellt(o)).toEqual({ stufe: frische(o), voreingestellt: [] });
    expect(frische(o)).toBe("veraltet");
  });
  it("nicht gelesen / widerspruch / nicht erlaubt bleiben vorrangig", () => {
    expect(frischeEingestellt({ gelesenAm: null, jetzt: J }).stufe).toBe("nicht gelesen");
    expect(frischeEingestellt({ gelesenAm: J, jetzt: J, widerspruch: true }).stufe).toBe("widerspruch");
    expect(frischeEingestellt({ gelesenAm: J, jetzt: J, erlaubt: false }).stufe).toBe("nicht erlaubt");
  });
});

describe("concept 6.2 — wiederkehr eingestellt (vier Wochen)", () => {
  const J = 10_000_000, T = 1440;
  const E = [
    { id: "1", art: "luecke", objekt: "A", zeit: J - 40 * T },
    { id: "2", art: "luecke", objekt: "A", zeit: J - 20 * T },
    { id: "3", art: "luecke", objekt: "A", zeit: J - 2 * T },
    { id: "4", art: "luecke", objekt: "B", zeit: J - 29 * T },
  ];
  it("Ereignisse älter als 28 Tage fallen heraus ; = Motor mit 28 Tagen", () => {
    const r = wiederkehrEingestellt(E, { jetzt: J });
    expect(r.voreingestellt).toEqual(["wiederkehrFensterMin"]);
    expect(r.liste).toEqual(wiederkehr(E, { fensterMin: 28 * T, jetzt: J }));
    expect(r.liste.map((x) => [x.signatur, x.anzahl, x.einstufung])).toEqual([["luecke|A", 2, "wiederkehrend"]]);
  });
  it("gegebenes Fenster bleibt", () => {
    expect(wiederkehrEingestellt(E, { fensterMin: 50 * T, jetzt: J })).toEqual({ liste: wiederkehr(E, { fensterMin: 50 * T, jetzt: J }), voreingestellt: [] });
  });
  it("ohne jetzt: wie vorher, kein Fenster", () => {
    expect(wiederkehrEingestellt(E).liste).toEqual(wiederkehr(E));
  });
});

describe("rechtzeitig eingestellt (Vorbereitung 0 wie bisher)", () => {
  const o = { frei: 100, beginn: 400, fahrzeit: { minuten: 120 } };
  it("ohne Angabe = Motor-Standard", () => {
    expect(rechtzeitigEingestellt(o)).toEqual({ ...rechtzeitig(o), voreingestellt: ["vorbereitungMin"] });
  });
  it("gegeben bleibt", () => {
    expect(rechtzeitigEingestellt({ ...o, vorbereitungMin: 200 })).toEqual({ ...rechtzeitig({ ...o, vorbereitungMin: 200 }), voreingestellt: [] });
  });
});

describe("Schlüssel AUS — App identisch", () => {
  const dateien = [];
  const lauf = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (f === "__tests__" || f === "node_modules") continue; const s = statSync(p); if (s.isDirectory()) lauf(p); else if (/\.(jsx?|mjs)$/.test(f)) dateien.push(p); } };
  lauf(SRC);
  it("kein Quellfile importiert modell/voreinstellung.js", () => {
    const hier = join(SRC, "modules/v2/modell");
    const treffer = dateien.filter((p) => p !== join(hier, "voreinstellung.js")).filter((p) => {
      const t = readFileSync(p, "utf8");
      return /modell\/voreinstellung(\.js)?["']/.test(t) || (p.startsWith(hier + "/") && /\.\/voreinstellung(\.js)?["']/.test(t));
    });
    expect(treffer).toEqual([]);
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
