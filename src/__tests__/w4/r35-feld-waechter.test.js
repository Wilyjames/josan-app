// ============================================================
//  R3.5 · A4 (27.10.2026) — WÄCHTER DER DISPO-PROJEKTION. Die Projektion
//  (Migration 20261029180500) nimmt Felder WEG ; ein Feld, das niemand
//  kennt, bliebe also sichtbar. Diese Bank liest den Code (src, ohne
//  Bänke) und sammelt jedes Top-Level-Feld, das er in state:verwaltung,
//  state:fuhrpark und state:notation SCHREIBT (sSet/set/setzen mit dem
//  Schlüssel ; Objekt direkt, über eine Variable oder eine Funktion,
//  deren return-Objekt geschrieben wird).
//   ① jedes geschriebene Feld steht in KLASSIFIZIERT — sonst rot :
//     « neues Feld klassifizieren (Gesundheit? Kosten? Personal?) » ;
//   ② eine Schreibstelle, deren Felder nicht lesbar sind, ist geprüft
//     eingetragen (Datei + Grund) — sonst rot ;
//   ③ KLASSIFIZIERT und die Dispo-Spec der Migration sagen dasselbe ;
//   ④ der Wächter selbst wird rot bei einem erfundenen Feld.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as espree from "espree";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SCHLUESSEL = ["state:verwaltung", "state:fuhrpark", "state:notation"];
const HINWEIS = "neues Feld klassifizieren (Gesundheit? Kosten? Personal?)";

// sichtbar : die Dispo liest es (ggf. ohne Unterfelder, siehe Spec) ;
// ausgenommen : die Dispo liest es nie ; kosten : nur mit Statistik-Menü.
const KLASSIFIZIERT = {
  "state:verwaltung": {
    sichtbar: ["dokumentTypen", "dokumentTypenDublettenVersion", "dokumentTypenStandardVersion", "maDokumente",
      "maFunktionen", "schulungen", "urlaubFreigaben"],
    ausgenommen: ["urlaubKonto", "urlaubVorlage", "uebertragVerfallGebucht", "medizinischZugriffe",
      "psaArtikel", "psaBestellungen", "psaArtikelPapierkorb", "psaBestellungenPapierkorb",
      "dokumentTypenPapierkorb", "schulungenPapierkorb"],
    kosten: ["kostenPositionen", "kostenPapierkorb"],
  },
  "state:fuhrpark": {
    sichtbar: ["dokumente", "einstellungen", "fahrzeuge", "fahrzeugeArchiv", "fuehrerscheine", "protokolle", "zuordnungen"],   // fuhrpark-f1 F1-2 (06.11.2026) : la fiche d'un véhicule retiré, comme fahrzeuge (+ date, auteur, motif)
    ausgenommen: ["fahrzeugAnfragen"],
    kosten: ["kfzKosten", "versicherungen", "ereignisse", "papierkorb"],   // papierkorb (24.12.2026) : was gelöscht wurde, Kosten inbegriffen ; nur fuhrpark.voll_lesen
  },
  "state:notation": {
    sichtbar: ["bewertungEreignisse", "regeln", "stellungnahmen"],
    ausgenommen: ["notenVorschlaege"],
    kosten: [],
  },
};
// Spec-Pfade ohne Schreibstelle im Code (Vorsorge, schadet nicht).
const NUR_IN_SPEC = { "state:notation": ["regelnVerlauf"] };

// Schreibstellen, deren Felder der Wächter nicht auflöst : geprüft, mit Grund.
const UNAUFGELOEST_GEPRUEFT = {};

// ---------- Leser des Codes ----------
const parse = (src) => espree.parse(src, { ecmaVersion: "latest", sourceType: "module", ecmaFeatures: { jsx: true }, loc: true });
function besuche(n, fn) {
  if (!n || typeof n.type !== "string") return;
  fn(n);
  for (const k in n) {
    if (k === "loc" || k === "parent") continue;
    const v = n[k];
    if (Array.isArray(v)) v.forEach((x) => besuche(x, fn));
    else if (v && typeof v.type === "string") besuche(v, fn);
  }
}

