// C2-KONZEPT-OPTIMUM · 23.12.2026 — L'ÉGALITÉ : m1, m3, m4, m6, m8 (scripts d'origine) contre les Teile pruefungen, machbarkeit, wochenpruefung,
// wirtschaft, autopilot, motorstand, motorwerte. Même monde INVENTÉ, même minute gelée, lecture seule.
//   BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/gleich-optimum.mjs --ausfuhr <…/planspiel-direkt-1223/ausfuhr> --karte <CLES-….tsv> [--leer] [--ohne] [--ohnefz] [--jetzt 2026-12-31T23:30:00+01:00] [--seite <kern.js>]
import path from "node:path"; import { skriptBank } from "./skript-bank.mjs";
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1]; }, A = path.resolve(arg("ausfuhr")), LEER = process.argv.includes("--leer"), g = globalThis;
const B = await skriptBank({ karte: arg("karte"), huelle: path.join(A, "huelle.mjs") }), q = async (s, p) => (await B.db.query(s, p)).rows;
const chef = (await q("select name from public.profiles where drole='chefin' limit 1"))[0]; (await B.lade("/src/lib/verlauf.js")).setVerlaufAkteur({ name: chef.name || "Bank", drole: "chefin", rolle: "Bank" }); await (await B.lade("/src/lib/rechte.js")).rechteLaden(B.sb);
// deux jours de suite refusés par une personne INVENTÉE, avec l'empreinte de la Schicht (sinon le refus est « ancien », non jugé) ; --ohne : aucun
const heute0 = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()), wt = (new Date(heute0 + "T12:00:00Z").getUTCDay() + 6) % 7, OHNE = process.argv.includes("--ohne"); let geplant = null;
if (!OHNE) { const z = (await q("select value from public.app_state where key='state:conf2'"))[0], c = z && (typeof z.value === "string" ? JSON.parse(z.value) : z.value), mo = new Date(Date.parse(heute0 + "T12:00:00Z") - wt * 864e5).toISOString().slice(0, 10);
  for (const [k, w] of Object.entries(c || {})) { if (geplant || !w.schichten) continue; const l = Object.entries(w.schichten).filter(([, e]) => e.snap && e.st === "bestaetigt" && JSON.stringify(e.snap).includes(mo.slice(0, 4))).map(([s, e]) => [s, e, +/:t(\d)/.exec(s)[1]]).filter(([, e, d]) => d > wt && k.startsWith(mo.slice(8, 10) + "." + mo.slice(5, 7)));
    const i = l.findIndex(([, , d]) => l.some((y) => y[2] === d + 1)); if (i < 0) continue; const paar = [l[i], l.find((y) => y[2] === l[i][2] + 1)]; for (const [, e] of paar) e.st = "abgelehnt"; geplant = paar.map((x) => x[2]); }
  if (geplant) await q("update public.app_state set value=$1 where key='state:conf2'", [z && typeof z.value === "string" ? JSON.stringify(c) : c]); console.log("  geplante Absagen, Tage:", geplant); }
// la file des faits, chargée comme la coque de l'app le fait (le Teil ne la relit pas)
await (await B.lade("/src/modules/zwillingZustand/laden.js")).zustandLesen({ an: () => true });
for (const f of ["s1", "f/g0"]) await B.skript(path.join(A, f + ".js"));
await (await B.lade("/src/modules/v2/anschluss/QuellenBand.jsx")).zusatzAnstossen({ sofort: true });   // Fuhrpark, Material, Unterkunft : l'app les lit quand un écran du plan s'ouvre
for (const f of ["f/kurz", "f/g3"]) await B.skript(path.join(A, f + ".js"));

