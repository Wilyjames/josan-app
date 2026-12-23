// K1 · 23.12.2026 — preuve d'égalité : f/x11.js, f/x4.js, kommt-neu.mjs et szen-neu.mjs (bus) contre direkt/teile et direkt/bauer, sur le monde inventé.
//   BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/gleich-kommt.mjs <planspiel-direkt-1223 du bus> <CLES….tsv> [profil] [leer]
// Quatre heures de la semaine en cours, puis Silvester et Neujahr. Aucun navigateur, aucun réseau. « leer » : la semaine en cours sans Schicht. rc 0 = égal.
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { execFileSync } from "node:child_process";
const [bus, karte] = process.argv.slice(2, 4).map((x) => path.resolve(x)), drole = process.argv[4] || "chefin", leere = process.argv[5] === "leer";
process.env.TZ = "Europe/Berlin"; const FAKE = "https://bank.supabase.co", TOT = "http://127.0.0.1:9";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: TOT, VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: TOT, VITE_SUPABASE_KEY: "bidon" });
const { bankStarten, KONTEN, WURZEL } = await import("../planspiel-abnahme-1222/bank.mjs"), W = fs.mkdtempSync(path.join(os.tmpdir(), "gleich-"));
const bank = await bankStarten({ karte, dist: W }), { PgRest } = await import("../r33/boot-bank/pgrest.mjs"), { PASSWORT } = await import("../r33/boot-bank/welt.mjs"), rest = new PgRest(bank.db, new Map(KONTEN.map((k) => [k.email, k])));
let fremd = 0, schreibt = 0, rufe = 0;
globalThis.fetch = async (url, init = {}) => {
  const u = typeof url === "string" ? url : url.url || String(url); if (!u.startsWith(FAKE)) { fremd++; throw new TypeError("kein Netz"); }
  const h = {}; new Headers(init.headers || url.headers || {}).forEach((v, k) => { h[k] = v; }); let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString();
  const m = init.method || "GET", pfad = new URL(u).pathname; rufe++; if (!["GET", "HEAD"].includes(m) && !/\/rpc\/|\/auth\/|\/functions\//.test(pfad)) schreibt++;
  let a; try { a = await rest.behandeln({ method: m, url: u, headers: h, body: b || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
  return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
};
const { createServer } = await import("vite"), vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
await import(path.join(bus, "ausfuhr/huelle.mjs")); globalThis.location = new URL("http://bank.staging.localhost/");
const L = (p) => vite.ssrLoadModule(p), J = (x) => JSON.parse(JSON.stringify(x ?? null)), F = Object.getPrototypeOf(async () => {}).constructor, D = "/src/modules/planspielFassung/direkt/";
const skript = (datei, ers = []) => new F("L", "DB", "FS", "S", "INFO", "SB", ers.reduce((t, [a, b]) => { if (!t.includes(a)) throw new Error("Konstante nicht gefunden: " + a); return t.replaceAll(a, b); }, fs.readFileSync(path.join(bus, "ausfuhr/f", datei), "utf8")))(L, bank.db, fs, W, () => ({}), supabase);
const { supabase } = await L("/src/supabase.js"), an = await supabase.auth.signInWithPassword({ email: KONTEN.find((k) => k.drole === drole).email, password: PASSWORT }); if (!an.data || !an.data.session) throw new Error("nicht angemeldet");
await skript("g0.js"); const AS = await L("/src/modules/v2/anschluss/appStand.js"), Z = await L("/src/modules/v2/kern/zeit.js"), { kontextNeu, montagVon } = await L(D + "kontext.js"), { laufen } = await L(D + "lauf.js"), T = async (n) => (await L(D + n + ".js")).teil;
if (!AS.appStand()) throw new Error("Der Plan ist für dieses Profil nicht gelesen."); const heute = kontextNeu({}).heute, montag = montagVon(heute);
if (leere) { const s = AS.appStand(); AS.appStandMelden({ ...s, weeks: s.weeks.map((w) => (Z.berlinTeile(Math.floor(new Date(w.monday).getTime() / 60000)).tag === montag ? { ...w, blocks: [] } : w)) }); }
for (const d of ["final/echt/bau", "final/echt/app", "final/kern", "final/anonym"]) fs.mkdirSync(path.join(W, d), { recursive: true });
const w = (d, x) => fs.writeFileSync(path.join(W, "final", d), JSON.stringify(x)), r = (d) => JSON.parse(fs.readFileSync(path.join(W, "final", d), "utf8"));
fs.copyFileSync(path.join(bus, "bauer/daten.mjs"), path.join(W, "final/echt/bau/daten.mjs")); w("anonym/tabelle.json", {});
const stuecke = {}; let gleich = 0, gewollt = 0; const weg = [], vgl = (a, b, p) => { if (a && b && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) vgl(a[k], b[k], p + "." + k); } else if (Object.is(a, b)) gleich++; else weg.push([p, a, b]); };
const teile = [{ name: "appstand (sortie du script)", braucht: [], liefert: ["AS"], tabellen: [], rechne: async () => ({ AS }) }, ...await Promise.all(["teile/eingang", "teile/szenen", "teile/kommt", "teile/szenarien", "bauer/kommt", "bauer/szenarien"].map(T))];
const uhren = [["jetzt", Math.floor(Date.now() / 60000)], ["Mo 06:10", Z.berlinMinuten(montag, "06:10")], ["Do 13:03", Z.berlinMinuten(Z.plusTage(montag, 3), "13:03")], ["So 23:50", Z.berlinMinuten(Z.plusTage(montag, 6), "23:50")], ["Silvester 23:40", Z.berlinMinuten(`${heute.slice(0, 4)}-12-31`, "23:40")], ["Neujahr 08:00", Z.berlinMinuten(`${+heute.slice(0, 4) + 1}-01-01`, "08:00")]];
for (const [name, jetzt] of uhren) {
  const tag = Z.berlinTeile(jetzt).tag; w("echt/bau/zusatz-kern.json", { heute: tag, jetzt }); const t0 = Date.now();
  await skript("x2.js"); for (const id of Object.keys(globalThis.SZN.SZENARIEN)) globalThis.SZNEU[id] = { r: globalThis.SZN.szenarioRechnen(id, globalThis.EINK) }; await skript("x4.js");
  await skript("x11.js", [["2026-12-22T23:00:00Z", new Date(Z.berlinMinuten(Z.plusTage(tag, 1), "00:00") * 60000).toISOString()]]); const ms0 = Date.now() - t0;
  // les constructeurs d'origine, dans un dossier à eux ; seule leur semaine en dur suit ce monde. KENN inventé : un objet de ville par Schicht de la semaine
  const E = (await L("/src/modules/planspiel1215/host/plan1222/optimum/zwillingModell.js")).wocheHolen(globalThis.EINK).welt.engagements, inWoche = E.filter((e) => montagVon(Z.tagVon(e.segment.von)) === montagVon(tag)), WK = inWoche.length ? inWoche[0].engagementId.replace(/\|\d+\|\d+$/, "") : "keine", KENN = {};
  inWoche.forEach((e, i) => { const m = /\|(\d+)\|(\d+)$/.exec(e.engagementId); KENN[`schicht:${m[1]}-${m[2]}`] = [["einsatzleitung", i % 5, i]]; }); w("echt/bau/kennung.json", KENN); w("echt/bau/rest.json", { m: { kommt: { k: { h: [{ k: "1h", rot: [], be: [] }, { k: "heute" }, { k: "7" }] } }, halt: { h: { s: [] } } } });
  for (const n of ["kommt-neu", "szen-neu"]) { fs.writeFileSync(path.join(W, "final/kern", n + ".mjs"), fs.readFileSync(path.join(bus, "bauer", n + ".mjs"), "utf8").replaceAll("'21.12-27.12.26'", JSON.stringify(WK))); execFileSync("node", [path.join(W, "final/kern", n + ".mjs"), "--schreiben", "--still"], { stdio: ["ignore", "ignore", "inherit"] }); }
  const alt = r("echt/bau/rest.json").m, K = kontextNeu({ sb: supabase, profil: drole, jetzt: jetzt * 60000 }); teile.push({ name: "haeuser (inventé)", braucht: [], liefert: ["KENN"], tabellen: [], rechne: async () => ({ KENN }) }); const l = await laufen(K, teile); teile.pop();
  for (const e of l.bericht) if (e.zustand !== "fertig") console.log("Teil", e.name, e.zustand, e.grund || ""); const da = (n) => J(K.werte.get(n)), KO = da("KOMMT"), SZ = da("SZENARIEN"), KB = da("KOMMTBAU"), SB = da("SZENBAU"), vor = gleich, vw = weg.length;
  stuecke[name] = J({ kommtH: KB, haltS: SB });
  if (KO) for (const x of KO.rot) { delete x.objekt; delete x.art; delete x.personen; }   // champs ajoutés : le chemin vers la chose dans la ville (voir kette-kommt.mjs)
  if (SZ) for (const x of SZ.szenarien) for (const y of x.schritte) delete y.objekt; if (KB) KB.h1.rot = KB.h1.rot.map((q) => q.slice(0, 6)); if (SB) for (const q of SB.s) q[1] = q[1].map((y) => y.slice(0, 7));
  // écart voulu : les 7 jours comptent aussi la semaine d'après (l'original s'arrêtait au lundi suivant)
  const alt7 = r("echt/app/kommt-1h-neu.json"), neu7 = KO && KO.sch7, orig7 = alt7.sch7; if (KO && JSON.stringify(neu7) !== JSON.stringify(orig7)) { if (neu7[0] < orig7[0]) throw new Error("7 Tage: weniger als vorher"); gewollt += 4; KO.sch7 = orig7; KB.h7.sch = orig7; }
  vgl(r("echt/app/kommt-1h-neu.json"), KO, name + " KOMMT"); vgl(r("echt/app/szenarien-neu.json"), SZ, name + " SZENARIEN"); const h = alt.kommt.k.h;
  vgl({ h1: { rot: h[0].rot, n: h[0].n, be: h[0].be, sch: h[0].sch }, heute: { sch: h[1].sch }, h7: { sch: h[2].sch }, hUhr: alt.kommt.k.hUhr }, KB, name + " KOMMTBAU"); for (const [i, q] of alt.halt.h.s.entries()) if (!q[1].length && SB && SB.s[i][1].length === 1 && /keinen Fall/.test(SB.s[i][1][0][1])) { SB.s[i][1] = []; gewollt++; }   // écart voulu : la page lit toujours le premier pas, il porte la raison
  vgl({ s: alt.halt.h.s, sUhr: alt.halt.h.sUhr }, SB, name + " SZENBAU");
  console.log(`${name}: gleich ${gleich - vor}, anders ${weg.length - vw} · rot ${KO && KO.rot.length} · Schichten 1h/heute/7 Tage ${KO && JSON.stringify([KO.sch1, KO.schHeute, orig7])} → ${JSON.stringify(neu7)} · Schritte ${SZ && SZ.szenarien.map((x) => x.schritte.length).join(" ")} · Skripte ${ms0} ms · ` + l.bericht.filter((e) => /kommt|szen|eingang/.test(e.name)).map((e) => `${e.name} ${e.ms} ms`).join(", "));
}
for (const x of weg.slice(0, 30)) console.log("ANDERS", x[0], JSON.stringify(x[1])?.slice(0, 140), "→", JSON.stringify(x[2])?.slice(0, 140)); console.log(`${drole}: Gleichheit ${gleich}/${gleich + weg.length} · gewollt anders ${gewollt} · Aufrufe ${rufe} · fremde Hosts ${fremd} · Schreiben ${schreibt}`);
if (process.env.STUECKE) fs.writeFileSync(process.env.STUECKE, JSON.stringify(stuecke));
if (process.env.EINGANG) fs.writeFileSync(process.env.EINGANG, JSON.stringify({ stand: AS.appStand(), karte: (await L('/src/lib/schalterKarte.js')).readFromKarte(), werkzeug: Object.keys((await L('/src/modules/v2/anschluss/werkzeugTor.js')).v2Werkzeuge()) }));
await vite.close(); await bank.zu(); process.exit(weg.length ? 1 : 0);