function alleQuellen(dir = path.join(WURZEL, "src"), aus = []) {
  for (const f of fs.readdirSync(dir)) {
    if (f === "__tests__" || f === "node_modules") continue;
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) alleQuellen(p, aus);
    else if (/\.(js|jsx)$/.test(f)) aus.push(p);
  }
  return aus;
}

// Funktionen nach Name, für « const W = f(...) ; sSet(KEY, W) » : erst die
// eigene Datei, sonst die Datei des Imports ; sonst bleibt die Stelle offen.
function funktionsIndex(quellen) {
  const cache = new Map();
  const nachDatei = new Map(quellen.map((q) => [q.datei, q]));
  return (name, datei, ast) => {
    const re = new RegExp(`\\bfunction\\s+${name}\\s*\\(|\\b(?:const|let)\\s+${name}\\s*=`);
    let ziel = nachDatei.get(datei);
    if (!re.test(ziel.src)) {
      ziel = null;
      for (const n of ast.body) {
        if (n.type !== "ImportDeclaration" || !n.source.value.startsWith(".")) continue;
        if (!n.specifiers.some((s) => s.local.name === name && s.type === "ImportSpecifier" && s.imported.name === name)) continue;
        const basis = path.resolve(path.dirname(datei), n.source.value);
        ziel = nachDatei.get(basis) || nachDatei.get(basis + ".js") || nachDatei.get(basis + ".jsx");
      }
      if (!ziel || !re.test(ziel.src)) return [];
    }
    const schl = `${ziel.datei}#${name}`;
    if (cache.has(schl)) return cache.get(schl);
    const treffer = [];
    {
      const { datei } = ziel;
      besuche(parse(ziel.src), (n) => {
        const ist = (n.type === "FunctionDeclaration" && n.id && n.id.name === name)
          || (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.id.name === name
            && n.init && /FunctionExpression$/.test(n.init.type));
        if (!ist) return;
        const fnk = n.type === "FunctionDeclaration" ? n : n.init;
        if (fnk.body.type === "ObjectExpression") treffer.push({ datei, obj: fnk.body });
        besuche(fnk.body, (r) => { if (r.type === "ReturnStatement" && r.argument && r.argument.type === "ObjectExpression") treffer.push({ datei, obj: r.argument }); });
      });
    }
    cache.set(schl, treffer);
    return treffer;
  };
}

