#!/usr/bin/env node
// ============================================================
//  K4-PERF-MESSUNG · 29.10.2026 — MESS-HÜLLE um scripts/r355/boot-zeit.mjs
//  (Koordinator #43 6501224852, Punkt 11). MESSWERKZEUG, KEIN APP-CODE.
//
//  Ein Block = EIN Aufruf von boot-zeit.mjs für alle Rollen × Geräte mit
//  1 + N Läufen je (Rolle, Gerät). Der ERSTE Lauf je (Rolle, Gerät) ist der
//  Vorlauf und wird VERWORFEN ; gezählt werden die N folgenden (Median,
//  min–max). Die Bank selbst macht zusätzlich ihren master-Vorlauf (Prozess
//  warm). Zwei Blöcke : Rollen vorwärts, dann rückwärts (Gegenprobe).
//  Last : vor jedem Block wird gewartet, bis 10 s lang höchstens --last-max
//  FREMDE CPU-Kerne belegt sind (/proc/stat minus Prozessbaum der Bank) ; je
//  Lauf wird die fremde Last im Laufenster mitgeschrieben. Gruppen (Rolle,
//  Gerät) mit einem gezählten Lauf über --last-max werden in einem frischen
//  Bank-Aufruf (wieder mit Vorlauf) nachgeholt und ersetzt ; protokolliert.
//
//    node scripts/k4/boot-messung.mjs [--laeufe 3] [--rollen a,b,…] [--geraete desktop,390]
//        [--bloecke vor,rueck] [--aus /home/user/perfmess] [--dist <dir>] [--neu-bauen]
//        [--last-max 1] [--last-warten 1800] [--nachholen 3] [--ma-schlank an|aus (an boot-zeit, eigener --dist)]
//        [--dokumente kv|dual|tables] [--nachlauf 3000]   (an boot-zeit durchgereicht)
//    node scripts/k4/boot-messung.mjs --selbsttest
//
//  NUR LOCALHOST : Exit 2, wenn ein Argument eine Adresse außerhalb von
//  localhost nennt, wenn der Build in --dist eine andere Supabase-Adresse als
//  die Schein-Adresse der Bank trägt, oder wenn ein Lauf Anfragen nach außen
//  zählt (boot-zeit « fremd »). Exit 3 : Last blieb über --last-max (--last-warten s).
//  Exit 0 heißt « gemessen », nicht « unter 5 s » : die Bank-Schwelle steht je Block
//  in exit_bank, Reste unter Last in unter_last (Schlusszeile fasst beides zusammen).
//  DONNÉES INVENTÉES (Welt der boot-bank).
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, execSync } from "node:child_process";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const BANK_HOST = "bank.supabase.co";

