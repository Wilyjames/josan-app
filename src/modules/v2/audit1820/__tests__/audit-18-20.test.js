// V2 · AUDIT 18-20 (C2-AUDIT-18-20, lot F34) — bancs ciblés SEULEMENT sur les deux écarts trouvés par l'audit du §18 :
//   R07 (concept 18.1) : total simulé 4 500 € absent ; §18.6 : contexte du bilan (volume, projets, qualité des données) absent.
// Données inventées. À lancer seul, --maxWorkers=1, en TZ=UTC puis TZ=Europe/Berlin.
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { naechteKosten } from "../naechtePreis.js";
import { bilanzKontext, DIMENSIONEN } from "../bilanzKontext.js";
import { V2_AUDIT_1820_SCHALTER, v2Audit1820An } from "../schalter.js";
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

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "../../../../..");

describe("concept 18.1 · R07 — 90 nuits à 50 € pour une personne", () => {
  it("R07 · toute la période calculée : 90 nuits, total simulé 4 500 €", () => {
    const r = naechteKosten({ anreise: "2027-01-04", abreise: "2027-04-04", personen: 1, preisJeNacht: 50 });
    expect(r).toMatchObject({ soll: 90, berechnet: 90, summe: 4500, vollstaendig: true, grenze: null });
    expect(r.text).toBe("90 Nächte × 50 € = 4.500 € (simuliert, ganzer Zeitraum berechnet)");
  });
  it("R07 · période coupée (62 sur 90, banc du 27.11) : limite visible, aucun prix présenté comme complet", () => {
    const r = naechteKosten({ anreise: "2027-01-04", abreise: "2027-04-04", preisJeNacht: 50, berechnet: 62 });
    expect(r).toMatchObject({ soll: 90, berechnet: 62, summe: null, teilsumme: 3100, vollstaendig: false, grenze: "62 von 90 Nächten berechnet" });
    expect(r.text).toBe("62 von 90 Nächten berechnet · Teilsumme 3.100 € · Summe unvollständig, kein Gesamtpreis");
    expect(r.text).not.toMatch(/4\.500/);
  });
  it("R07 · sans prix : « nicht gemessen », jamais 0 € ; passage à l'heure d'été sans nuit perdue", () => {
    const r = naechteKosten({ anreise: "2027-03-20", abreise: "2027-04-03", personen: 2 });   // 28.03.2027 : heure d'été
    expect(r).toMatchObject({ soll: 28, summe: null, teilsumme: null });
    expect(r.text).toBe("28 Nächte · Preis je Nacht nicht gemessen · Summe nicht gemessen");
    expect(JSON.stringify(r)).not.toMatch(/0 €/);
  });
});

describe("concept 18.6 · contexte du bilan : volume commercial, périmètre des projets, qualité des données", () => {
  it("les trois évolutions apparaissent toujours, séparément, avec leur valeur de référence", () => {
    const b = bilanzKontext({ referenz: { auftragsvolumen: 1200, projektumfang: 8, datenqualitaet: 0.6 }, aktuell: { auftragsvolumen: 1450.5, projektumfang: 10, datenqualitaet: 0.75 } });
    expect(b.zeilen.map((z) => z.key)).toEqual(["auftragsvolumen", "projektumfang", "datenqualitaet"]);
    expect(b.zeilen.map((z) => z.text)).toEqual([
      "Auftragsvolumen: 1200 Std. → 1450,5 Std. (+250,5 Std.)",
      "Projektumfang: 8 Projekte → 10 Projekte (+2 Projekte)",
      "Datenqualität: 60 % → 75 % (+15 Prozentpunkte)",
    ]);
    expect(b.hinweis).toMatch(/^Kennzahlen nur zusammen mit diesen Veränderungen lesen/);
  });
  it("valeur non lue → « nicht gemessen » (jamais 0), les autres restent mesurées", () => {
    const b = bilanzKontext({ referenz: { auftragsvolumen: 1200, projektumfang: 8 }, aktuell: { auftragsvolumen: 1100, datenqualitaet: 0.7 } });
    expect(b.zeilen.map((z) => z.stand)).toEqual(["gemessen", "nicht gemessen", "nicht gemessen"]);
    expect(b.zeilen[0].text).toBe("Auftragsvolumen: 1200 Std. → 1100 Std. (−100 Std.)");
    expect(b.zeilen[1].text).toBe("Projektumfang: nicht gemessen (aktueller Zeitraum nicht gelesen)");
    expect(b.zeilen[2].text).toBe("Datenqualität: nicht gemessen (Referenzzeitraum nicht gelesen)");
    expect(bilanzKontext().zeilen.every((z) => z.stand === "nicht gemessen" && z.veraenderung === null)).toBe(true);
    expect(DIMENSIONEN).toHaveLength(3);
  });
});

describe("concept 18.1 / 18.6 · clé concept:v2_audit_18_20_1219 AUS → app identique à l'octet", () => {
  it("clé AUS par défaut, et aucun fichier de l'app hors audit1820/ n'importe ces calculs", () => {
    expect(V2_AUDIT_1820_SCHALTER).toBe("concept:v2_audit_18_20_1219");
    expect(v2Audit1820An()).toBe(false);
    const treffer = [];
    const lauf = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (!["node_modules", "audit1820"].includes(e.name)) lauf(p); }
      else if (/\.(jsx?|mjs)$/.test(e.name) && /from\s+["'][^"']*audit1820/.test(readFileSync(p, "utf8"))) treffer.push(p);
    } };
    lauf(join(WURZEL, "src"));
    // I99 18.6b (cf08a6bb0d) : un seul lecteur NOMMÉ, l'écran Nutzen, qui ne prend que bilanzKontext et n'affiche la carte
    // que sous fix:v2_nutzen_bilanz_1219 (nutzenBilanzAn) ; aucun autre importeur.
    const NUTZEN = join(WURZEL, "src/modules/v2/ansicht/nutzen/V2Nutzen.jsx");
    expect(treffer.filter((p) => p !== NUTZEN)).toEqual([]);
    const nutzen = readFileSync(NUTZEN, "utf8");
    expect(nutzen.match(/^import [^\n]*audit1820[^\n]*$/gm)).toEqual(['import { bilanzKontext } from "../../audit1820/bilanzKontext.js";']);
    expect(nutzen).toMatch(/nutzenBilanzAn\([^)]*\) \? <BilanzKarte /);
  });
  it("aucun montant de paie, aucun motif d'absence, aucun texte français dans les sorties", () => {
    const t = JSON.stringify([naechteKosten({ anreise: "2027-01-04", abreise: "2027-04-04", preisJeNacht: 50 }), bilanzKontext()]);
    expect(t).not.toMatch(/lohn|krank|urlaub|\bpuis\b|\bnuits\b|\bnon mesuré/i);
    expect(t).not.toMatch(/\d\s?h\b/);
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