/** Sammelt { schluessel: { feld: [ort] } } und die unaufgelösten Stellen. */
function felderLesen(quellen) {
  const felder = {}, offen = [];
  const funktion = funktionsIndex(quellen);
  const merke = (k, f, ort) => ((felder[k] ||= {})[f] ||= []).push(ort);
  for (const { datei, src } of quellen) {
    if (!SCHLUESSEL.some((k) => src.includes(k)) && !/\b(VERWALTUNG|FUHRPARK|NOTATION)_KEY\b/.test(src)) continue;
    const ast = parse(src);
    const konst = {}, objekte = {}, aufrufe = {};
    besuche(ast, (n) => {
      let name = null, wert = null;
      if (n.type === "VariableDeclarator" && n.id.type === "Identifier") { name = n.id.name; wert = n.init; }
      if (n.type === "AssignmentExpression" && n.operator === "=" && n.left.type === "Identifier") { name = n.left.name; wert = n.right; }
      if (!name || !wert) return;
      if (wert.type === "Literal" && SCHLUESSEL.includes(wert.value)) konst[name] = wert.value;
      if (wert.type === "ObjectExpression") (objekte[name] ||= []).push(wert);
      const ruf = wert.type === "AwaitExpression" ? wert.argument : wert;
      if (ruf && ruf.type === "CallExpression" && ruf.callee.type === "Identifier") (aufrufe[name] ||= []).push(ruf.callee.name);
    });
    const schluesselVon = (a) => {
      if (!a) return null;
      if (a.type === "Literal" && SCHLUESSEL.includes(a.value)) return a.value;
      if (a.type === "Identifier") return konst[a.name]
        || { VERWALTUNG_KEY: "state:verwaltung", FUHRPARK_KEY: "state:fuhrpark", NOTATION_KEY: "state:notation" }[a.name] || null;
      return null;
    };
    const ausObjekt = (o, k, ort) => {
      for (const p of o.properties) {
        if (p.type === "SpreadElement") continue; // trägt nur Bestehendes weiter
        if (p.computed) { offen.push({ k, ort, warum: "berechneter Schlüssel" }); continue; }
        merke(k, p.key.name ?? String(p.key.value), ort);
      }
    };
    const ausFunktion = (name, k, ort) => {
      const t = funktion(name, datei, ast);
      if (!t.length) return false;
      t.forEach(({ obj }) => ausObjekt(obj, k, ort));
      return true;
    };
    besuche(ast, (n) => {
      if (n.type !== "CallExpression") return;
      const c = n.callee;
      const name = c.type === "Identifier" ? c.name : c.type === "MemberExpression" && !c.computed ? c.property.name : null;
      if (!["sSet", "set", "setzen"].includes(name)) return;
      const k = schluesselVon(n.arguments[0]);
      if (!k) return;
      const v = n.arguments[1], ort = `${path.relative(WURZEL, datei)}:${n.loc.start.line}`;
      let gelesen = false;
      if (v && v.type === "ObjectExpression") { ausObjekt(v, k, ort); gelesen = true; }
      else if (v && v.type === "Identifier") {
        (objekte[v.name] || []).forEach((o) => { ausObjekt(o, k, ort); gelesen = true; });
        (aufrufe[v.name] || []).forEach((f) => { if (ausFunktion(f, k, ort)) gelesen = true; });
      } else if (v && v.type === "CallExpression" && v.callee.type === "Identifier") gelesen = ausFunktion(v.callee.name, k, ort);
      if (!gelesen) offen.push({ k, ort, warum: "Wert nicht lesbar" });
    });
  }
  return { felder, offen };
}

function unklassifiziert(felder) {
  const fehler = [];
  for (const [k, m] of Object.entries(felder)) {
    const kl = KLASSIFIZIERT[k];
    const bekannt = new Set([...kl.sichtbar, ...kl.ausgenommen, ...kl.kosten]);
    for (const [f, orte] of Object.entries(m)) if (!bekannt.has(f)) fehler.push(`${k} · ${f} (${orte[0]}) — ${HINWEIS}`);
  }
  return fehler;
}

// Die Dispo-Spec aus der Migration : Top-Level-Pfade ohne Recht / mit Recht.
function specAusMigration(schluessel) {
  const sql = fs.readFileSync(path.join(WURZEL, "supabase/migrations/20261029180500_r35_dispo_projektion.sql"), "utf8");
  const m = sql.match(new RegExp(`jsonb_build_object\\('dispo', '([^']*)'::jsonb\\)\\s*where grundschluessel = '${schluessel}'`));
  if (!m) throw new Error(`Dispo-Spec für ${schluessel} nicht gefunden`);
  const spec = JSON.parse(m[1]);
  const aus = { ausgenommen: [], kosten: [], teilweise: [] };
  for (const r of spec.ohne) {
    if (r.felder_ohne) { aus.teilweise.push(r.felder_ohne.pfad[0]); continue; }
    for (const p of r.pfade) {
      if (p.length > 1) aus.teilweise.push(p[0]);
      else (r.recht ? aus.kosten : aus.ausgenommen).push(p[0]);
    }
  }
  // Später dazugekommene Pfade : jede Migration, die eine Regel an diese Spec hängt, trägt sie als v_regel.
  for (const d of SPAETER[schluessel] || []) {
    const r = JSON.parse(fs.readFileSync(path.join(WURZEL, "supabase/migrations", d), "utf8").match(/v_regel constant jsonb := '([^']*)'/)[1]);
    for (const p of r.pfade) (r.recht ? aus.kosten : aus.ausgenommen).push(p[0]);
  }
  return aus;
}
const SPAETER = { "state:fuhrpark": ["20261224013000_fuhrpark_papierkorb_sicht_1224.sql"] };

