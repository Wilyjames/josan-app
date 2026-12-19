// ============================================================
//  C2-PREVISION-GLOSSAIRE (I166b, compte 2, 19.12.2026) — concept §13.4 sur la VRAIE source (rapport
//  docs/plan-1217/compte2/audit/PREVISION-GLOSSAIRE.md). Lecteur : src/modules/v2/ansicht/prognose134/prognoseEcht.js ;
//  écran : ansicht/prognose134/PrognoseEcht.jsx. Source : la table n3_prognose_ist (SELECT seul).
//  Le client supabase est simulé : from().select().gte().order().limit(). Données INVENTÉES au format de la table
//  (20261213660000_n3_prognose_ist.sql : iso_jahr, kw, art, genommen_am, montag, werte).
//  Banc : AUS = octet (client jamais appelé, rien rendu, personne n'importe) · AN + lecteur sain = valeur réelle ·
//  AN + lecteur en échec = « nicht gelesen » · contre-épreuve (Kopie forcée → rouge) · MA · graphe d'import sans paie ·
//  jour de Berlin (lancé en TZ=UTC et TZ=Europe/Berlin : même sortie).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
// alsProfil (anschluss/__tests__/_rechte.js) N'EST PLUS IMPORTÉ : _rechte.js → lib/rechteKatalog.js → lib/roles.js → la paie
// (lohnKontoProfile.js). Inutile ici : fix:rollen_recht_1219 est AUS, la porte du lecteur juge sur la liste PROFILE seule.
// _buehne.jsx (c2-echt-r-serie) N'EST PLUS IMPORTÉ : son graphe charge kraftstoff/material/verwaltung/statistik, qui importent la
// paie (lib/woche.js, lib/lohn.js…). Copies exactes de `text` et `KOPIE_SPUR`, vérifiées sur son texte (lu, jamais importé).
const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "14.12.2026, 18:00",
  "Baustelle A", "Baustelle B", "Tor 5", "k-fakt", "k-prog", "k-s-", "Übung (fiktiv)", "(erfunden)", "Übungsannahme", "Gerechnet auf einer Kopie",
  "data-v2-erfunden", "data-v2-simulation"];
const text = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
const kopieMarken = (html) => KOPIE_SPUR.filter((m) => html.includes(m));
// RÈGLE C1 (19.12, 07:44Z) : tout parcours de src/ écarte la paie AVANT de lire — pathspecs PAIE_AUSSCHLUSS pour git grep,
// PAIE_NAME testé sur le chemin avant tout stat ou lecture. Copies exactes de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs
// (vérifiées par le dernier test : le texte source est lu, jamais importé).
const PAIE_AUSSCHLUSS = [":(exclude,glob)**/lohn*", ":(exclude,glob)**/lohnsaetze*", ":(exclude)src/modules/lohn", ":(exclude,glob)src/lib/lohn*",
  ":(exclude,glob)**/AbwesenheitenView.jsx", ":(exclude,glob)**/woche.js", ":(exclude,glob)**/vertretungQuelle.js", ":(exclude,glob)**/lohnPruefung.js",
  ":(exclude,glob)**/maLohnSicht.js"];
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/;
import { prognoseEchtLesen, prognosenBewerten, V2_PROGNOSE_ECHT, KEIN_RECHT, TABELLE } from "../../modules/v2/ansicht/prognose134/prognoseEcht.js";
import { PrognoseEcht } from "../../modules/v2/ansicht/prognose134/PrognoseEcht.jsx";

const ECHT = "concept:v2_echte_daten_1217";
const JETZT = new Date("2026-12-19T10:00:00Z");
afterEach(() => { schalterLeserSetzen(null); });