const D0 = Date, jetzt = arg("jetzt") ? D0.parse(arg("jetzt")) : Math.floor(D0.now() / 60000) * 60000 + 1000; let fest = null;
g.Date = class extends D0 { constructor(...a) { if (a.length || fest == null) super(...a); else super(fest); } static now() { return fest ?? D0.now(); } };
const K = await B.kontext({ jetzt }), teil = async (n) => (await B.lade(`/src/modules/planspielFassung/direkt/teile/${n}.js`)).teil;
g.HEUTE = K.heute; g.MONTAG = K.montag;
if (LEER) { const s = g.AS.appStand(); g.AS.appStandMelden({ ...s, weeks: s.weeks.map((w) => ({ ...w, blocks: [] })) }, { an: () => true }); }   // le même relais que l'app : la semaine est lue, et vide
if (process.argv.includes("--ohnefz")) g.AS.appStandTeilMelden({ fuhrpark: { fahrzeuge: [], zuordnungen: [] } }, { an: () => true });   // 0 véhicule : lu, et vide
const EI = await B.lade("/src/modules/planspiel1215/host/plan1222/simkern/eingang.js"); g.EIN = EI.eingangAusApp({ stand: g.AS.appStand(), katalog: g.KATALOG, jetzt }); g.ZIELE = g.OZ.zieleVon(g.EIN);
await B.skript(path.join(A, "f/a5.js"));
for (const n of ["AS", "Q", "EIN", "OZ", "ZIELE", "ROH"]) K.werte.set(n, g[n]);

const J = (x) => JSON.parse(JSON.stringify(x, (k, v) => (v instanceof Map ? { M: [...v] } : v instanceof Set ? { S: [...v] } : typeof v === "function" ? "fn" : v)) ?? "null");
let gleich = 0, rot = 0; const erwartet = new Set(), blatt = (x) => (x && typeof x === "object" ? Object.values(x).reduce((n, y) => n + blatt(y), 0) : 1);
const unter = (a, b, wo, l = []) => { if (JSON.stringify(a) === JSON.stringify(b)) return l; if (a && b && typeof a === "object" && typeof b === "object") for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) unter(a[k], b[k], `${wo}.${k}`, l); else l.push(`${wo}: ${JSON.stringify(a)?.slice(0, 90)} ≠ ${JSON.stringify(b)?.slice(0, 90)}`); return l; };
const vergleich = (n, a, b) => { const x = J(a), y = J(b), l = unter(x, y, n), hart = l.filter((z) => !/gelesenAm/.test(z)); if (hart.length) rot++; else gleich++; console.log(`${hart.length ? "UNGLEICH" : "gleich"} · ${n} · ${blatt(y)} Werte${hart.length ? "\n    " + hart.slice(0, 12).join("\n    ") : ""}`); };
const skript = async (n, f) => { fest = jetzt + 0; const t = performance.now(); try { await B.skript(path.join(A, `f/${n}.js`), f); } finally { fest = null; } console.log(`— ${n}.js ${Math.round(performance.now() - t)} ms`); };
const messen = async (n) => { const t = performance.now(), r0 = B.rufe.length, T = await teil(n); fest = jetzt; let r; try { r = await T.rechne(K); } finally { fest = null; } for (const [k, v] of Object.entries(r)) K.werte.set(k, v); console.log(`  Teil ${n}: ${Math.round(performance.now() - t)} ms, ${B.rufe.length - r0} Anfragen`); return r; };

