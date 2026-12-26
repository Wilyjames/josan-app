// =============================================================================
// scripts/rechte/rollen-inventar.mjs — K3-F2-UNTERKUNFT (29.10.2026, #36 6494173344)
// INVENTAR « ROLLEN FEST IM CODE » (Rechte-Regel ③, #20 6491613069) :
// jede Stelle, an der eine Entscheidung an einem ROLLENNAMEN hängt statt an
// einem Recht aus role_permissions. Nur lesend : liest die Quellen und (für
// SQL) das Schema, das PGlite aus supabase/migrations baut. Baut nichts um.
//
//   JS (src/, ohne Bänke und Demo-Daten) :
//     vergleich  — `drole === "lohn"`, `r !== "qm"` … (Bezeichner, der eine
//                  Rolle trägt, gegen einen Rollennamen) ;
//     liste      — `["master","chefin"].includes(drole)` (Liste im Ausdruck) ;
//     konstante  — `const X = ["master", …]` (nur Rollennamen) ; Verwendung
//                  in rechtOderStandard/hatRecht = Standardliste (Muster) ;
//     einzelkonstante — `const SIEHT_ALLE_DISPO = "master"`.
//   SQL (Schema nach allen Migrationen, Funktionskörper und Policies) :
//     sql        — Rollenname neben rolle/drole/role/aktuelle_rollen/
//                  benachrichtige_rolle/::rolle.
//
// Jede Stelle trägt eine Signatur OHNE Zeilennummer (Datei, Art, Text,
// Vorkommen) : die datierte Liste scripts/rechte/rollen-inventar-bestand.json
// hält die bestehenden ; die Bank rechte/rollen-inventar-wache meldet jede
// NEUE rot.
//
// Usage :
//   node scripts/rechte/rollen-inventar.mjs              → Tabelle (stdout)
//   node scripts/rechte/rollen-inventar.mjs --json       → Stellen als JSON (stdout)
//   node scripts/rechte/rollen-inventar.mjs --neu        → nur Stellen außerhalb der Liste ; EXIT 1, wenn es welche gibt
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

export const DROLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung",
  "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
export const SQL_ROLLEN = ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "einsatzplaner", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "materialwirtschaft", "ln_manager", "projektmanager", "unterkunft",
  "fahrgemeinschaft", "qualitaetsmanagement", ...DROLEN.filter((d) => !["teamleiter", "einsatzleiter", "statistiker", "kraftstoff",
    "fuhrpark", "verwaltung", "lohn", "projektmanager", "unterkunft", "fahrgemeinschaft"].includes(d))];
// `mitarbeiter` / `dispo` sind die KONTOART (MA oder Dispo), kein Recht : nicht gezählt.