const ZEILEN = [
  { iso_jahr: 2026, kw: 50, art: "abdeckung", genommen_am: "2026-11-30", montag: "2026-12-07", werte: { bedarf: 40, kapazitaet: 36, defizit: 4 } },
  { iso_jahr: 2026, kw: 50, art: "abdeckung", genommen_am: "2026-12-06", montag: "2026-12-07", werte: { bedarf: 40, kapazitaet: 38, defizit: 2 } },
  { iso_jahr: 2026, kw: 50, art: "abwesenheit", genommen_am: "2026-12-01", montag: "2026-12-07", werte: { sicher: { personen: 2, tage: 6 } } },
  { iso_jahr: 2026, kw: 51, art: "abdeckung", genommen_am: "2026-12-08", montag: "2026-12-14", werte: { defizit: 1 } },
  { iso_jahr: 2026, kw: 52, art: "abdeckung", genommen_am: "2026-12-10", montag: "2026-12-21", werte: { defizit: 3 } },
  { iso_jahr: 2026, kw: 52, art: "lohn", genommen_am: "2026-12-10", montag: "2026-12-21", werte: {} },   // illisible : verworfen
];

/** Le client de l'hôte, simulé. `daten` = tableau | "fehler" | "wurf" | autre. Compte les appels. */
function client(daten = ZEILEN, { ohneIstSpalten = false } = {}) {
  const c = { aufrufe: [] };
  c.from = (t) => ({ select: (sp) => ({ gte: (col, v) => ({ order: () => ({ limit: async (n) => {
    c.aufrufe.push(`${t}(${sp}).${col}>=${v}#${n}`);
    if (ohneIstSpalten && /ist_art/.test(sp)) return { data: null, error: { code: "42703", message: "column n3_prognose_ist.ist_art does not exist" } };
    if (daten === "wurf") throw new Error("Netz");
    if (daten === "fehler") return { data: null, error: { message: "nein" } };
    return { data: daten, error: null };
  } }) }) }) });
  c.rpc = async (name) => { c.aufrufe.push(`rpc:${name}`); return { data: null, error: { message: "nein" } }; };
  return c;
}
const AN = { [V2_PROGNOSE_ECHT]: "an", [ECHT]: "an" };
async function szene(daten, { k = AN, profil = "chefin", jetzt = JETZT, ohneIstSpalten = false } = {}) {
  schalterLeserSetzen(() => k);
  const c = client(daten, { ohneIstSpalten });
  const r = await prognoseEchtLesen(c, { profil, jetzt });
  const html = renderToStaticMarkup(h(PrognoseEcht, { r }));
  return { r, c, html, text: text(html) };
}
const MUSS = [
  /Prognosen gespeichert: 5 für 3 KW \(Abdeckung 4, Abwesenheit 1\) · fällig: 3 · auswertbar: 0 von 3 \(Ist nicht im Voraus festgelegt: nicht gemessen\) · 1 unlesbare Zeile\(n\) verworfen/,
  /KW 50\/2026 \(07\.12\.2026–13\.12\.2026\) · Abdeckung: 2 Prognosen, ausgegeben vom 30\.11\.2026 \(Horizont 7 Tage\) bis 06\.12\.2026 \(Horizont 1 Tag\) · Defizit 4 → 2 Schichten \(Revision −2 Schichten\) · Ergebnis unvollständig: Ist nicht gelesen/,
  /KW 50\/2026 \(07\.12\.2026–13\.12\.2026\) · Abwesenheit: 1 Prognose, ausgegeben am 01\.12\.2026 \(Horizont 6 Tage\) · Ergebnis unvollständig/,
  /KW 51\/2026 \(14\.12\.2026–20\.12\.2026\) · Abdeckung: 1 Prognose, ausgegeben am 08\.12\.2026 \(Horizont 6 Tage\) · erster Vergleich möglich am 21\.12\.2026/,
  /KW 52\/2026 \(21\.12\.2026–27\.12\.2026\) · Abdeckung: 1 Prognose, ausgegeben am 10\.12\.2026 \(Horizont 11 Tage\) · erster Vergleich möglich am 28\.12\.2026/,
  /Horizont 24 Std\.: 1 ausgegeben · 1 fällig · 0 auswertbar · mittlerer Fehler und Bias: nicht gemessen/,
  /Horizont 7 Tage: 3 ausgegeben · 2 fällig/, /Horizont 30 Tage: 1 ausgegeben · 0 fällig/,
  /n3_prognose_ist: gelesen/,
];
const fehlt = (t) => MUSS.filter((m) => !m.test(t)).map(String);
const VERBOTEN = /€|Krankheit|Urlaub|Lohn|lohn|\b\d+ ?h\b|px/;