await skript("m1"); const p = await messen("pruefungen"); for (const n of ["ZIEL", "FRAG", "KRISE"]) vergleich(n, g[n], p[n]);
await skript("m3", (t) => t.replaceAll(/"‹ORT-[^"]+"/g, "null")); const m = await messen("machbarkeit"), orte = [null, ...new Set((g.AS.appStand().weeks || []).flatMap((w) => (w.blocks || []).flatMap((b) => (b.titles || []).map((t) => String(t || "").trim()))).filter(Boolean))];
vergleich(`MACH (${orte.length} Baustellen, 2 Wochen)`, orte.map((o) => [K.montag, "2020-01-06"].map((x) => g.MACH.fuer(x, o))), orte.map((o) => [K.montag, "2020-01-06"].map((x) => m.MACH.fuer(x, o)))); for (const n of ["KRI", "SZ", "PR"]) vergleich(n + " (module)", g[n] === m[n], true);
const w = await messen("wochenpruefung"), { echteStoerungen } = await B.lade("/src/modules/planspielFassung/direkt/echteStoerungen.js"), { W1_LESEN } = await B.lade("/src/modules/planspiel1215/host/innenW1Lesen1222.js");
const S = echteStoerungen({ stand: g.EIN.stand, woche: g.OZ.wocheHolen(g.EIN), antworten: await W1_LESEN.bestaetigungen({ weeks: g.EIN.stand.weeks }), heute: K.heute }); console.log("  Störungen nach der Regel:", S.ereignisse.map((e) => e.art + " " + (e.von || e.ab) + (e.bis ? " bis " + e.bis : "")).join(", ") || "keine", "· nicht gelesen:", S.nichtGelesen.join(", ") || "nichts");
await skript("m4", (t) => t.replace(/const ev = \[.*?\];/, `const ev = ${JSON.stringify(S.ereignisse)};`));
for (const n of ["ZIELERG", "SCHWACH"]) vergleich(n, g[n], w[n]); if (S.ereignisse.length) vergleich("KRISEECHT", { ...g.KRISEECHT, nichtGelesen: null }, { ...w.KRISEECHT, nichtGelesen: null }); else console.log("  KRISEECHT:", JSON.stringify(w.KRISEECHT && w.KRISEECHT.satz));
await skript("m6"); const wi = await messen("wirtschaft"), au = await messen("autopilot"), mo = await messen("motorstand");
vergleich("WIRT", g.WIRT, wi.WIRT); vergleich("AUTO", g.AUTO, au.AUTO); vergleich("MOTL", g.MOTL, mo.MOTL); vergleich("MOTM", { ...g.MOTM }, { ...mo.MOTM }); for (const [n, r] of [["WL", wi], ["WM", wi], ["AM", au], ["AT", au], ["AA", au], ["LERN", mo]]) if (g[n] !== r[n]) vergleich(n + " (module)", false, true);
await skript("m8"); const z = await messen("motorwerte"); vergleich("WERTE", g.WERTE, z.WERTE); vergleich("MOTORENZ", g.MOTORENZ, z.MOTORENZ);
if (arg("seite")) {   // la page et l'app : la même recherche sur le même monde, à trois heures de la même journée (kern.js de la page contre les modules de l'app)
  const { default: fs } = await import("node:fs"), KERN = new Function(fs.readFileSync(arg("seite"), "utf8") + ";return KERN")(), OK = await B.lade("/src/modules/planspiel1215/host/plan1222/optimum/kombination.js"), tag0 = g.EIN.jetzt - (+K.uhr.slice(0, 2) * 60 + +K.uhr.slice(3));
  for (const uhr of [0, 10.5, 15]) { const w = g.OZ.wocheHolen({ ...g.EIN, jetzt: tag0 + uhr * 60 }), umfang = w.welt.engagements.filter((e) => e.segment.bis > w.jetzt && e.segment.von < w.bis).map((e) => e.engagementId), o = { ...w.opt, umfang, anzahl: 3 };
    const plan = (r) => ({ betroffen: r.betroffen, optionen: r.optionen.map(({ wahl, minutenEntsperrt, minutenVerloren }) => ({ minutenEntsperrt, minutenVerloren, wahl })) }); vergleich(`Seite = App, ${uhr} Uhr`, plan(KERN.besteKombination(w.welt, {}, o)), plan(OK.besteKombination(w.welt, {}, o))); }
}
if (process.argv.includes("--zeigen")) console.log(JSON.stringify(z.WERTE, null, 1), z.MOTORENZ.zeilen.map((x) => `${x.id}: ${x.wort} · ${x.gerade}`));
console.log("HTTP", JSON.stringify(B.http4)); console.log(`${gleich} gleich, ${rot} ungleich`); await B.zu(); process.exit(rot ? 1 : 0);
