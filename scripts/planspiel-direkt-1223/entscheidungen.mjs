// K10 · 23.12.2026 — « Décisions en direct », preuve sur le monde inventé : une session RÉPOND et DÉCIDE avec les portes de l'app, une autre REGARDE avec
// le Teil `entschieden` et le Dauerlauf. La réponse et sa raison entrent dans la mémoire de celle qui regarde. Rien ne sort de ce processus.
// La cadence des Abläufe de l'app (planspiel:ablaeufe_takt_1221) est éteinte ici : elle crée des ordres toute seule, avec ou sans Planspiel, et brouillerait « n'a rien écrit ».
//   BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/entscheidungen.mjs <huelle.mjs du bus, ausfuhr/> <CLES….tsv>        rc 0 = tout vert
import { AsyncLocalStorage } from "node:async_hooks"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const [huelle, karte] = process.argv.slice(2).map((x) => path.resolve(x)); process.env.TZ = "Europe/Berlin"; const FAKE = "https://bank.supabase.co", TOT = "http://127.0.0.1:9";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: TOT, VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: TOT, VITE_SUPABASE_KEY: "bidon" });
const { bankStarten, KONTEN, WURZEL } = await import("../planspiel-abnahme-1222/bank.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs"), { PASSWORT } = await import("../r33/boot-bank/welt.mjs");
const bank = await bankStarten({ karte, ohne: ["planspiel:ablaeufe_takt_1221"], dist: fs.mkdtempSync(path.join(os.tmpdir(), "entscheidungen-")) }), db = bank.db, rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
let fremd = 0, sperre = null; const als = new AsyncLocalStorage(), fehlerRufe = [], schreibt = {};
globalThis.fetch = async (url, init = {}) => {
  const u = typeof url === "string" ? url : url.url || String(url); if (!u.startsWith(FAKE)) { fremd++; throw new TypeError("kein Netz"); }
  const h = {}; new Headers(init.headers || url.headers || {}).forEach((v, k) => { h[k] = v; }); let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString();
  const m = init.method || "GET", p = new URL(u).pathname, wer = (als.getStore() || {}).name || "?"; if (sperre && sperre(p, m, wer, u + (b || ""))) return new Response('{"message":"Störung (Übung)"}', { status: 503, headers: { "content-type": "application/json" } });
  if (!["GET", "HEAD"].includes(m) && !/\/(auth|functions)\/|_lesen|_holen|verlauf_gezielt/.test(p)) (schreibt[wer] ||= new Set()).add(p);
  let a; try { a = await rest.behandeln({ method: m, url: u, headers: h, body: b || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
  if (a.status >= 400) fehlerRufe.push(`${wer} ${a.status} ${p} ${String(a.body).slice(0, 140)}`);
  return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
};
await import(huelle); globalThis.location = new URL("http://bank.staging.localhost/");
// chaque session a son propre magasin et ses propres modules, comme deux navigateurs
for (const n of ["localStorage", "sessionStorage"]) { const Art = globalThis[n].constructor; Object.defineProperty(globalThis, n, { configurable: true, value: new Proxy({}, { get: (_t, k) => { const st = als.getStore() || (als.leer ||= {}), sp = (st[n] ||= new Art()), v = sp[k]; return typeof v === "function" ? v.bind(sp) : v; } }) }); }
const { createServer } = await import("vite"), offen = [];
async function sitzung(drole) {
  const st = { name: drole }, vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", cacheDir: path.join(os.tmpdir(), "entscheidungen-vite-" + drole + process.pid), server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } }); offen.push(vite);
  const tu = (f) => als.run(st, f), L = (p) => vite.ssrLoadModule("/src/" + p);
  return tu(async () => {
    const { supabase } = await L("supabase.js"), k = KONTEN.find((x) => x.drole === drole), an = await supabase.auth.signInWithPassword({ email: k.email, password: PASSWORT }); if (!an.data || !an.data.session) throw new Error(`${drole} nicht angemeldet: ${an.error && an.error.message}`);
    await (await L("modules/planspielFassung/direkt/kontext.js")).kontextNeu({ sb: supabase, profil: drole }); const S0 = await L("lib/storage.js"); if (S0.readFromLaden) await S0.readFromLaden();
    return { tu, L, supabase, konto: k, kontoId: an.data.user.id };
  });
}
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; };
const js = (v) => (typeof v === "string" ? JSON.parse(v) : v), eins = async (q, ...a) => (await db.query(q, a)).rows[0], todos = async () => js((await eins("select value from public.app_state where key = 'state:koordination'")).value).todos;
const N = { conf: "app_state#state:conf2" };
try {
  const chef = await sitzung("chefin"), lesungen = [], { dauerlaufNeu } = await chef.L("modules/planspielFassung/direkt/dauerlauf.js"), { kontextNeu } = await chef.L("modules/planspielFassung/direkt/kontext.js"), { teil } = await chef.L("modules/planspielFassung/direkt/teile/entschieden.js");
  let warte = null; const d = dauerlaufNeu({ teile: [teil], kontext: (alt) => kontextNeu({ sb: chef.supabase, profil: "chefin", alt }), wiederMs: [], fertig: (s) => { lesungen.push(s); if (warte) warte(s); } });
  const s0 = await chef.tu(() => d.start()); let E = s0.K.werte.get("ENTSCHIEDEN"); ok("première lecture", s0.bericht[0].zustand === "fertig", `${s0.bericht[0].ms} ms · Stau ${s0.bericht[0].stau} ms · ${s0.bericht[0].grund || ""}`); console.log("     non lu :", JSON.stringify(E.nichtGelesen), "·", JSON.stringify(E.jeArt), JSON.stringify(E.gruende));
  // égalité : la même question posée à la base, sans le Teil
  const conf2 = async () => js((await eins("select value from public.app_state where key = 'state:conf2'")).value), ART = { bestaetigt: "zusage", abgelehnt: "absage", pendeln: "unsicher" };
  const gleich = async (n) => { const z = { zusage: 0, absage: 0, unsicher: 0 }, ab = Date.now() - 14 * 864e5; for (const w of Object.values(await conf2())) for (const a of Object.values(w.schichten || {})) if (ART[a.st] && Date.parse(a.ts) >= ab) z[ART[a.st]]++; ok(`${n} : mêmes nombres que la base`, JSON.stringify(z) === JSON.stringify(E.jeArt), JSON.stringify(z)); };
  await gleich("départ");
  const geste = async (n, tun, tabellen, soll) => {
    const vor = E, neu = new Promise((r) => { warte = r; }); let r; try { r = await tun(); } catch (e) { warte = null; return ok(n, false, "le geste a échoué : " + String(e.message).slice(0, 200)); } const t0 = Date.now(); chef.tu(() => d.geaendert(tabellen)); const s = await Promise.race([neu, new Promise((x) => setTimeout(() => x(null), 20000))]); warte = null;
    if (!s) return ok(n, false, "pas de nouvelle lecture"); E = s.K.werte.get("ENTSCHIEDEN") || null; const kennt = new Set([...(vor.antworten || []), ...(vor.wahlen || [])].map((x) => x.id)), dazu = E ? [...(E.antworten || []), ...(E.wahlen || [])].filter((x) => !kennt.has(x.id)) : [];
    ok(n, !!soll(dazu, E, r), `${Date.now() - t0} ms · ${dazu.map((x) => `${x.titel || x.art} [${typeof x.grund === "string" ? x.grund : x.grund ? x.grund.t || "geschützt: " + x.grund.zu : "—"}]`).join(" | ") || "rien de neuf"}`); return r;
  };
  // deux Zusagen de la semaine en cours, deux personnes du plan
  const kommt = Object.entries(await conf2()).flatMap(([k, w]) => Object.entries(w.schichten || {}).filter(([, a]) => a.st === "bestaetigt" && a.snap && a.snap.d >= kontextNeu({}).heute).map(([sk, a]) => ({ tag: k.slice(0, k.indexOf("_")), wer: k.slice(k.indexOf("_") + 1), sk, snap: a.snap })));
  const sd = js((await eins("select value from public.app_state where key = 'app:stammdaten'")).value).mitarbeiter, name = (x) => (sd.find((m) => m.name.toLowerCase() === x.wer) || {}).name; const x1 = kommt.find((x) => name(x)), x2 = kommt.find((x) => name(x) && x.wer !== x1.wer);
  const el = await sitzung("einsatzleiter"), BR = (await el.L("modules/bestaetigung/repository.js")).bestaetigungRepository, antwort = (x, status, grund, mehr = {}) => el.tu(() => BR.antwort({ tag: x.tag, name: name(x), schichtKey: x.sk, status, grund, snap: x.snap, quelle: "app", alleSchichten: [], ...mehr }));
  await geste("Absage, raison « trop loin »", () => antwort(x1, "abgelehnt", "Übungswort: ohne Auto ist mir die Fahrt zu weit"), [N.conf], (l) => l.length === 1 && l[0].art === "absage" && l[0].person === name(x1) && l[0].grund === "Anfahrt" && l[0].tag === x1.snap.d); await gleich("après la Absage");
  await geste("Absage pour maladie : « persönlicher Grund », rien de plus", () => antwort(x2, "abgelehnt", "Übungswort: bin krank, AU kommt"), [N.conf], (l, e) => l.length === 1 && l[0].grund === "persönlicher Grund" && !/Übungswort|krank/i.test(JSON.stringify(e)));
  await geste("le bureau corrige le refus, l'ancienne réponse reste", () => antwort(x1, "bestaetigt", "am Telefon zugesagt", { quelle: "telefon", stellvertretend: true, erfasstVon: "Übung" }), [N.conf], (l) => l.length === 1 && l[0].art === "zusage" && l[0].vorher && l[0].vorher.grund === "Anfahrt" && l[0].weg === "vom Büro eingetragen"); await gleich("après la correction");
  await geste("« noch unsicher »", () => antwort(x2, "pendeln", null), [N.conf], (l) => l.length === 1 && l[0].art === "unsicher"); await gleich("après le doute");
  // un chemin choisi dans la ville, exécuté par la main de l'app : sa raison est au Verlauf, puis dans la mémoire
  const ma = await sitzung("master"); // qui donne une Aufgabe peut la reprendre
  const H = await ma.L("modules/planspiel1215/host/plan1222/hand/index.js"), V = await ma.L("lib/verlauf.js"); await ma.tu(async () => V.setVerlaufAkteur({ name: "Übung Leitung", drole: "master", rolle: "Administrator", id: ma.kontoId }));
  const auf = [{ art: "aufgabe.zuweisen", werte: { besitzerRolle: "fuhrpark", titel: "Übung: Bus prüfen", deadline: kontextNeu({}).heute } }], log = async (a) => (await db.query("select grund, to_jsonb(l) as z from public.event_log l where aktion = $1 order by id desc limit 1", [a])).rows[0];
  const erg = await geste("le chemin choisi entre avec sa raison", () => ma.tu(async () => { const r = await H.handAusfuehren(await H.handPlan(auf, { weg: { titel: "Weg A: Bus tauschen", grund: "Kürzester Weg, gleiche Funktion" } }), { ja: true }); if (r.stand !== "ganz") throw new Error(JSON.stringify(r.schritte.map((s) => [s.stand, s.grund]))); await V.verlaufNachholen(); return r; }), ["app_state#state:koordination"], (l) => l.length === 1 && l[0].titel === "Weg A: Bus tauschen" && l[0].grund && l[0].grund.t === "Kürzester Weg, gleiche Funktion" && l[0].stand === "übernommen"); console.log("     au Verlauf :", JSON.stringify(((await log("planspiel_geste")) || {}).grund));
  if (erg) await geste("la reprise est dite, le choix reste", () => ma.tu(async () => { const r = await H.handZurueck(erg); if (r.stand !== "zurueck") throw new Error(r.satz + JSON.stringify(r.schritte.map((x) => x.grund))); await V.verlaufNachholen(); return r; }), ["app_state#state:koordination"], (l, e) => l.length === 0 && e.wahlen.find((w) => w.titel === "Weg A: Bus tauschen").zurueck);
  const uk = await sitzung("unterkunft"), UE = (await uk.L("modules/unterkunft/repository.js")).unterkunftEntscheidungRepository, von = kontextNeu({}).montag;
  const u = await geste("Fahrt au lieu d'un lit, avec sa raison ; aucun montant", () => uk.tu(() => UE.entscheidungFesthalten({ mitarbeiterName: name(x1), baustelle: x1.snap.b, von: x1.snap.d, bis: x1.snap.d, wahl: "fahrt", kostenEuro: 98765, notiz: "Nur eine Stunde Weg", entschiedenVon: "Übung" }, "Übung")), ["app_state#state:unterkunft_entscheidungen"], (l) => l.length === 1 && l[0].grund.t === "Nur eine Stunde Weg" && !/98765/.test(JSON.stringify(l)));
  if (u) await geste("elle est reprise, avec la raison de la reprise", () => uk.tu(() => UE.entscheidungZuruecknehmen({ id: u.id, grund: "Übernachtung doch nötig", akteur: "Übung" })), ["app_state#state:unterkunft_entscheidungen"], (l, e) => e.wahlen.find((w) => w.id === "uk:" + u.id).zurueck.grund.t === "Übernachtung doch nötig");
  // un Vorschlag du Zwilling refusé par une personne
  const an = (await eins("select public.vernetzung_ausfuehrer_an() as an")).an; console.log("     Ausführer :", an, "· semaine", von);
  if (an) { const id = (await eins("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status) values ('uebung-k10', 'uebung', 'uebung', '1', '{}', 3, 'wartet_ja') returning id")).id; await geste("Nein à un Vorschlag du Zwilling, avec sa raison", async () => { const tl = await sitzung("teamleiter"), r = await tl.tu(async () => await tl.supabase.rpc("zwilling_auftrag_nein", { p_id: id, p_grund: "Machen wir selbst" })); if (r.error) throw new Error(r.error.message); }, ["zwilling_auftraege"], (l) => l.length === 1 && l[0].stand === "Nein gesagt" && l[0].grund.t === "Machen wir selbst"); }
  await geste("cloche sans changement : rien de neuf", async () => null, [N.conf], (l) => l.length === 0);
  const gut = E; sperre = (p, m, wer, alles) => wer === "chefin" && /conf2|app_state|kv_/.test(alles); await geste("lecture coupée : dite, jamais 0", async () => null, [N.conf], (l, e) => !e || (e.antworten === null && e.jeArt === null && e.nichtGelesen.some((q) => /Antworten auf Schichten/.test(q.was)))); console.log("     dit :", JSON.stringify(E ? E.nichtGelesen : lesungen.at(-1).nichtGelesen).slice(0, 220)); sperre = null; if (!E) E = gut;
  await geste("réseau revenu", async () => null, [N.conf], (l, e) => e && JSON.stringify(e.jeArt) === JSON.stringify(gut.jeArt)); await gleich("à la fin");
  // un autre profil : ce que le serveur lui cache est dit
  const fp = await sitzung("fuhrpark"), Tf = (await fp.L("modules/planspielFassung/direkt/teile/entschieden.js")).teil, rf = await fp.tu(async () => (await Tf.rechne((await fp.L("modules/planspielFassung/direkt/kontext.js")).kontextNeu({ sb: fp.supabase, profil: "fuhrpark" }))).ENTSCHIEDEN); ok("Fuhrpark : la partie cachée est dite", rf.nichtGelesen.some((q) => /Profil/.test(q.weil)), JSON.stringify([rf.jeArt, rf.wahlen && rf.wahlen.length, rf.nichtGelesen]).slice(0, 400));
  ok("celles qui regardent n'ont rien écrit", !schreibt.chefin && !schreibt.fuhrpark, [...(schreibt.chefin || []), ...(schreibt.fuhrpark || [])].join(", ")); ok("aucun hôte étranger", fremd === 0, String(fremd)); console.log("Lectures :", lesungen.map((s) => (s.bericht[0] || {}).ms).join(", "), "ms · taille", JSON.stringify(E).length, "octets"); if (fehlerRufe.length) console.log("Refus et erreurs :", [...new Set(fehlerRufe)].slice(0, 8)); d.halt();
} catch (e) { ok("déroulé complet", false, String((e && e.stack) || e).slice(0, 900)); }
for (const v of offen) await v.close(); await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