describe("I166b · §13.4 sur la vraie source n3_prognose_ist", () => {
  it("AN + lecteur sain : la vraie valeur à l'écran, 0 marque de Kopie, ni €, ni motif ; SELECT seul, aucune RPC", async () => {
    const s = await szene(ZEILEN);
    expect(fehlt(s.text), s.text).toEqual([]);
    expect(kopieMarken(s.html)).toEqual([]);
    expect(s.text).not.toMatch(VERBOTEN);
    expect(s.c.aufrufe).toEqual([`${TABELLE}(iso_jahr,kw,art,genommen_am,montag,werte,ist_art,regel_version,quellen).montag>=2026-09-21#500`]);
    expect(s.text).toMatch(/Ergebnis unvollständig: Ist nicht gelesen · Ist-Definition: nicht gelesen/);   // I166c : colonnes nulles
  });
  it("AN + table lue mais vide : « keine Prognose gespeichert » (valeur réelle, pas « nicht gelesen »)", async () => {
    const s = await szene([]);
    expect(s.text).toMatch(/Für diesen Zeitraum ist keine Prognose gespeichert\. Erster Vergleich: nicht gemessen\./);
    expect(s.html).not.toContain("data-v2-nicht-gelesen");
  });
  it("AN + lecteur en échec (erreur, exception, pas un tableau) → « nicht gelesen », 0 [data-v2-kopie], aucune valeur inventée", async () => {
    for (const d of ["fehler", "wurf", null, { zeilen: ZEILEN }]) {
      const s = await szene(d);
      expect(s.text, String(d)).toMatch(/Gespeicherte Prognosen: nicht gelesen/);
      expect(s.text).toMatch(/n3_prognose_ist: nicht gelesen/);
      expect(s.html).toContain("data-v2-nicht-gelesen");
      expect(s.html.includes("data-v2-kopie")).toBe(false);
      expect(fehlt(s.text).length).toBe(MUSS.length);
    }
  });
  it("contre-épreuve : Kopie forcée (echte_daten absente) → rien lu, rien rendu : le contrôle est ROUGE", async () => {
    const s = await szene(ZEILEN, { k: { [V2_PROGNOSE_ECHT]: "an" } });
    expect(s.r).toEqual({ aus: true }); expect(s.c.aufrufe).toEqual([]); expect(s.html).toBe("");
    expect(fehlt(s.text).length).toBe(MUSS.length);
  });
  it("AUS (clé absente, « aus », « AN », true) → client jamais appelé, rien rendu (octet)", async () => {
    for (const k of [{}, { [ECHT]: "an" }, { [ECHT]: "an", [V2_PROGNOSE_ECHT]: "aus" }, { [ECHT]: "an", [V2_PROGNOSE_ECHT]: "AN" }, { [ECHT]: "an", [V2_PROGNOSE_ECHT]: true }]) {
      const s = await szene(ZEILEN, { k });
      expect(s.r).toEqual({ aus: true }); expect(s.c.aufrufe).toEqual([]); expect(s.html).toBe("");
    }
  });
  it("MA (et profils sans droit) : rien lu, aucune KW, aucun chiffre", async () => {
    for (const profil of ["mitarbeiter", "lohn", "disposition", ""]) {
      const s = await szene(ZEILEN, { profil });
      expect(s.c.aufrufe, profil).toEqual([]);
      expect(s.text, profil).toContain(KEIN_RECHT);
      expect(s.text, profil).not.toMatch(/KW|Prognosen gespeichert|Defizit/);
    }
  });
});

