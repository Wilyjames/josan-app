// ============================================================
//  C2-PLAN-ABNAHME · 23.12.2026 — LE MOTEUR DU DIRECT, MESURÉ DANS LE NAVIGATEUR, app montée, monde inventé (Réserve R2 et ligne 29) :
//   1. un passage complet : durée, requêtes, Teile en échec, les trois plus lents, ce qui fige l'écran ;
//   2. un vrai geste du salarié (Zusage) : de l'écriture reçue par la base jusqu'aux données relues (la moitié « données » des 5 s).
//  L'hôte n'est pas nécessaire : le build du banc porte en plus une petite prise (window.__direkt) ; rien n'est ajouté à l'app.
//    KARTE=<CLES….tsv> [BANK_TMP=…] node scripts/planspiel-direkt-abnahme-1223/motor.mjs
// ============================================================
import fs from "node:fs"; import path from "node:path"; import { direktStarten } from "./bank-direkt.mjs"; import { weltDirekt, PERSON } from "./welt-direkt.mjs"; import { antworten } from "./gesten-app.mjs";
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme"), schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const PRISE = `
window.__direkt = async (profil) => {
  const [L, KX, D, { supabase: sb }] = await Promise.all([import("./modules/planspielFassung/direkt/lauf.js"), import("./modules/planspielFassung/direkt/kontext.js"), import("./modules/planspielFassung/direkt/dauerlauf.js"), import("./supabase.js")]);
  const { teile, fehler } = await L.alleTeile(), P = { teilZeit: {}, staende: [], formfehler: fehler, teile: teile.map((t) => ({ name: t.name, tabellen: t.tabellen, liefert: t.liefert, braucht: t.braucht })) };
  const d = D.dauerlaufNeu({ teile, kontext: async (alt) => KX.kontextNeu({ sb, profil, alt }), melde: (e) => { P.teilZeit[e.name] = Date.now(); }, fertig: (s) => { const neu = {}; for (const [w, x] of (s.K ? s.K.werte : [])) { let j; try { j = JSON.stringify(x, (k, v) => (v instanceof Map ? [...v] : v instanceof Set ? [...v] : typeof v === "function" ? undefined : v)); } catch { j = null; } neu[w] = j; } s.anders = P.alt ? Object.keys(neu).filter((w) => neu[w] !== P.alt[w]) : []; P.alt = neu; P.K = s.K; P.staende.push({ wann: Date.now(), gelesen: s.gelesen, ms: s.ms, teilweise: s.teilweise, fehler: s.fehler, bericht: s.bericht, anders: s.anders, teilZeit: { ...P.teilZeit } }); P.teilZeit = {}; } });
  const tab = [...new Set(teile.flatMap((t) => t.tabellen).map((t) => t.split("#")[0]).filter((t) => t !== "uhr" && t !== "app_state"))]; P.tab = tab;
  const k = sb.channel("abnahme:direkt"); k.on("postgres_changes", { event: "*", schema: "public", table: "app_state_signal" }, (x) => { const key = x.new && x.new.key; P.signale.push([Date.now(), "app_state", key || "?"]); d.geaendert([key ? "app_state#" + key : "app_state"]); });
  for (const t of tab) k.on("postgres_changes", { event: "*", schema: "public", table: t }, () => { P.signale.push([Date.now(), t]); d.geaendert([t]); });
  P.signale = []; k.subscribe(); P.d = d; window.__P = P; d.start(); return P.teile.length;
};`;
const bank = await direktStarten({ karte: process.env.KARTE, an: (process.env.AN || "").split(",").filter(Boolean), dist: process.env.DIST || path.join(TMP, "dist-motor"), bauen: true, zusatz: PRISE, weltFertig: weltDirekt });
const chef = await bank.sitzung({ drole: "chefin", planspiel: false }), ma = await bank.sitzung({ drole: "mitarbeiter", breite: 390, planspiel: false }), p = chef.page;
const n0 = chef.rufe.length, anzahl = await p.evaluate(() => window.__direkt("chefin"));
await p.waitForFunction(() => window.__P.staende.length > 0, null, { timeout: 180000 }); await bank.verteilen();
const lesen = () => p.evaluate(() => JSON.parse(JSON.stringify({ staende: window.__P.staende, signale: window.__P.signale, formfehler: window.__P.formfehler, laeuft: window.__P.d.stand().laeuft })));
const a = await lesen(), s0 = a.staende[0], langsam = [...s0.bericht].sort((x, y) => y.ms - x.ms);
console.log(`\nErster Durchgang: ${s0.ms} ms · ${anzahl} Teile · ${chef.rufe.length - n0} Anfragen`); if (a.formfehler.length || s0.fehler.length) console.log("  Formfehler:", [...a.formfehler, ...s0.fehler].join(" | "));
for (const e of langsam) console.log(`  ${e.zustand.padEnd(11)} ${String(e.ms).padStart(6)} ms  Stau ${String(e.stau ?? 0).padStart(5)}  ${e.name}${e.grund ? " — " + e.grund : ""}`);
for (let i = 0; i < 100 && (await lesen()).laeuft; i++) await schlaf(200);
const aus = { am: new Date().toISOString(), erster: s0, gesten: [] };
for (const [name, wort] of [["Zusage", /^\s*Bestätigen\s*$/], ["Absage", /Ablehnen/]]) {
  await schlaf(3000); const v = (await lesen()).staende.length, r0 = chef.rufe.length, g = await antworten(ma, wort); if (g.grund) { console.log(`${name}: ${g.grund}`); await ma.page.screenshot({ path: path.join(TMP, `motor-${name}.png`) }); aus.gesten.push({ name, grund: g.grund }); continue; }
  await p.waitForFunction((n) => window.__P.staende.length > n, v, { timeout: 60000 }).catch(() => {}); await schlaf(2500); const b = await lesen(), neu = b.staende.slice(v), sig = b.signale.filter((x) => x[0] >= g.ab);
  // erster Stand, der NACH der Schreibung gelesen wurde : seul celui-là peut porter la réponse
  const gut = neu.find((x) => x.gelesen >= g.ab); const ms = gut ? gut.wann - g.ab : null;
  console.log(`\n${name} (${g.wege.join(", ")}): Signal nach ${sig[0] ? sig[0][0] - g.ab : "—"} ms (${[...new Set(sig.map((x) => x.slice(1).join("#")))].join(", ")}) · Daten neu nach ${ms ?? "—"} ms · ${neu.length} Durchgänge · ${chef.rufe.length - r0} Anfragen`);
  if (gut) console.log(`  wirklich anders: ${gut.anders.join(", ") || "nichts"} ; Teil fertig nach: ${Object.entries(gut.teilZeit).map(([n, z]) => [n, z - g.ab]).sort((x, y) => x[1] - y[1]).map(([n, z]) => `${n} ${z}`).join(", ")}`);
  if (gut) for (const e of [...gut.bericht].filter((x) => x.zustand !== "behalten").sort((x, y) => y.ms - x.ms).slice(0, 8)) console.log(`  ${e.zustand.padEnd(11)} ${String(e.ms).padStart(6)} ms  Stau ${String(e.stau ?? 0).padStart(5)}  ${e.name}${e.grund ? " — " + e.grund : ""}`);
  aus.gesten.push({ name, signalMs: sig[0] ? sig[0][0] - g.ab : null, datenMs: ms, durchgaenge: neu.length });
}
console.log("\nSeitenfehler:", chef.konsole.filter((x) => /pageerror/.test(x)).slice(0, 3).join(" | ") || "keine");
fs.writeFileSync(path.join(TMP, "direkt-motor.json"), JSON.stringify(aus, null, 1)); await bank.zu(); process.exit(aus.gesten.every((g) => g.datenMs != null && g.datenMs < 5000) && s0.bericht.every((e) => e.zustand === "fertig") ? 0 : 1);