const R = DROLEN.join("|");
const LIT = `["'](?:${R})["']`;
// ein Bezeichner, der eine Rolle trägt (drole, rolle, role, r, letzteRolle, akteur, p.drole …)
const ROLLEN_ID = String.raw`(?:[\w$]+\.)*(?:[\w$]*(?:[dD]role|[rR]olle|[rR]ole)[\w$]*|r|akteur)`;
const VERGLEICH = new RegExp(String.raw`(?<![\w$.])${ROLLEN_ID}\s*(?:===|!==|==|!=)\s*${LIT}|${LIT}\s*(?:===|!==|==|!=)\s*${ROLLEN_ID}(?![\w$])`, "g");
const LISTE = new RegExp(String.raw`\[\s*${LIT}(?:\s*,\s*${LIT})*\s*,?\s*\]\s*\.\s*(?:includes|indexOf|some|has)\(`, "g");
// eine Liste im Ausdruck (`const kann = [...].includes(drole)`) ist eine `liste`, keine Konstante
const KONSTANTE = new RegExp(String.raw`(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:Object\.freeze\(\s*)?(?:new Set\(\s*)?\[\s*${LIT}(?:\s*,\s*${LIT})*\s*,?\s*\](?!\s*\)?\s*\.\s*(?:includes|indexOf|some|has)\()`, "g");
// eine EINZELNE Rolle als Konstante (`SIEHT_ALLE_DISPO = "master"`), Name in Großbuchstaben (die
// Tutorial-Kapitel `const P = "lohn"` nennen nur ihr eigenes Profil)
const EINZEL = new RegExp(String.raw`(?:const|let|var)\s+([A-Z][A-Z0-9_]+)\s*=\s*${LIT}\s*;`, "g");
// Namen von Domänen, Query-Schlüsseln und Anzeige-Reihenfolgen tragen dieselben Wörter, sind aber kein Recht
const KEIN_RECHT_NAME = /DOMAENEN|_QK$|ORDER$/;
// Standardliste : als Rückfall an rechtOderStandard/hatRecht übergeben, oder als `standard:` eines
// Schreib-Bereichs (SCHREIB_BEREICHE → darfSchreiben, Überschreibung aus role_permissions)
const STANDARD_AUFRUF = /\b(?:rechtOderStandard|hatRecht|hatRechtOder\w*|rechtOder\w*)\s*\(|\bstandard\s*:/;
const EMPFAENGER_NAME = /EMPFAENGER|MELDEN_AN|REPLI|ESKALATION|BOXEN|_LESER$|LEITUNG$/;

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const rollenIn = (s, liste = DROLEN) => [...new Set([...String(s).matchAll(new RegExp(`["'](${liste.join("|")})["']`, "g"))].map((m) => m[1]))];

/** Die JS-Dateien des Inventars : git ls-files src/ ohne Bänke und Demo-Daten. */
export function jsDateien(root = process.cwd()) {
  const alle = execFileSync("git", ["ls-files", "src/*.js", "src/*.jsx"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 }).trim().split("\n").filter(Boolean);
  return alle.filter((f) => !/__tests__|\.test\.|\.demodata\.|\/demo\//.test(f)).sort();
}

/** Ohne Kommentare (Zeilen bleiben) : // … und /* … *\/ werden durch Leerzeichen ersetzt, Zeichenketten bleiben. */
export function ohneKommentare(src) {
  let aus = "", i = 0, s = null;
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (s) { aus += c; if (c === "\\") { aus += n || ""; i += 2; continue; } if (c === s) s = null; i += 1; continue; }
    if (c === '"' || c === "'" || c === "`") { s = c; aus += c; i += 1; continue; }
    if (c === "/" && n === "/") { while (i < src.length && src[i] !== "\n") { aus += " "; i += 1; } continue; }
    if (c === "/" && n === "*") { aus += "  "; i += 2; while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) { aus += src[i] === "\n" ? "\n" : " "; i += 1; } aus += "  "; i += 2; continue; }
    aus += c; i += 1;
  }
  return aus;
}

/** 26.12.2026 (66 falsche Treffer, `F`, `V`, `GELD` …) : heißt etwas nur zufällig wie die Rollenliste einer ANDEREN Datei ? Nur dann true, wenn die Datei den Namen
 *  selbst festlegt, ihn nicht importiert, und keine seiner Festlegungen einen Rollennamen oder eine bekannte Rollenliste trägt. Im Zweifel zählt die Stelle. */
export function gleicherNameOhneRollen(quelle, name, konstanten) {
  const n = name.replace(/\$/g, "\\$");
  if (new RegExp(String.raw`import\s[^;]*?\{[^}]*(?<![\w$])${n}(?![\w$])[^}]*\}\s*from`).test(quelle)) return false;
  const werte = [...quelle.matchAll(new RegExp(String.raw`(?:(?:const|let|var)\s+|[,(]\s*)${n}\s*=(?![=>])(?=([\s\S]{0,600}))`, "g"))].map((m) => m[1]);
  if (!werte.length) return false;
  const rolle = new RegExp(LIT), liste = new RegExp(String.raw`(?:(?<![\w$.])|\.\.\.)(?:${[...konstanten.keys()].filter((k) => k !== name && k.length > 3).map((k) => k.replace(/\$/g, "\\$")).join("|") || "(?!)"})(?![\w$])`);
  return werte.every((w) => { const eigen = w.split(/;|,\s*[A-Za-z_$][\w$]*\s*=(?![=>])/)[0]; return !rolle.test(eigen) && !liste.test(eigen); });
}

