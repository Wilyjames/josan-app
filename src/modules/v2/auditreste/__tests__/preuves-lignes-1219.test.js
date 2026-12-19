// concept 8.5 · 14.3 · 14.4 · 18 — banc des preuves recalées (C2-PREUVES-LIGNES, I53).
// Rapport : docs/plan-1217/audit/PREUVES-LIGNES.md. Pour chaque preuve fichier:ligne corrigée dans AUDIT-08,
// AUDIT-14-15 et AUDIT-18-20 : la référence corrigée figure dans le rapport, le fichier existe, la ligne existe
// et elle contient le motif qui prouve la règle. Lecture seule : aucun moteur importé.
import { describe, it, expect } from "vitest";
import fsRoh from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
// I158i (C2-BANCS-C2-SANS-PAIE) : le parcours ne voit JAMAIS un fichier de paie, donc ne le lit pas. PAIE_REGEL = copie exacte de
// scripts/paie-garde.mjs:15 (reprise/c-paie-scripts-1219 @ 6389f71fe3), insensible à la casse ; même filtre que gardeFs (l.29).
const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const istPaie = (p) => PAIE_REGEL.test(String(p).split("\\").join("/"));
const fs = { ...fsRoh, readdirSync: (d, o) => fsRoh.readdirSync(d, o).filter((e) => !istPaie(`${d}/${typeof e === "string" ? e : e.name}`)) };

const V2 = fileURLToPath(new URL("../../", import.meta.url));
const ROOT = path.resolve(V2, "../../..");
const AUDIT = path.join(ROOT, "docs/plan-1217/audit");
const zeile = (rel, n) => {
  const p = path.join(V2, rel);
  if (!fs.existsSync(p)) return null;
  const z = fs.readFileSync(p, "utf8").split("\n");
  return n >= 1 && n <= z.length ? z[n - 1] : null;
};