describe("I166b · le jour de Berlin (même sortie en TZ=UTC et TZ=Europe/Berlin)", () => {
  it("20.12.2026 23:30 UTC = lundi 21.12 à Berlin : la KW 51 est échue (« Ergebnis unvollständig ») ; 20:00 UTC : encore ouverte", async () => {
    const spaet = await szene(ZEILEN, { jetzt: new Date("2026-12-20T23:30:00Z") });
    expect(spaet.text).toMatch(/KW 51\/2026 \(14\.12\.2026–20\.12\.2026\) · Abdeckung: 1 Prognose, ausgegeben am 08\.12\.2026 \(Horizont 6 Tage\) · Ergebnis unvollständig: Ist nicht gelesen/);
    expect(spaet.text).toMatch(/fällig: 4 · auswertbar: 0 von 4/);
    expect(spaet.c.aufrufe[0]).toContain("montag>=2026-09-28");
    const frueh = await szene(ZEILEN, { jetzt: new Date("2026-12-20T20:00:00Z") });
    expect(frueh.text).toMatch(/KW 51\/2026 .* erster Vergleich möglich am 21\.12\.2026/);
    expect(frueh.text).toMatch(/fällig: 3 · auswertbar: 0 von 3/);
  });
  it("pur : prognosenBewerten ne dépend que du jour donné", () => {
    expect(prognosenBewerten(ZEILEN, "2026-12-19")).toEqual(prognosenBewerten([...ZEILEN].reverse(), "2026-12-19"));
  });
});

describe("I166b · personne n'importe ; graphe d'import sans paie", () => {
  it("aucun fichier de l'app n'importe le lecteur ni l'écran (app identique à l'octet)", () => {
    const importeure = execFileSync("git", ["grep", "--untracked", "-lE", "prognose134", "--", "src", ":(exclude,glob)**/__tests__/**", ...PAIE_AUSSCHLUSS], { encoding: "utf8" }).trim().split("\n").sort();
    expect(importeure.every((f) => /\/prognose134\//.test(f)), importeure.join()).toBe(true);
  });
  it("graphe d'import du lecteur et de l'écran : aucun fichier de paie atteint (jamais ouvert)", () => {
    const wurzel = process.cwd(), gesehen = new Set(), lohn = [];
    const relVon = (f) => path.relative(wurzel, f).split(path.sep).join("/");
    const loesen = (von, spec) => {
      const b = path.resolve(path.dirname(von), spec);
      for (const k of [b, `${b}.js`, `${b}.jsx`, path.join(b, "index.js")]) {
        if (PAIE_NAME.test(relVon(k))) return k;   // chemin de paie : nommé, jamais touché (ni stat, ni lecture)
        if (fs.existsSync(k) && fs.statSync(k).isFile()) return k;
      }
      return null;
    };
    const gehen = (f) => {
      const rel = path.relative(wurzel, f).split(path.sep).join("/");
      if (gesehen.has(rel)) return;
      gesehen.add(rel);
      if (PAIE_NAME.test(rel)) { lohn.push(rel); return; }   // AVANT toute lecture
      if (!/\.(m?js|jsx)$/.test(f)) return;
      for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:^|[\n;])\s*(?:import|export)\s[^"';]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)|(?:^|[\n;])\s*import\s*["']([^"']+)["']/g)) {
        const spec = m[1] || m[2] || m[3];   // imports sur plusieurs lignes, ou plusieurs par ligne (« ; »), compris
        if (!spec || !spec.startsWith(".")) continue;
        const z = loesen(f, spec); if (z) gehen(z);
      }
    };
    gehen(path.join(wurzel, "src/modules/v2/ansicht/prognose134/prognoseEcht.js"));
    gehen(path.join(wurzel, "src/modules/v2/ansicht/prognose134/PrognoseEcht.jsx"));
    expect(gesehen.size).toBeGreaterThan(3);
    expect(lohn).toEqual([]);
  });
  it("la migration de la source : REVOKE puis GRANT SELECT seul, RLS, policy bureau (aucune porte neuve)", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213660000_n3_prognose_ist.sql"), "utf8");
    expect(sql).toContain("revoke all on table public.n3_prognose_ist from public, anon, authenticated;");
    expect(sql).toContain("grant select on table public.n3_prognose_ist to authenticated;");
    expect(sql).not.toMatch(/grant (insert|update|delete|all)[^;]*on table public\.n3_prognose_ist/i);
    expect(sql).toContain("alter table public.n3_prognose_ist enable row level security;");
    expect(sql).toMatch(/create policy n3_prognose_ist_lesen on public\.n3_prognose_ist for select to authenticated using \(public\.n3_prognose_ist_darf\(\)\)/);
  });
});