/** Alle JS-Stellen : { sig, art, datei, zeile, text, rollen, kategorie, name? }. */
export function jsStellen(root = process.cwd(), dateien = jsDateien(root)) {
  const stellen = [];
  const quellen = new Map(dateien.map((f) => [f, ohneKommentare(fs.readFileSync(path.join(root, f), "utf8"))]));
  const alles = [...quellen.values()].join("\n");
  const zeileVon = (s, idx) => s.slice(0, idx).split("\n").length;
  const konstanten = new Map();   // Name → Kategorie (alle Dateien)
  const zaehlerVon = new Map();
  for (const [f, s] of quellen) {
    const zaehler = new Map(); zaehlerVon.set(f, zaehler);
    const neu = (art, idx, text, extra = {}) => {
      const t = norm(text);
      const k = `${art}|${t}`;
      const n = (zaehler.get(k) || 0) + 1; zaehler.set(k, n);
      stellen.push({ sig: `${f}#${art}#${t}#${n}`, art, datei: f, zeile: zeileVon(s, idx), text: t, rollen: rollenIn(t), ...extra });
    };
    for (const m of s.matchAll(VERGLEICH)) neu("vergleich", m.index, m[0], { kategorie: "tor" });
    for (const m of s.matchAll(LISTE)) neu("liste", m.index, m[0], { kategorie: "tor" });
    for (const m of s.matchAll(EINZEL)) neu("einzelkonstante", m.index, m[0].replace(/^(?:const|let|var)\s+/, "").replace(/;$/, ""), { name: m[1], kategorie: "tor" });
    for (const m of s.matchAll(KONSTANTE)) {
      const name = m[1];
      if (KEIN_RECHT_NAME.test(name)) continue;
      const verw = new RegExp(String.raw`(?<![\w$])${name.replace(/\$/g, "\\$")}(?![\w$])`, "g");
      // die Verwendungen : jede Zeile mit dem Namen, ohne die Definition selbst (sie kann auf derselben Zeile stehen)
      const def = new RegExp(String.raw`(?:const|let|var)\s+${name.replace(/\$/g, "\\$")}\s*=`, "g");
      const zeilen = alles.split("\n").map((z) => z.replace(def, " ")).filter((z) => { verw.lastIndex = 0; return verw.test(z); });
      const standard = zeilen.some((z) => STANDARD_AUFRUF.test(z));
      const kategorie = standard ? "standardliste" : EMPFAENGER_NAME.test(name) ? "empfaenger" : "tor";
      neu("konstante", m.index, `${name} = ${m[0].slice(m[0].indexOf("["))}`, { name, kategorie });
      konstanten.set(name, kategorie);
    }
  }
  // verwendung — eine Rollen-Konstante DIREKT geprüft (`X.includes(drole)`) : auch eine Standardliste
  // umgeht so das Recht (Beispiel VERWALTUNG_RUECKWEG_ROLLEN.includes(rolle) neben rechtOderStandard)
  if (konstanten.size) {
    const namen = [...konstanten.keys()].map((n) => n.replace(/\$/g, "\\$")).join("|");
    const verw = new RegExp(String.raw`(?<![\w$.])(${namen})\s*\.\s*(?:includes|indexOf|some|has)\(\s*[^)]*\)`, "g");
    for (const [f, s] of quellen) {
      const zaehler = zaehlerVon.get(f), fremd = new Map();
      for (const m of s.matchAll(verw)) {
        if (!fremd.has(m[1])) fremd.set(m[1], gleicherNameOhneRollen(s, m[1], konstanten));
        if (fremd.get(m[1])) continue;
        const t = norm(m[0]);
        const k = `verwendung|${t}`;
        const n = (zaehler.get(k) || 0) + 1; zaehler.set(k, n);
        stellen.push({ sig: `${f}#verwendung#${t}#${n}`, art: "verwendung", datei: f, zeile: s.slice(0, m.index).split("\n").length,
          text: t, rollen: [], name: m[1], kategorie: konstanten.get(m[1]) === "empfaenger" ? "empfaenger" : "tor" });
      }
    }
  }
  return stellen;
}