// [rapport, référence écrite dans le rapport, fichier (sous src/modules/v2), ligne, motif attendu]
const PREUVES = [
  ["AUDIT-08.md", "`ziel/strategie.js:18-20`, `:46-69`", "ziel/strategie.js", 18, "OPTION_ARTEN"],
  ["AUDIT-08.md", "`ziel/strategie.js:18-20`, `:46-69`", "ziel/strategie.js", 46, "export function strategieVergleich"],
  ["AUDIT-08.md", "`strategie.js:25`, `:64`", "ziel/strategie.js", 25, "o.verfuegbarAb"],
  ["AUDIT-08.md", "`strategie.js:25`, `:64`", "ziel/strategie.js", 64, "ab ${o.verfuegbarAb}"],
  ["AUDIT-08.md", "`strategie.js:31`, `:61`", "ziel/strategie.js", 31, "bestaetigt: false, fiktiv: true"],
  ["AUDIT-08.md", "`strategie.js:31`, `:61`", "ziel/strategie.js", 61, "nie zum bestätigten Personal"],
  ["AUDIT-08.md", "`strategie.js:31`, `:62`", "ziel/strategie.js", 31, "anonym:"],
  ["AUDIT-08.md", "`strategie.js:31`, `:62`", "ziel/strategie.js", 62, "keine Einzelperson"],
  ["AUDIT-14-15.md", "ausfuehren.js:69 → tore.js:95, :109", "ausfuehrung/ausfuehren.js", 69, "torPruefen(op, lage, { recht: rechte[op.id]"],
  ["AUDIT-14-15.md", "ausfuehren.js:69 → tore.js:95, :109", "ausfuehrung/tore.js", 95, "export function torPruefen"],
  ["AUDIT-14-15.md", "ausfuehren.js:69 → tore.js:95, :109", "ausfuehrung/tore.js", 109, "if (recht !== true)"],
  ["AUDIT-14-15.md", "ausfuehren.js:35-36, :71-77", "ausfuehrung/ausfuehren.js", 36, "haende = {}"],
  ["AUDIT-14-15.md", "ausfuehren.js:35-36, :71-77", "ausfuehrung/ausfuehren.js", 71, "const hand = haende[op.geste]"],
  ["AUDIT-14-15.md", "ausfuehren.js:11-12, :46-51", "ausfuehrung/ausfuehren.js", 11, "nachsehen(schluessel)"],
  ["AUDIT-14-15.md", "ausfuehren.js:11-12, :46-51", "ausfuehrung/ausfuehren.js", 48, "befund = await nachsehen(op.schluessel)"],
  ["AUDIT-14-15.md", "ausfuehren.js:11-12, :46-51", "ausfuehrung/ausfuehren.js", 51, "ein Mensch prüft beim Modul"],
  ["AUDIT-14-15.md", "wiederaufnahme.js:19, :38-53", "ausfuehrung/wiederaufnahme.js", 19, "Anderes Bett suchen"],
  ["AUDIT-14-15.md", "wiederaufnahme.js:19, :38-53", "ausfuehrung/wiederaufnahme.js", 38, "export function teilStand"],
  ["AUDIT-14-15.md", "wiederaufnahme.js:19, :38-53", "ausfuehrung/wiederaufnahme.js", 53, "ausgesetzt: st.ausgesetzt"],
  ["AUDIT-14-15.md", "wiederaufnahme.js:65-74", "ausfuehrung/wiederaufnahme.js", 65, "export function verzichten"],
  ["AUDIT-14-15.md", "wiederaufnahme.js:26-31", "ausfuehrung/wiederaufnahme.js", 26, "export function wasRueckgaengig"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:126", "l0/__tests__/sechs-versuche.test.js", 126, "(R06, R42–R43)"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:78", "l0/__tests__/sechs-versuche.test.js", 78, "② L0 R38"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:57", "l0/__tests__/sechs-versuche.test.js", 57, "(R01, R37–R39)"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:87", "l0/__tests__/sechs-versuche.test.js", 87, "② L0 R39"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:101", "l0/__tests__/sechs-versuche.test.js", 101, "(R40–R41)"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:158", "l0/__tests__/sechs-versuche.test.js", 158, "(R10, R44–R45)"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:177", "l0/__tests__/sechs-versuche.test.js", 177, "② L0 R45"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:190", "l0/__tests__/sechs-versuche.test.js", 190, "(R46–R47)"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:205", "l0/__tests__/sechs-versuche.test.js", 205, "② L0 R46"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:212", "l0/__tests__/sechs-versuche.test.js", 212, "② L0 R47"],
  ["AUDIT-18-20.md", "zeit.test.js:212", "zeit/__tests__/zeit.test.js", 212, "13.5 / R55"],   // tête n 492ef8c0d9 : +1 ligne (I138b) ; essai 2b0364e542 : +10 (K-R55-ANCRES)
  // 2e passage : les 4 références hors des 16, puis le balayage de tous les rapports (AUDIT-00-01).
  ["AUDIT-08.md", "strategie.js:59", "ziel/strategie.js", 59, "NICHT_GEMESSEN"],
  ["AUDIT-14-15.md", "wiederaufnahme.js:38-54", "ausfuehrung/wiederaufnahme.js", 38, "export function teilStand"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:57", "l0/__tests__/sechs-versuche.test.js", 57, "(R01, R37–R39)"],
  ["AUDIT-18-20.md", "sechs-versuche.test.js:73", "l0/__tests__/sechs-versuche.test.js", 73, "② L0 R37"],
  ["AUDIT-13.md", "zeit.test.js:177-223", "zeit/__tests__/zeit.test.js", 177, "it(\"13.1"],
  ["AUDIT-13.md", "zeit.test.js:177-223", "zeit/__tests__/zeit.test.js", 223, "it(\"13.6"],
  ["AUDIT-13.md", "zeit.test.js:182", "zeit/__tests__/zeit.test.js", 182, "it(\"13.2"],
  ["AUDIT-13.md", "zeit.test.js:212", "zeit/__tests__/zeit.test.js", 212, "13.5 / R55"],
  // tête n 492ef8c0d9 (I138b) : NIVEAUX / aktionUndErgebnis partis dans kern/vertrag.js (7d2cd7fc6b) → tauschStand remonte de 15 lignes
  ["AUDIT-14-15.md", "wirkung.js:41-52", "ausfuehrung/wirkung.js", 41, "export function tauschStand"],
  ["AUDIT-00-01.md", "ziel/gewinn.js:24-46", "ziel/gewinn.js", 24, "export function gewinnRechnen"],
  // C3 · K-R55-ANCRES (essai 2b0364e542) : juges/index.js n'est plus qu'une réexportation (33fa27ea16), le code est dans richter.js
  ["SICHT-MA.md", "`v2/anschluss/juges/richter.js:78`", "anschluss/juges/richter.js", 78, "export function abwesendAm"],
];

describe("concept 8.5 · 14.3 · 14.4 · 18 — preuves fichier:ligne recalées sur la tête de l'intégration", () => {
  for (const [bericht, ref, datei, n, motiv] of PREUVES) {
    it(`${bericht} · ${datei}:${n} contient « ${motiv} »`, () => {
      expect(fs.readFileSync(path.join(AUDIT, bericht), "utf8")).toContain(ref);
      expect(fs.existsSync(path.join(V2, datei))).toBe(true);
      const z = zeile(datei, n);
      expect(z).not.toBeNull();
      expect(z).toContain(motiv);
    });
  }

  it("les anciennes références périmées ont disparu des trois rapports", () => {
    const alt = {
      "AUDIT-08.md": ["strategie.js:81-132", "strategie.js:88`", "strategie.js:94`", "strategie.js:122"],
      "AUDIT-14-15.md": ["wirkung.js:56-67", "ausfuehren.js:92-155", "ausfuehren.js:116-125", "ausfuehren.js:142", "wiederaufnahme.js:183-188", "wiederaufnahme.js:230-239", "wiederaufnahme.js:191-196", "wiederaufnahme.js:203-219"],
      "AUDIT-00-01.md": ["gewinn.js:24-49"],
      "AUDIT-13.md": ["zeit.test.js:163-207", "zeit.test.js:168", "zeit.test.js:197", "zeit.test.js:166-212", "zeit.test.js:171`", "zeit.test.js:201`", "zeit.test.js:167-213", "zeit.test.js:172`", "zeit.test.js:202`"],
      "AUDIT-18-20.md": ["sechs-versuche.test.js:56", "sechs-versuche.test.js:72", "sechs-versuche.test.js:124", "sechs-versuche.test.js:76", "sechs-versuche.test.js:85", "sechs-versuche.test.js:99", "sechs-versuche.test.js:156", "sechs-versuche.test.js:175", "sechs-versuche.test.js:188", "sechs-versuche.test.js:203", "sechs-versuche.test.js:210", "zeit.test.js:197", "zeit.test.js:202 "],
      "SICHT-MA.md": ["juges/index.js:87"],   // C3 · K-R55-ANCRES
    };
    for (const [bericht, liste] of Object.entries(alt)) {
      const t = fs.readFileSync(path.join(AUDIT, bericht), "utf8");
      for (const a of liste) expect(t.includes(a), `${bericht} : ${a}`).toBe(false);
    }
  });

  it("balayage : toute référence fichier:ligne des rapports du compte 2 pointe une ligne qui existe (sauf exceptions listées)", () => {
    // Exceptions de PREUVES-LIGNES.md : fichier venu d'une branche non fusionnée, état « (avant) » d'un code corrigé depuis,
    // ou chemin abrégé « …_inverse.sql ». Le compte 1 (AUDIT-09-10, AUDIT-17) est listé, pas corrigé : hors balayage.
    const ERLAUBT = new Set([
      "AUDIT-07.md:37 szenario/modellRessourcen.js:27",
      "AUDIT-10-4.md:42 mz/modulWeg.js:21", "AUDIT-10-4.md:43 mz/modulWeg.js:27-28", "AUDIT-10-4.md:44 mz/modulWeg.js:47-57",
      "AUDIT-10-4.md:44 mz-modul-1218.test.jsx:75-110", "AUDIT-10-4.md:63 mz/modulWeg.js:21", "AUDIT-10-4.md:65 mz/modulWeg.js:27-28",
      "AUDIT-403.md:110 src/modules/v2/dossier/speicher.js:189", "AUDIT-403.md:111 src/modules/v2/dossier/speicher.js:128",
      "AUDIT-403.md:160 src/lib/vernetzung/pontDomaenen/netz.js:14", "AUDIT-403.md:168 src/lib/vernetzung/pontDomaenen/netz.js:19",
      "AUDIT-403.md:169 src/lib/vernetzung/pontDomaenen/netz.js:23", "AUDIT-403.md:199 src/modules/v2/dossier/speicher.js:110",
      "AUDIT-403.md:200 src/modules/v2/dossier/speicher.js:179", "AUDIT-403.md:201 src/modules/v2/dossier/speicher.js:83",
      "AUDIT-403.md:202 src/modules/v2/dossier/speicher.js:120", "AUDIT-403.md:297 src/lib/vernetzung/pontDomaenen/projekte.js:20",
      "AUDIT-403.md:328 src/lib/vernetzung/pontDomaenen/res.js:35", "AUDIT-403.md:364 src/lib/vernetzung/pontDomaenen/netz.js:17",
      "AUDIT-403.md:454 src/lib/vernetzung/pontDomaenen/plan.js:43",
      "F50-403-pose-n.md:18 src/modules/v2/dossier/zweiter.js:29", "F50-403-pose-n.md:19 src/modules/v2/dossier/zweiter.js:37",
      "F50-403-pose-n.md:20 src/modules/v2/dossier/zweiter.js:47",
      "RELECTURE-C2-ECRANS.md:18 ansicht/zwilling/GraphKarte.jsx:234", "RELECTURE-C2-MOTEURS.md:29 v2/audit1820/bilanzKontext.js:56-57",
      "RELECTURE-SQL-C2.md:31 _inverse.sql:7-60",
    ]);
    // COMPAT-IOS(-ROH).md (QUELLEN, 8c114b5dda, compte 1) : renvois dans node_modules/ (pdfjs-dist, @azure/msal-browser), hors du dépôt → faux positif nommé (I138b).
    const AUSSER = new Set(["AUDIT-REVUE-1219.md", "PREUVES-LIGNES.md", "AUDIT-09-10.md", "AUDIT-17.md", "COMPAT-IOS.md", "COMPAT-IOS-ROH.md"]);
    const alle = [];
    const laufen = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.name === "node_modules" || e.name.startsWith(".")) continue;
        const p = path.join(dir, e.name);
        if (e.isDirectory()) laufen(p); else alle.push(path.relative(ROOT, p).split(path.sep).join("/"));
      }
    };
    for (const d of ["src", "supabase", "scripts", "docs"]) if (fs.existsSync(path.join(ROOT, d))) laufen(path.join(ROOT, d));
    const zeilenZahl = new Map();
    const zahl = (f) => { if (!zeilenZahl.has(f)) zeilenZahl.set(f, fs.readFileSync(path.join(ROOT, f), "utf8").split("\n").length); return zeilenZahl.get(f); };
    const REF = /([A-Za-z0-9_./-]+\.(?:jsx?|mjs|sql|md|json|css))((?::\d+(?:-\d+)?)(?:\s*,\s*:\d+(?:-\d+)?)*)/g;
    const falsch = [];
    for (const doc of fs.readdirSync(AUDIT).filter((n) => n.endsWith(".md") && !AUSSER.has(n)).sort()) {
      fs.readFileSync(path.join(AUDIT, doc), "utf8").split("\n").forEach((zeileText, i) => {
        for (const m of zeileText.split("`").join("").matchAll(REF)) {
          let p = m[1];
          for (const pre of ["pose:", "niv4:"]) if (p.startsWith(pre)) p = p.slice(pre.length);
          while (p.startsWith(".") || p.startsWith("/")) p = p.slice(1);
          const kand = alle.filter((f) => (p.includes("/") ? f === p || f.endsWith("/" + p) : f.split("/").pop() === p));
          for (const n of m[2].matchAll(/:(\d+)(?:-(\d+))?/g)) {
            const hoch = Number(n[2] || n[1]);
            if (kand.some((f) => zahl(f) >= hoch)) continue;
            falsch.push(`${doc}:${i + 1} ${p}:${n[1]}${n[2] ? "-" + n[2] : ""}`);
          }
        }
      });
    }
    expect(falsch.filter((x) => !ERLAUBT.has(x))).toEqual([]);
  });
});