const QUELLEN = alleQuellen().map((datei) => ({ datei, src: fs.readFileSync(datei, "utf8") }));
const sortiert = (a) => [...new Set(a)].sort();

describe("R3.5 · Wächter : jedes geschriebene Feld ist klassifiziert", () => {
  const { felder, offen } = felderLesen(QUELLEN);

  it("liest Schreibstellen für alle drei Schlüssel (nicht leer)", () => {
    for (const k of SCHLUESSEL) expect(Object.keys(felder[k] || {}).length, k).toBeGreaterThan(2);
  });

  it("① kein unbekanntes Feld", () => {
    expect(unklassifiziert(felder)).toEqual([]);
  });

  it("② jede unlesbare Schreibstelle ist geprüft eingetragen", () => {
    const neu = offen.filter((o) => !UNAUFGELOEST_GEPRUEFT[o.ort])
      .map((o) => `${o.k} · ${o.ort} : ${o.warum} — Felder prüfen, dann ${HINWEIS}`);
    expect(neu).toEqual([]);
  });

  it("③ KLASSIFIZIERT = Dispo-Spec der Migration", () => {
    for (const k of SCHLUESSEL) {
      const spec = specAusMigration(k), kl = KLASSIFIZIERT[k], nur = NUR_IN_SPEC[k] || [];
      expect(sortiert(kl.ausgenommen), `${k} ausgenommen`).toEqual(sortiert(spec.ausgenommen.filter((f) => !nur.includes(f))));
      expect(sortiert(kl.kosten), `${k} kosten`).toEqual(sortiert(spec.kosten));
      for (const f of spec.teilweise) expect(kl.sichtbar, `${k} · ${f} teilweise`).toContain(f);
      for (const f of nur) expect(Object.keys(felder[k] || {}), `${k} · ${f} nur Spec`).not.toContain(f);
    }
  });

  it("④ ein erfundenes Feld macht den Wächter rot, mit Hinweis", () => {
    const quelle = { datei: path.join(WURZEL, "src/erfunden.js"), src: [
      'import { VERWALTUNG_KEY } from "./x.js";',
      "const F = \"state:fuhrpark\";",
      "async function a(S) { await sSet(VERWALTUNG_KEY, { ...S, gesundheitsNotizen: [] }); }",
      "async function b(S) { let T = S; T = { ...T, tankKarteKosten: 1 }; await sSet(F, T); }",
      "function neuNotation(S) { return { ...S, personalBewertung: 3 }; }",
      'async function c(S) { const N = neuNotation(S); await sSet("state:notation", N); }',
    ].join("\n") };
    const { felder: f, offen: o } = felderLesen([quelle]);
    const rot = unklassifiziert(f);
    expect(rot).toHaveLength(3);
    expect(rot.join("\n")).toContain("state:verwaltung · gesundheitsNotizen");
    expect(rot.join("\n")).toContain("state:fuhrpark · tankKarteKosten");
    expect(rot.join("\n")).toContain("state:notation · personalBewertung");
    for (const z of rot) expect(z).toContain(HINWEIS);
    expect(o).toEqual([]);
    const unlesbar = felderLesen([{ ...quelle, src: 'async function d(S, w) { await sSet("state:verwaltung", w.pick(S)); }' }]);
    expect(unlesbar.offen).toHaveLength(1);
  });
});