/** Nur localhost : liefert die erste fremde Adresse in den Texten, sonst null. */
export function fremdeAdresse(texte) {
  for (const t of texte) {
    for (const m of String(t).matchAll(/[a-z][a-z0-9+.-]*:\/\/([^/:\s"'`]+)/gi)) {
      const h = m[1].toLowerCase();
      if (h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h.endsWith(".localhost") || h === BANK_HOST) continue;
      return m[0];
    }
  }
  return null;
}

/** Ist der Build für die Bank gebaut (Staging-Ziel = Schein-Adresse) ? Die Produktions-Adresse steht in JEDEM
 *  Build (Zieltabelle) ; die Bank läuft unter *.staging.localhost und wählt Staging. Was dennoch nach außen will,
 *  bricht boot-zeit ab und zählt es (« fremd ») — das prüft die Hülle nach jedem Block. */
export function bankBuild(text) {
  return /staging:\{url:`https:\/\/bank\.supabase\.co`/.test(String(text));
}

/** min/max der gezählten Läufe ; ein nie bedienbarer Lauf (null) zählt nicht als 0. Kein Wert → null. */
export function spanne(laeufe) {
  const w = laeufe.filter((v) => v != null);
  return w.length ? { min: Math.min(...w), max: Math.max(...w) } : { min: null, max: null };
}

/** Alte Rohdatei vor dem Lauf entfernen : stürzt die Bank ab, bevor sie schreibt, liest die Hülle sonst eine alte. */
export function altesRohLoeschen(json) {
  fs.rmSync(json, { force: true });
}

if (flag("selbsttest")) {
  const f = [];
  if (fremdeAdresse(["--dist", "/tmp/x", "http://bank.staging.localhost:4000/"]) !== null) f.push("localhost abgelehnt");
  if (fremdeAdresse(["--x", "https://abc.supabase.co/rest"]) === null) f.push("fremde Supabase durchgelassen");
  if (fremdeAdresse(["https://josan.example.org"]) === null) f.push("fremder Host durchgelassen");
  if (bankBuild("var a={produktion:{url:`https://p.supabase.co`},staging:{url:`https://wxyz.supabase.co`}}")) f.push("fremder Staging-Build durchgelassen");
  if (!bankBuild("var a={produktion:{url:`https://p.supabase.co`},staging:{url:`https://bank.supabase.co`,key:`k`}}")) f.push("Bank-Build abgelehnt");
  const s1 = spanne([5100, null, 4000]);
  if (s1.min !== 4000 || s1.max !== 5100) f.push("nie bedienbar zählt als 0 in min/max");
  const s2 = spanne([null, null]);
  if (s2.min !== null || s2.max !== null) f.push("ganz nie bedienbar ohne null");
  const alt = path.join(os.tmpdir(), `boot-messung-selbsttest-${process.pid}.json`);
  fs.writeFileSync(alt, "{}"); altesRohLoeschen(alt);
  if (fs.existsSync(alt)) { f.push("alte Rohdatei bleibt liegen"); fs.rmSync(alt, { force: true }); }
  console.log(f.length ? "SELBSTTEST ROT: " + f.join(", ") : "SELBSTTEST GRÜN");
  process.exit(f.length ? 1 : 0);
}

const nein = fremdeAdresse(process.argv.slice(2));
if (nein) { console.error("NUR LOCALHOST: fremde Adresse im Aufruf: " + nein); process.exit(2); }

const ROOT = process.cwd();
const BANK = path.join(ROOT, "scripts/r355/boot-zeit.mjs");
if (!fs.existsSync(BANK)) { console.error("boot-zeit.mjs fehlt (aus dem Repo-Wurzelverzeichnis starten)"); process.exit(2); }
const { KONTEN } = await import(path.join(ROOT, "scripts/r33/boot-bank/welt.mjs"));
const ROLLEN = String(arg("rollen", KONTEN.map((k) => k.drole).join(","))).split(",");
const GERAETE = String(arg("geraete", "desktop,390")).split(",");
const LAEUFE = Number(arg("laeufe", 3));
const BLOECKE = String(arg("bloecke", "vor,rueck")).split(",");
const AUS = arg("aus", "/home/user/perfmess");
const DIST = path.resolve(arg("dist", "/home/user/perfmess-dist"));
const LAST_MAX = Number(arg("last-max", 1));          // fremde CPU-Kerne (Mittel) ; darüber gilt ein Lauf als « unter Last »
const LAST_WARTEN = Number(arg("last-warten", 1800)) * 1000;
const NACHHOLEN = Number(arg("nachholen", 3));      // Runden für Gruppen unter Last
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Last : CPU-Zeit der ganzen Maschine (/proc/stat) minus der eigenen Prozesse (Baum der Bank, inkl. geernteter Kinder) ---
const HZ = 100;
function cpuGesamt() {
  const f = fs.readFileSync("/proc/stat", "utf8").split("\n")[0].trim().split(/\s+/).slice(1).map(Number);
  return f[0] + f[1] + f[2] + f[5] + f[6] + f[7];   // user nice system irq softirq steal
}
function cpuBaum(wurzel) {
  if (!wurzel) return 0;
  const kinder = new Map(); const zeit = new Map();
  for (const d of fs.readdirSync("/proc")) {
    if (!/^\d+$/.test(d)) continue;
    try {
      const t = fs.readFileSync(`/proc/${d}/stat`, "utf8"); const r = t.slice(t.lastIndexOf(")") + 2).split(" ");
      const ppid = Number(r[1]); zeit.set(Number(d), Number(r[11]) + Number(r[12]) + Number(r[13]) + Number(r[14]));
      if (!kinder.has(ppid)) kinder.set(ppid, []); kinder.get(ppid).push(Number(d));
    } catch { /* Prozess weg */ }
  }
  let sum = 0; const offen = [wurzel];
  while (offen.length) { const p = offen.pop(); sum += zeit.get(p) || 0; offen.push(...(kinder.get(p) || [])); }
  return sum;
}
/** Messer : fremde Kerne seit dem letzten Aufruf. */
function lastMesser(wurzel = null) {
  let a = { t: performance.now(), g: cpuGesamt(), e: cpuBaum(wurzel) };
  let eigenMax = a.e;
  return () => {
    const b = { t: performance.now(), g: cpuGesamt(), e: cpuBaum(wurzel) };
    // Stirbt ein eigener Prozess ungeerntet, fällt seine Zeit aus der Summe : nie unter das bisherige Maximum zählen.
    const e = Math.max(b.e, eigenMax); const de = e - eigenMax; eigenMax = e;
    const dt = (b.t - a.t) / 1000;
    const r = { fremd: +Math.max(0, ((b.g - a.g) - de) / HZ / dt).toFixed(2), eigen: +(de / HZ / dt).toFixed(2), s: +dt.toFixed(1) };
    a = b; return r;
  };
}

function last() {
  const [l1, l5, l15] = os.loadavg();
  let top = [];
  try {   // nur Prozessnamen, keine Argumente (keine Geheimnisse im Log)
    top = execSync("ps -eo pcpu=,comm= --sort=-pcpu", { encoding: "utf8" }).trim().split("\n").slice(0, 6).map((z) => z.trim().replace(/\s+/, " "));
  } catch { /* ps fehlt */ }
  return { zeit: new Date().toISOString(), l1: +l1.toFixed(2), l5: +l5.toFixed(2), l15: +l15.toFixed(2), nproc: os.availableParallelism(), top };
}

/** Warten, bis 10 s lang höchstens LAST_MAX fremde Kerne belegt sind. */
async function ruhigWarten() {
  const bis = Date.now() + LAST_WARTEN;
  for (;;) {
    const m = lastMesser(); await warten(10000); const f = m().fremd;
    if (f <= LAST_MAX) return { ...last(), fremd_kerne_10s: f };
    if (Date.now() > bis) return { ...last(), fremd_kerne_10s: f, zu_laut: true };
    console.error(`[last] ${f} fremde Kerne > ${LAST_MAX}, warte`); await warten(20000);
  }
}

function bankLaufen(name, rollen, geraete, neuBauen) {
  const json = `${AUS}-${name}.json`;
  altesRohLoeschen(json);
  const log = fs.createWriteStream(`${AUS}-${name}.log`);
  const args = [BANK, "--rollen", rollen.join(","), "--geraete", geraete.join(","), "--laeufe", String(LAEUFE + 1), "--dist", DIST, "--json", json, "--verbose"];
  if (neuBauen) args.push("--neu-bauen");
  if (arg("ma-schlank")) args.push("--ma-schlank", arg("ma-schlank"));   // nur Build-Wert der Bank (lokal), kein Schalter irgendwo
  if (arg("dokumente")) args.push("--dokumente", arg("dokumente"));   // read_from["kvs:dokumente"] der Bank-Welt (PGlite, lokal)
  if (arg("nachlauf")) args.push("--nachlauf", arg("nachlauf"));
  log.write("# node " + args.map((a) => path.relative(ROOT, a) || a).join(" ") + "\n");
  const jeLauf = [];   // je Lauf (Reihenfolge wie roh.alle) : fremde/eigene Kerne im Fenster seit dem vorigen Lauf
  return new Promise((fertig) => {
    const p = spawn(process.execPath, args, { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
    const messen = lastMesser(p.pid);
    const proben = [];
    const uhr = setInterval(() => proben.push(messen()), 1000);
    let rest = "";
    p.stdout.on("data", (d) => { log.write(d); process.stdout.write(d); });
    p.stderr.on("data", (d) => {
      log.write(d); rest += d;
      const z = rest.split("\n"); rest = z.pop();
      for (const l of z) if (l.startsWith('{"rolle"')) {
        proben.push(messen()); const w = proben.splice(0);
        const s = w.reduce((a, x) => a + x.s, 0) || 1;
        jeLauf.push({ fremd: +(w.reduce((a, x) => a + x.fremd * x.s, 0) / s).toFixed(2), fremd_max: Math.max(...w.map((x) => x.fremd)), eigen: +(w.reduce((a, x) => a + x.eigen * x.s, 0) / s).toFixed(2), l1: +os.loadavg()[0].toFixed(2) });
      }
    });
    p.on("close", (code) => { clearInterval(uhr); log.end(); fertig({ code, json, jeLauf }); });
  });
}

const median = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const kenn = ["maske", "klick", "bedienbar", "login_bis_bedienbar", "statisch_kb_gz", "supabase_n", "supabase_kb_gz", "supabase_kb_roh", "gesamt_kb_roh", "dok_n", "dok_kb_roh", "wellen", "lt_summe", "lt_max"];

function buildPruefen() {
  if (!fs.existsSync(path.join(DIST, "assets"))) return;
  const js = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(path.join(DIST, "assets", f), "utf8")).join("\n");
  if (!bankBuild(js)) { console.error("NUR LOCALHOST: der Build in --dist ist nicht für die Bank gebaut (Staging-Ziel ≠ Schein-Adresse)."); process.exit(2); }
}

/** Ein Aufruf der Bank ; liefert die Zeilen je (Rolle, Gerät), Vorlauf verworfen. */
async function block(name, rollen, geraete, neuBauen) {
  if (!neuBauen) buildPruefen();
  const vorher = await ruhigWarten();
  if (vorher.zu_laut) { console.error(`[last] ${name}: blieb über ${LAST_MAX} fremden Kernen — keine Messung.`); process.exit(3); }
  const t = Date.now();
  const { code, json, jeLauf } = await bankLaufen(name, rollen, geraete, neuBauen);
  if (neuBauen) buildPruefen();
  if (code === 2 || !fs.existsSync(json)) { console.error(`BANK KAPUTT in ${name} (Exit ${code})`); process.exit(2); }
  const roh = JSON.parse(fs.readFileSync(json, "utf8"));
  if (roh.alle.some((x) => x.fremd > 0)) { console.error("NUR LOCALHOST: Anfragen nach außen gezählt."); process.exit(2); }
  roh.alle.forEach((x, i) => { x.last = jeLauf[i] || null; });
  fs.writeFileSync(json, JSON.stringify(roh));   // Rohdaten mit der Last je Lauf
  const zeilen = [];
  for (const geraet of geraete) for (const rolle of rollen) {
    const l = roh.alle.filter((x) => x.rolle === rolle && x.geraet === geraet);
    const gez = l.slice(1);
    const z = { rolle, geraet, block: name, vorlauf_bedienbar: l[0] ? l[0].bedienbar : null, laeufe: gez.map((x) => x.bedienbar), fremd_kerne: gez.map((x) => x.last && x.last.fremd), eigen_kerne: gez.map((x) => x.last && x.last.eigen) };
    for (const k of kenn) z[k] = median(gez.map((x) => x[k]).filter((v) => v != null));
    Object.assign(z, spanne(z.laeufe));
    z.unter_last = gez.some((x) => !x.last || x.last.fremd > LAST_MAX);
    zeilen.push(z);
  }
  const b = { exit_bank: code, dauer_s: Math.round((Date.now() - t) / 1000), last_vorher: vorher, last_nachher: last(), rtt: roh.rtt, bw: roh.bw, cpu_390: roh.cpu, json, zeilen };
  console.log(`[block ${name}] ${b.dauer_s} s, vorher ${vorher.fremd_kerne_10s} fremde Kerne (l1 ${vorher.l1}/${vorher.nproc}), unter Last: ${zeilen.filter((z) => z.unter_last).map((z) => z.rolle + "/" + z.geraet).join(",") || "keine"}`);
  for (const z of zeilen) console.log(`${name} ${z.geraet.padEnd(7)} ${z.rolle.padEnd(16)} Median ${z.bedienbar} (${z.min}–${z.max}) Vorlauf ${z.vorlauf_bedienbar} fremd ${z.fremd_kerne.join("/")} eigen ${median(z.eigen_kerne)}${z.unter_last ? " UNTER LAST" : ""}`);
  return b;
}

const ergebnis = { bank: "scripts/r355/boot-zeit.mjs", laeufe_gezaehlt: LAEUFE, vorlauf_je_rolle: 1, last_max_fremde_kerne: LAST_MAX, dist: DIST, bloecke: {}, nachgeholt: [] };
let gebaut = !flag("neu-bauen");
for (const b of BLOECKE) {
  const rollen = b === "rueck" ? [...ROLLEN].reverse() : ROLLEN;
  ergebnis.bloecke[b] = await block(b, rollen, GERAETE, !gebaut);
  gebaut = true;
  // Gruppen unter Last : einzeln nachholen (frischer Bank-Prozess, wieder mit Vorlauf), bis ruhig oder NACHHOLEN erschöpft.
  for (let runde = 1; runde <= NACHHOLEN; runde++) {
    const laut = ergebnis.bloecke[b].zeilen.filter((z) => z.unter_last);
    if (!laut.length) break;
    for (const geraet of GERAETE) {
      const r = laut.filter((z) => z.geraet === geraet).map((z) => z.rolle);
      if (!r.length) continue;
      const n = await block(`${b}-nach${runde}-${geraet}`, r, [geraet], false);
      for (const z of n.zeilen) {
        const i = ergebnis.bloecke[b].zeilen.findIndex((y) => y.rolle === z.rolle && y.geraet === z.geraet);
        ergebnis.nachgeholt.push({ block: b, runde, rolle: z.rolle, geraet, ersetzt: ergebnis.bloecke[b].zeilen[i].laeufe, durch: z.laeufe, unter_last: z.unter_last, last_vorher: n.last_vorher });
        ergebnis.bloecke[b].zeilen[i] = z;
      }
    }
  }
}
fs.writeFileSync(`${AUS}-ergebnis.json`, JSON.stringify(ergebnis, null, 1));
console.log("→ " + `${AUS}-ergebnis.json`);
const schwelle = Object.entries(ergebnis.bloecke).filter(([, b]) => b.exit_bank !== 0).map(([n, b]) => `${n} (Bank-Exit ${b.exit_bank})`);
const nochLaut = Object.values(ergebnis.bloecke).flatMap((b) => b.zeilen.filter((z) => z.unter_last).map((z) => z.rolle + "/" + z.geraet));
console.log(`Exit 0 = gemessen, nicht = unter 5 s. Bank-Schwelle verfehlt: ${schwelle.join(", ") || "nein"}. Noch unter Last: ${nochLaut.join(", ") || "keine"}.`);