describe("I166c · colonnes de l'Ist proposées (ist_art, regel_version, quellen)", () => {
  const MIT = ZEILEN.map((z) => (z.kw === 50 && z.art === "abdeckung" ? { ...z, ist_art: "plan", regel_version: "bedarfsprognose 2026-12", quellen: ["weekEinsaetze", "stammdaten", "Böse Quelle!"] } : z));
  it("colonnes lues et remplies → « Ist festgelegt » (nom, règle, sources filtrées) ; l'erreur reste « nicht gelesen »", async () => {
    const s = await szene(MIT);
    expect(s.text).toMatch(/KW 50\/2026 \(07\.12\.2026–13\.12\.2026\) · Abdeckung: 2 Prognosen.* · Ergebnis unvollständig: Ist nicht gelesen · Ist festgelegt: Plan nach der Woche \(Regel bedarfsprognose 2026-12, Quellen: weekEinsaetze, stammdaten\)/);
    expect(s.text).toMatch(/auswertbar: 0 von 3 \(Ist im Voraus festgelegt: 2 von 5; Ist-Wert: nicht gelesen\)/);
    expect(s.text).toMatch(/KW 50\/2026 \(07\.12\.2026–13\.12\.2026\) · Abwesenheit: .* · Ist-Definition: nicht gelesen/);
    expect(s.text).not.toMatch(/Böse/);
  });
  it("une seule photographie sans ist_art dans la KW → toute la KW « Ist-Definition: nicht gelesen »", async () => {
    const s = await szene(MIT.map((z) => (z.genommen_am === "2026-12-06" ? { ...z, ist_art: null } : z)));
    expect(s.text).toMatch(/KW 50\/2026 \(07\.12\.2026–13\.12\.2026\) · Abdeckung: 2 Prognosen.* · Ist-Definition: nicht gelesen/);
    expect(s.text).toMatch(/Ist nicht im Voraus festgelegt: nicht gemessen/);
  });
  it("base sans les colonnes (42703) → la lecture d'origine, même valeur réelle, « nicht gelesen » pour les colonnes", async () => {
    const s = await szene(ZEILEN, { ohneIstSpalten: true });
    expect(fehlt(s.text), s.text).toEqual([]);
    expect(s.text).toMatch(/ist_art, regel_version, quellen: nicht gelesen/);
    expect(s.c.aufrufe.length).toBe(2);
    expect(s.c.aufrufe[1]).toContain("(iso_jahr,kw,art,genommen_am,montag,werte).");
  });
});

describe("I166b · garde paie du banc lui-même", () => {
  it("PAIE_AUSSCHLUSS et PAIE_NAME = les copies de référence (d2-alt-spuren.mjs, lu comme texte)", () => {
    const quelle = fs.readFileSync(path.join(process.cwd(), "docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs"), "utf8");
    expect(quelle.replace(/\s+/g, " ")).toContain(`export const PAIE_AUSSCHLUSS = ${JSON.stringify(PAIE_AUSSCHLUSS).replace(/","/g, '", "')};`);
    expect(quelle).toContain(`export const PAIE_NAME = ${PAIE_NAME.toString()};`);
  });
  it("text et KOPIE_SPUR = les copies de c2-echt-r-serie-1219/_buehne.jsx (lu comme texte, jamais importé)", () => {
    const quelle = fs.readFileSync(path.join(process.cwd(), "src/__tests__/c2-echt-r-serie-1219/_buehne.jsx"), "utf8");
    expect(quelle).toContain(`export const text = ${text.toString()};`);
    for (const m of KOPIE_SPUR) expect(quelle).toContain(JSON.stringify(m));
    expect((quelle.match(/export const KOPIE_SPUR = \[([^\]]*)\]/) || [, ""])[1].match(/"[^"]*"/g).length).toBe(KOPIE_SPUR.length);
  });
  it("contre-épreuve : PAIE_NAME reconnaît chaque chemin de paie, et pas le lecteur", () => {
    for (const p of ["src/lib/woche.js", "src/modules/lohn/x.js", "src/lib/lohnsaetze.js", "src/x/AbwesenheitenView.jsx", "src/a/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/a/lohnPruefung.js"]) expect(PAIE_NAME.test(p), p).toBe(true);
    expect(PAIE_NAME.test("src/modules/v2/ansicht/prognose134/prognoseEcht.js")).toBe(false);
  });
});
