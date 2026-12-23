// K5 · 23.12.2026 — « Passation en direct », preuve sur le monde inventé : une session AGIT avec les gestes de l'app, une autre REGARDE avec le Teil `dran`
// et le Dauerlauf. La main change chez celle qui regarde, sans rechargement. Rien ne sort de ce processus (PGlite et le double PostgREST du dépôt).
//   BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/passation.mjs <huelle.mjs du bus, ausfuhr/> <CLES….tsv>        rc 0 = tout vert
import { AsyncLocalStorage } from "node:async_hooks"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const [huelle, karte] = process.argv.slice(2).map((x) => path.resolve(x)); process.env.TZ = "Europe/Berlin"; const FAKE = "https://bank.supabase.co", TOT = "http://127.0.0.1:9";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: TOT, VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: TOT, VITE_SUPABASE_KEY: "bidon" });
const { bankStarten, KONTEN, WURZEL } = await import("../planspiel-abnahme-1222/bank.mjs"), { PgRest } = await import("../r33/boot-bank/pgrest.mjs"), { PASSWORT } = await import("../r33/boot-bank/welt.mjs");
const bank = await bankStarten({ karte, dist: fs.mkdtempSync(path.join(os.tmpdir(), "passation-")) }), db = bank.db, rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
let fremd = 0, sperre = null; const als = new AsyncLocalStorage(), fehlerRufe = [], schreibt = {};
globalThis.fetch = async (url, init = {}) => {
  const u = typeof url === "string" ? url : url.url || String(url); if (!u.startsWith(FAKE)) { fremd++; throw new TypeError("kein Netz"); }
  const h = {}; new Headers(init.headers || url.headers || {}).forEach((v, k) => { h[k] = v; }); let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString();
  const m = init.method || "GET", p = new URL(u).pathname, wer = (als.getStore() || {}).name || "?"; if (sperre && sperre(p, m, wer, u + (b || ""))) return new Response('{"message":"Störung (Übung)"}', { status: 503, headers: { "content-type": "application/json" } });
  if (!["GET", "HEAD"].includes(m) && !/\/(auth|functions)\/|_lesen|_holen/.test(p)) (schreibt[wer] ||= new Set()).add(p);
  let a; try { a = await rest.behandeln({ method: m, url: u, headers: h, body: b || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
  if (a.status >= 400) fehlerRufe.push(`${wer} ${a.status} ${p} ${String(a.body).slice(0, 140)}`);
  return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
};
await import(huelle); globalThis.location = new URL("http://bank.staging.localhost/");
// chaque session a son propre magasin et ses propres modules, comme deux navigateurs
for (const n of ["localStorage", "sessionStorage"]) { const Art = globalThis[n].constructor; Object.defineProperty(globalThis, n, { configurable: true, value: new Proxy({}, { get: (_t, k) => { const st = als.getStore() || (als.leer ||= {}), sp = (st[n] ||= new Art()), v = sp[k]; return typeof v === "function" ? v.bind(sp) : v; } }) }); }
const { createServer } = await import("vite"), offen = [];
async function sitzung(drole) {
  const st = { name: drole }, vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", cacheDir: path.join(os.tmpdir(), "passation-vite-" + drole + process.pid), server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } }); offen.push(vite);
  const tu = (f) => als.run(st, f), L = (p) => vite.ssrLoadModule("/src/" + p);
  return tu(async () => {
    const { supabase } = await L("supabase.js"), k = KONTEN.find((x) => x.drole === drole), an = await supabase.auth.signInWithPassword({ email: k.email, password: PASSWORT }); if (!an.data || !an.data.session) throw new Error(`${drole} nicht angemeldet: ${an.error && an.error.message}`);
    await (await L("modules/planspielFassung/direkt/kontext.js")).kontextNeu({ sb: supabase, profil: drole }); const S0 = await L("lib/storage.js"); if (S0.readFromLaden) await S0.readFromLaden();
    return { tu, L, supabase, konto: k, kontoId: an.data.user.id };
  });
}
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; };
const js = (v) => (typeof v === "string" ? JSON.parse(v) : v), eins = async (q, ...a) => (await db.query(q, a)).rows[0], todos = async () => js((await eins("select value from public.app_state where key = 'state:koordination'")).value).todos;
const ZU = ["erledigt", "geprueft", "storniert", "verworfen"];
try {
  const chef = await sitzung("chefin"), lesungen = [], { dauerlaufNeu } = await chef.L("modules/planspielFassung/direkt/dauerlauf.js"), { kontextNeu } = await chef.L("modules/planspielFassung/direkt/kontext.js"), { teil } = await chef.L("modules/planspielFassung/direkt/teile/dran.js"), { uebergaben, dranFuerFall } = await chef.L("modules/planspielFassung/direkt/dran.js");
  let warte = null; const d = dauerlaufNeu({ teile: [teil], kontext: (alt) => kontextNeu({ sb: chef.supabase, profil: "chefin", alt }), wiederMs: [], fertig: (s) => { lesungen.push(s); if (warte) warte(s); } });
  const s0 = await chef.tu(() => d.start()); ok("première lecture", s0.bericht[0].zustand === "fertig", `${s0.bericht[0].ms} ms · Stau ${s0.bericht[0].stau} ms · ${s0.bericht[0].grund || ""}`);
  let DRAN = s0.K.werte.get("DRAN"); ok("rien de « nicht gelesen »", DRAN.nichtGelesen.length === 0, DRAN.nichtGelesen.join(", "));
  // la même question posée à la base, sans passer par le Teil
  const pruefen = async (n) => {
    const T = (await todos()).filter((t) => !ZU.includes(t.status)), ab = new Set((await db.query("select p.drole, p.rolle from public.tagesbericht_fenster f join public.profiles p on p.id = f.profil_id where current_date between f.von and f.bis")).rows.map((x) => (KONTEN.find((k) => k.rolle === x.rolle) || x).drole)), V = new Map((await db.query("select profil, vertretung from public.zwilling_vertretung")).rows.map((x) => [x.profil, x.vertretung]));
    const ids = new Map(KONTEN.map((k) => [k.id, k.drole])); let g = 0; const weg = [];
    for (const t of T) { const rolle = t.besitzerRolle || ids.get(t.besitzerId), soll = ab.has(rolle) ? V.get(rolle) || rolle : rolle, v = DRAN.vorgaenge.find((x) => x.id === (t.refTabelle === "ketten" ? t.refId : t.id)); if (v && (v.dran === soll || v.daneben.includes(rolle))) g++; else weg.push(`${t.id} soll ${soll} ist ${v && v.dran}`); }
    ok(`${n} : chaque tâche ouverte est chez le même profil que dans la base`, !weg.length, `égalité ${g}/${T.length}${weg.length ? " · " + weg.slice(0, 4).join(" | ") : ""}`);
  };
  await pruefen("départ");
  /** Un geste ailleurs, puis la cloche du temps réel : combien de temps jusqu'à la nouvelle main chez celle qui regarde ? */
  const geste = async (n, tun, tabellen, soll) => {
    const vor = DRAN, neu = new Promise((r) => { warte = r; }), r = await tun(), t0 = Date.now(); chef.tu(() => d.geaendert(tabellen)); const s = await Promise.race([neu, new Promise((x) => setTimeout(() => x(null), 20000))]); warte = null;
    if (!s) return ok(n, false, "pas de nouvelle lecture"); const ms = Date.now() - t0; DRAN = s.K.werte.get("DRAN") || null; const u = uebergaben(vor, DRAN); ok(n, soll(u, DRAN, r) && ms < 5000 && (!DRAN || !vor || JSON.stringify(DRAN.hand) === JSON.stringify(u)), `${ms} ms · ${u.map((x) => `${x.art} ${x.von || "—"}→${x.nach || "—"}`).join(", ") || "aucune remise"}${r && (r.refus || r.fehler) ? " · geste : " + JSON.stringify(r).slice(0, 200) : ""}`); return s;
  };
  const KO = ["app_state#state:koordination", "app_state#state:ketten"];
  // 1. le porteur d'une étape la finit et la passe, par le geste de l'app
  const kt = (await todos()).filter((t) => t.refTabelle === "ketten" && !ZU.includes(t.status)); let getan = false;
  for (const t of kt) {
    const v = DRAN.vorgaenge.find((x) => x.id === t.refId); const ket = js((await eins("select value from public.app_state where key = 'state:ketten'")).value).find((k) => k.id === t.refId), P = ((ket && ket.kontext.folge.schritte) || []).map((x) => x.profil); if (!v || v.fuer || getan || v.daneben.length || !P[v.schritt] || P[v.schritt] === v.rolle) continue; const wer = v.dran; if (wer === "chefin" || !KONTEN.some((k) => k.drole === wer)) continue;
    const s = await sitzung(wer), G = (await s.L("modules/tagesbericht/ablaufRepository.js")).ablaufGesten, heute = kontextNeu({}).heute;
    const r = await s.tu(() => G.weitergeben({ aufgabeId: t.id, ich: { kontoId: s.kontoId, drole: wer, rolle: s.konto.rolle, name: "Übung" }, heute })); if (r.refus || r.fehler) { console.log("     essai", v.name, wer, JSON.stringify(r).slice(0, 220)); continue; }
    getan = true; await geste(`étape finie et passée (${wer})`, async () => r, KO, (u) => u.length === 1 && u[0].id === t.refId && u[0].von === wer && u[0].nach && u[0].nach !== wer); await pruefen("après la passation");
    const f = dranFuerFall({ zustaendig: wer, ablauf: { vorgang: t.refId } }, DRAN); ok("le cas de la ville montre le nouveau profil, plus l'ancien", f && f.gemessen && f.profil !== wer, JSON.stringify(f && [f.profil, f.fuer]));
  }
  ok("un porteur a pu passer son étape", getan);
  // 2. la direction donne une tâche à un autre profil
  const m2 = await sitzung("master"), R = (await m2.L("modules/koordination/repository.js")).koordinationRepository;
  await geste("tâche donnée à un autre profil", () => m2.tu(() => R.todoSpeichern({ id: "pa-td-3", besitzerRolle: "lnb" })), KO, (u) => u.length === 1 && u[0].id === "pa-td-3" && u[0].von === "qm" && u[0].nach === "lnb"); await pruefen("après la nouvelle attribution");
  // 3. l'absent revient, puis repart
  await geste("l'absent revient", () => db.query("update public.tagesbericht_fenster set von = current_date - 4, bis = current_date - 1"), ["tagesbericht_fenster"], (u) => u.length > 0 && u.every((x) => x.art === "zurueck" && x.von === "material" && x.nach === "fuhrpark")); await pruefen("après le retour");
  await geste("l'absent repart", () => db.query("update public.tagesbericht_fenster set bis = current_date + 2"), ["tagesbericht_fenster"], (u) => u.length > 0 && u.every((x) => x.art === "vertretung" && x.nach === "material")); await pruefen("après le départ");
  // 4. rien n'a changé : aucune main ne bouge ; une lecture coupée : dit, aucune remise inventée, et la suite reprend
  await geste("cloche sans changement : aucune remise", async () => null, KO, (u) => u.length === 0);
  const gut = DRAN; sperre = (p, m, wer, alles) => wer === "chefin" && /koordination|ketten|app_state|kv_/.test(alles);
  await geste("lecture coupée : « nicht gelesen », aucune remise inventée", async () => null, KO, (u, D) => u.length === 0 && (!D || D.nichtGelesen.length > 0)); sperre = null; const st = lesungen[lesungen.length - 1]; console.log("     dit :", JSON.stringify(st.nichtGelesen).slice(0, 200), DRAN && DRAN.nichtGelesen);
  await geste("réseau revenu : les mêmes mains qu'avant", async () => null, KO, (u, D) => D && D.nichtGelesen.length === 0 && uebergaben(gut, D).length === 0); await pruefen("à la fin");
  ok("celle qui regarde n'a rien écrit", !schreibt.chefin, [...(schreibt.chefin || [])].join(", ")); ok("aucun hôte étranger", fremd === 0, String(fremd)); console.log("Lectures :", lesungen.map((s) => (s.bericht[0] || {}).ms).join(", "), "ms · écritures des acteurs :", JSON.stringify(Object.fromEntries(Object.entries(schreibt).map(([k, v]) => [k, [...v]])))); if (fehlerRufe.length) console.log("Refus et erreurs :", [...new Set(fehlerRufe)].slice(0, 8)); d.halt();
} catch (e) { ok("déroulé complet", false, String((e && e.stack) || e).slice(0, 900)); }
for (const v of offen) await v.close(); await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