// ----------------------------------------------------------------------------- SQL
const SQL_LIT = new RegExp(`'(${SQL_ROLLEN.join("|")})'`);
const SQL_KONTEXT = /\b(?:rolle|drole|droles|role|rollen|v_rolle|p_rolle|p_drole|p_role|aktuelle_rollen|benachrichtige_rolle|eskalation_rolle)\b|::\s*(?:public\.)?rolle\b|'\s*=\s*any\s*\(/i;
// spalte_pruefen(v_rolle, '<Spalte>', …) : die Spalte, geurteilt von plan_spalten_rechte (Tabelle), kein Rollenname
const SQL_KEIN_RECHT = /\bspalte_pruefen\s*\(/;
// Zuordnungen zwischen den beiden Namensräumen (drole ↔ rolle) und die Kontoart : kein Recht
export const SQL_ZUORDNUNG = new Set(["rolle_aus_drole", "drole_aus_rolle", "custom_access_token_hook", "rollen_von", "app_state_drole"]);

/** Alle SQL-Stellen aus einem Schema { fn: [{ sig, src }], pol: [{ sig, src }] }. */
export function sqlStellenAus(schema) {
  const stellen = [];
  for (const [art, liste] of [["funktion", schema.fn || []], ["policy", schema.pol || []]]) {
    for (const x of liste) {
      const name = x.sig.replace(/\(.*$/, "");
      const zaehler = new Map();
      const zeilen = x.src.split("\n").map((roh) => roh.replace(/--.*$/, ""));
      zeilen.forEach((z, i) => {
        // Kontext : diese Zeile und die drei davor (`benachrichtige_rolle(` ↵ `'einsatzleiter', …` ;
        // `insert … (…, eskalation_rolle)` ↵ `values (…, 'teamleiter')`)
        const kontext = zeilen.slice(Math.max(0, i - 3), i + 1).join(" ");
        if (!SQL_LIT.test(z) || !SQL_KONTEXT.test(kontext) || SQL_KEIN_RECHT.test(kontext)) return;
        const t = norm(z);
        const rollen = [...new Set([...t.matchAll(new RegExp(`'(${SQL_ROLLEN.join("|")})'`, "g"))].map((m) => m[1]))];
        // nur die Kontoart (mitarbeiter) : kein Recht
        if (rollen.every((r) => r === "mitarbeiter")) return;
        const n = (zaehler.get(t) || 0) + 1; zaehler.set(t, n);
        const kategorie = SQL_ZUORDNUNG.has(name) || /^uebernahme_/.test(name) ? "zuordnung"
          : /benachrichtige_rolle|eskalation_rolle|::\s*(?:public\.)?rolle\b/.test(kontext) && !/aktuelle_rollen|=\s*any/.test(t) ? "empfaenger" : "tor";
        stellen.push({ sig: `sql:${art}:${name}#${t}#${n}`, art: "sql", datei: `sql:${art}:${x.sig}`, zeile: i + 1, text: t, rollen, kategorie, name });
      });
    }
  }
  return stellen;
}

/** Das Schema nach allen Migrationen (PGlite) : Funktionskörper und Policies von public. */
export async function schemaLesen() {
  const { PGlite } = await import("@electric-sql/pglite");
  const { pgcrypto } = await import("@electric-sql/pglite/contrib/pgcrypto");
  const { DECOR, migrationsListe, spielen } = await import(pathToFileURL(path.join(process.cwd(), "src/__tests__/bugs947/l15/_pglite-dekor.js")).href);
  const db = new PGlite({ extensions: { pgcrypto } });
  try {
    await db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(db, f);
    const fn = (await db.query(`select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' sig, p.prosrc src
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind in ('f', 'p') order by 1`)).rows;
    const pol = (await db.query(`select tablename || '.' || policyname sig, coalesce(qual, '') || chr(10) || coalesce(with_check, '') src
      from pg_policies where schemaname = 'public' order by 1`)).rows;
    return { fn, pol };
  } finally { await db.close(); }
}

export const BESTAND = "scripts/rechte/rollen-inventar-bestand.json";
export function bestandLesen(root = process.cwd()) {
  return JSON.parse(fs.readFileSync(path.join(root, BESTAND), "utf8"));
}
/** Stellen, deren Signatur nicht in der datierten Liste steht. */
export function neueStellen(stellen, bestand) {
  const bekannt = new Set((bestand.stellen || []).map((s) => s.sig));
  return stellen.filter((s) => !bekannt.has(s.sig));
}

async function main() {
  const arg = new Set(process.argv.slice(2));
  const stellen = [...jsStellen(), ...sqlStellenAus(await schemaLesen())];
  if (arg.has("--json")) { process.stdout.write(JSON.stringify(stellen, null, 1) + "\n"); return; }
  const liste = arg.has("--neu") ? neueStellen(stellen, bestandLesen()) : stellen;
  for (const s of liste) console.log(`${s.kategorie.padEnd(13)} ${s.art.padEnd(9)} ${s.datei}:${s.zeile}  ${s.text.slice(0, 120)}`);
  const z = (k) => liste.filter((s) => s.kategorie === k).length;
  console.log(`${liste.length} Stelle(n) : tor ${z("tor")}, empfaenger ${z("empfaenger")}, standardliste ${z("standardliste")}, zuordnung ${z("zuordnung")}`);
  if (arg.has("--neu") && liste.length) process.exit(1);
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main().catch((e) => { console.error(String(e.message || e)); process.exit(2); });
