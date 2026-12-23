// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · C2-PLAN-QUELLEN · 23.12.2026 — LE BANC D'ÉGALITÉ COMMUN : scripts d'origine (bus, ausfuhr/) contre Teile,
//  sur le monde inventé du dépôt (PGlite + double PostgREST, dans ce processus : aucun navigateur, aucun hôte réel).
//    BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/gleich.mjs --ausfuhr <…/ausfuhr> --karte <CLES….tsv> \
//      --skripte s1,f/g0,f/kurz,f/g2 --teile quellen,appstand,kurz [--namen Q,ST] [--profil chefin] [--welt <module.mjs>] [--nochmal]
//   · les scripts sont joués dans l'ordre donné ; seules leurs constantes de jour, de lundi, de semaine et de compte suivent ce monde ;
//   · un besoin (`braucht`) que les Teile donnés ne livrent pas est pris dans la sortie des scripts ;
//   · chaque nom livré qui existe aussi chez les scripts est comparé feuille par feuille (--namen : seulement ceux-là) ;
//     deux instants à moins de 15 minutes l'un de l'autre = la même heure de lecture, comptés à part ;
//   · par Teil : durée, blocage de l'écran, TABLES vraiment derrière ses appels (fonctions de la base suivies), et ce qu'il ÉCRIT (doit être vide) ;
//   · --ausdruck "NAME=expr;…" : une valeur à comparer que le script ne pose pas en global (APPSTAND=AS.appStand()) ;
//   · --welt : module { default: async (db) => … } qui complète le monde inventé ; --nochmal : un 2e passage doit donner la même chose.
//   · --aendern <module> : module { tabellen, default: async (db, { L, K, SB }) => … } ; un changement, puis SEULS les Teile touchés repassent :
//     ce qui a changé est compté par nom livré, et doit être exactement ce qu'un passage complet tout neuf donnerait, la mémoire de session de
//     l'app vidée comme par un rechargement de la page (direkt/vergessen.js).
//  rc 0 = tout est égal, rien n'est écrit, aucun Teil en échec.
// ============================================================
import fs from "node:fs"; import path from "node:path"; import os from "node:os";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; }, liste = (n) => (arg(n) || "").split(",").map((x) => x.trim()).filter(Boolean);
const ausfuhr = path.resolve(arg("ausfuhr")), karte = path.resolve(arg("karte")), drole = arg("profil", "chefin"), weltMehr = arg("welt") ? path.resolve(arg("welt")) : null;
const FAKE = "https://bank.supabase.co", TOT = "http://127.0.0.1:9"; process.env.TZ = "Europe/Berlin";
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: TOT, VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: TOT, VITE_SUPABASE_KEY: "bidon" });
const { bankStarten, KONTEN, WURZEL } = await import("../planspiel-abnahme-1222/bank.mjs"), leer = fs.mkdtempSync(path.join(os.tmpdir(), "gleich-"));
const bank = await bankStarten({ karte, dist: leer }), db = bank.db; if (weltMehr) await (await import(weltMehr)).default(db);
// tout ce qui s'écrit laisse une trace (table, geste), quel que soit le chemin
await db.exec(`create table public.bank_spur (n bigserial, tab text, geste text); create function public.bank_spur_f() returns trigger language plpgsql security definer as $$ begin insert into public.bank_spur (tab, geste) values (tg_table_name, tg_op); return null; end $$;
do $$ declare t record; begin for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and not c.relispartition and c.relname <> 'bank_spur' loop execute format('create trigger zz_bank_spur after insert or update or delete on public.%I for each row execute function public.bank_spur_f()', t.relname); end loop; end $$;`);
const spur = async () => { const r = (await db.query("select tab || ' ' || lower(geste) k, count(*)::int n from public.bank_spur group by 1 order by 1")).rows; await db.query("delete from public.bank_spur"); return r.map((x) => `${x.k} ${x.n}`); };
const { PgRest } = await import("../r33/boot-bank/pgrest.mjs"), { PASSWORT } = await import("../r33/boot-bank/welt.mjs"), rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))), rufe = new Map(), fehler = new Map(); let fremd = 0;
globalThis.fetch = async (url, init = {}) => {
  const u = typeof url === "string" ? url : url.url || String(url); if (!u.startsWith(FAKE)) { fremd++; console.log("fremd", u.slice(0, 60)); throw new TypeError("kein Netz"); }
  const h = {}; new Headers(init.headers || url.headers || {}).forEach((v, k) => { h[k] = v; }); let b = init.body; if (b && typeof b !== "string") b = Buffer.from(await new Response(b).arrayBuffer()).toString();
  const pfad = new URL(u).pathname; rufe.set(pfad, (rufe.get(pfad) || 0) + 1);
  if (!/\/auth\//.test(pfad)) for (const [, k] of `${decodeURIComponent(u)} ${b || ""}`.matchAll(/((?:state|plan|kv|dok|chat):[A-Za-z0-9_:.-]+)/g)) rufe.set("schluessel/" + k, (rufe.get("schluessel/" + k) || 0) + 1);
  let a; try { a = await rest.behandeln({ method: init.method || "GET", url: u, headers: h, body: b || null }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e.message) }) }; }
  if (a.status >= 400) { const k = `${a.status} ${pfad} ${String(a.body || "").slice(0, 90)}`; fehler.set(k, (fehler.get(k) || 0) + 1); }
  return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { "content-type": "application/json", ...(a.headers || {}) } });
};
const { createServer } = await import("vite"), vite = await createServer({ root: WURZEL, logLevel: "error", mode: "development", server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
await import(path.join(ausfuhr, "huelle.mjs")); globalThis.location = new URL("http://bank.staging.localhost/");
const L = (p) => vite.ssrLoadModule(p), S = path.join(leer, "w"); for (const d of ["echt94/f", "final/echt/app", "final/echt/roh"]) fs.mkdirSync(path.join(S, d), { recursive: true });
const { supabase } = await L("/src/supabase.js"), an = await supabase.auth.signInWithPassword({ email: KONTEN.find((k) => k.drole === drole).email, password: PASSWORT }); if (!an.data || !an.data.session) { console.log("nicht angemeldet", an.error && an.error.message); process.exit(2); }
{ const [R, V] = await Promise.all([L("/src/lib/rechte.js"), L("/src/lib/verlauf.js")]); V.setVerlaufAkteur({ name: "Bank", drole }); R.setRechteProfil(drole); await R.rechteLaden(supabase); }   // ce que la coque de l'app a fait avant : qui est là, et ses droits
const D = "/src/modules/planspielFassung/direkt/", { kontextNeu } = await L(D + "kontext.js"), { laufen, ordnen } = await L(D + "lauf.js"), K0 = kontextNeu({ sb: supabase, profil: drole });
// la copie des comptes que f/kurz2.js, f/profil.js … lisent dans un fichier : ici la table du monde inventé
for (const [t, sql] of Object.entries({ _traeger: "select p.id, p.email, p.role, p.drole d, p.droles, p.aktiv, p.mitarbeiter_id ma, split_part(p.email, '@', 1) as name from public.profiles p" })) { try { fs.writeFileSync(path.join(S, "final/echt/roh", t + ".json"), JSON.stringify((await db.query(sql)).rows)); } catch (e) { console.log("roh", t, String(e.message).slice(0, 120)); } }
const F = Object.getPrototypeOf(async () => {}).constructor; globalThis.de ||= (iso) => (iso ? String(iso).slice(0, 10).split("-").reverse().join(".") : null); let schlecht = 0;
for (const s of liste("skripte")) {
  const t = Date.now(), text = fs.readFileSync(path.join(ausfuhr, s + ".js"), "utf8").replaceAll('"2026-12-22"', JSON.stringify(K0.heute)).replaceAll('"2026-12-21"', JSON.stringify(K0.montag)).replaceAll('"KW 52"', JSON.stringify("KW " + K0.kw)).replaceAll('"chefin"', JSON.stringify(drole)).replaceAll("/^21\\.12/", `/^${K0.montag.slice(8)}\\.${K0.montag.slice(5, 7)}/`);
  let r = null; try { r = await new F("L", "DB", "FS", "S", "INFO", "SB", text)(L, db, fs, S, () => ({}), supabase); } catch (e) { console.log("SKRIPT", s, "gescheitert:", String((e && e.stack) || e).slice(0, 500)); schlecht++; }
  console.log("Skript", s, Date.now() - t, "ms", process.env.ZEIGE ? JSON.stringify(r).slice(0, +process.env.ZEIGE || 400) : "");
}
const alt = { ...globalThis }; await spur();
if (arg("ausdruck")) for (const x of arg("ausdruck").split(";")) { const i = x.indexOf("="); alt[x.slice(0, i).trim()] = new Function(...Object.keys(alt).filter((k) => /^[A-Za-z]\w*$/.test(k)), `return (${x.slice(i + 1)})`)(...Object.keys(alt).filter((k) => /^[A-Za-z]\w*$/.test(k)).map((k) => alt[k])); }
// quelles tables derrière chaque appel : les fonctions de la base, suivies de proche en proche
const FN = new Map((await db.query("select proname, string_agg(prosrc, ' ') src from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' group by 1")).rows.map((x) => [x.proname, x.src])), TAB = new Set((await db.query("select relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind in ('r','p')")).rows.map((x) => x.t));
const ECHTZEIT = new Set();   // la publication du temps réel n'existe pas dans PGlite : relue dans les migrations, dans l'ordre
for (const f of fs.readdirSync("supabase/migrations").sort()) for (const z of fs.readFileSync("supabase/migrations/" + f, "utf8").split("\n")) for (const m of z.split("--")[0].matchAll(/publication supabase_realtime (add|drop) table (?:public\.)?(\w+)/gi)) ECHTZEIT[m[1].toLowerCase() === "add" ? "add" : "delete"](m[2]);
const IMMER = new Set(["bank_spur", "app_config", "profiles", "rechte_katalog", "role_permissions", "rechte_je_konto"]);   // droits et clés : lus partout, dits à part
const tabellenVon = (start) => { const da = new Set(), aus = new Set(), auf = [...start]; for (let n = auf.pop(); n; n = auf.pop()) { if (da.has(n)) continue; da.add(n); if (TAB.has(n)) { aus.add(n); continue; } for (const [, w] of (FN.get(n) || "").matchAll(/public\.([a-z0-9_]+)/g)) if (TAB.has(w)) aus.add(w); else if (FN.has(w)) auf.push(w); } return [...aus].filter((x) => !IMMER.has(x)).sort(); };
const teile = []; for (const n of liste("teile")) { let m = null; for (const o of ["teile", "bauer"]) if (fs.existsSync(path.join(WURZEL, D, o, n + ".js"))) m = await L(`${D}${o}/${n}.js`); if (!m) { console.log("Teil unbekannt:", n); process.exit(2); } teile.push({ ...m.teil }); }
const da = new Set(teile.flatMap((t) => t.liefert)); for (const b of new Set(teile.flatMap((t) => t.braucht))) if (!da.has(b)) teile.push({ name: `(${b} aus dem Skript)`, braucht: [], liefert: [b], tabellen: [], fremd: true, rechne: async () => ({ [b]: alt[b] }) });
const je = new Map(); for (const t of teile) { const f = t.rechne; t.rechne = async (K, h) => { rufe.clear(); fehler.clear(); await spur(); let x; try { x = await f.call(t, K, h); } finally { await new Promise((r) => setTimeout(r, 60)); je.set(t.name, { rufe: [...rufe], fehler: [...fehler], schreibt: await spur() }); } return x; }; }
const K = kontextNeu({ sb: supabase, profil: drole, jetzt: alt.JETZT instanceof Date ? alt.JETZT.getTime() : Date.now() }), r = await laufen(K, teile);
for (const f of ordnen(teile).fehler) { console.log("KETTE", f); schlecht++; }
for (const e of r.bericht) { const t = teile.find((x) => x.name === e.name), j = je.get(e.name); if (t.fremd) continue; if (e.zustand !== "fertig") schlecht++; console.log(`\nTeil ${e.name}: ${e.zustand} ${e.ms} ms, hält den Bildschirm ${e.stau ?? 0} ms an (die Bank rechnet im selben Prozess mit) ${e.grund || ""}`); if (!j) continue;
  const taub = [...new Set(t.tabellen.filter((x) => !x.includes("#")))].filter((x) => x !== "uhr" && x !== "app_state" && !ECHTZEIT.has(x)); if (taub.length) console.log("  erklärt, aber ohne Echtzeit (die Datenbank meldet diese Änderungen nicht)", JSON.stringify(taub)); for (const x of t.tabellen) if (x !== "uhr" && !TAB.has(x.split("#")[0])) { console.log("  TABELLE GIBT ES NICHT:", x); schlecht++; }
  const namen = j.rufe.map(([p]) => p.split("/").pop()).filter((p) => !/:/.test(p)), tab = tabellenVon(namen), erkl = new Set(t.tabellen.map((x) => x.split("#")[0]));
  console.log("  Aufrufe", j.rufe.filter(([p]) => !p.startsWith("schluessel/")).reduce((a, [, n]) => a + n, 0), JSON.stringify(j.rufe.filter(([p]) => !p.startsWith("schluessel/")).map(([p, n]) => p.split("/").pop() + (n > 1 ? "×" + n : "")))); const sch = j.rufe.filter(([p]) => p.startsWith("schluessel/")).map(([p]) => p.slice(11)); if (sch.length) console.log("  Schlüssel", JSON.stringify(sch));
  console.log("  Tabellen dahinter", tab.length, JSON.stringify(tab)); const f = tab.filter((x) => !erkl.has(x)); if (f.length) console.log("  NICHT IN tabellen:", JSON.stringify(f)); if (j.schreibt.length) { console.log("  SCHREIBT", JSON.stringify(j.schreibt)); schlecht++; } if (j.fehler.length) console.log("  Fehler", JSON.stringify(j.fehler)); }
// ---- der Vergleich
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d/; let gleich = 0, uhr = 0, weg = []; const flach = (x) => (x instanceof Map ? { __Map: [...x] } : x instanceof Set ? { __Set: [...x] } : x instanceof Date ? x.toISOString() : typeof x === "function" ? "ƒ" : x);
const vgl = (a0, b0, p, weit = new WeakMap()) => { const a = flach(a0), b = flach(b0); if (a && b && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) { if (weit.get(a) === b) return; weit.set(a, b); if (a === b) { gleich++; return; } for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) vgl(a[k], b[k], `${p}.${k}`, weit); return; }
  if (Object.is(a, b)) gleich++; else if (typeof a === "string" && typeof b === "string" && ISO.test(a) && ISO.test(b) && Math.abs(Date.parse(a) - Date.parse(b)) < 900000) { uhr++; if (process.env.ZEIGE) console.log("   Uhrzeit", p); } else weg.push([p, a, b]); };
const fest = (v) => { try { return JSON.parse(JSON.stringify(v, (_k, x) => (x instanceof Date ? x : flach(x)))); } catch { return "ƒ"; } };   // une photo des valeurs, sans fonctions ni références partagées
const nur = liste("namen"), eigene = teile.filter((t) => !t.fremd).flatMap((t) => t.liefert); let G = 0, W = 0;
const runde = (von, zu, wort) => { for (const n of eigene) { if (nur.length && !nur.includes(n)) continue; if (von[n] === undefined) { console.log(`${wort} ${n}: vom Skript nicht geliefert`); continue; } gleich = uhr = 0; weg = []; vgl(von[n], zu.werte.get(n), n); G += gleich + uhr; W += weg.length; console.log(`${wort} ${n}: ${gleich + uhr}/${gleich + uhr + weg.length}${uhr ? ` (davon ${uhr} Uhrzeiten der Lesung)` : ""}`); for (const x of weg.slice(0, 12)) console.log("   ANDERS", x[0], JSON.stringify(x[1])?.slice(0, 140), "→", JSON.stringify(x[2])?.slice(0, 140)); } };
console.log(""); runde(alt, K, "Gleichheit");
if (process.argv.includes("--nochmal")) { const N = kontextNeu({ sb: supabase, profil: drole, jetzt: K.jetzt }); await laufen(N, teile); runde(Object.fromEntries(K.werte), N, "Nochmal"); }
if (arg("aendern")) {
  const m = await import(path.resolve(arg("aendern"))); console.log("\nÄnderung:", await m.default(db, { L, K, SB: supabase }));
  const alles = structuredClone(Object.fromEntries(eigene.map((n) => [n, fest(K.werte.get(n))]))), N = kontextNeu({ sb: supabase, profil: drole, alt: K }), b = await laufen(N, teile, { tabellen: m.tabellen }); console.log("  neu gerechnet:", b.bericht.filter((e) => e.zustand !== "behalten").map((e) => `${e.name} ${e.zustand}${e.gleich ? " (wie vorher)" : ""} ${e.ms} ms`).join(", "), "· behalten:", b.bericht.filter((e) => e.zustand === "behalten").map((e) => e.name).join(", ") || "—");
  let bewegt = 0; for (const n of eigene) { gleich = uhr = 0; weg = []; vgl(alles[n], fest(N.werte.get(n)), n); bewegt += weg.length; console.log(`  ${n}: ${weg.length} Werte anders`, weg.slice(0, 3).map((x) => x[0]).join(" · ")); } if (!bewegt) { console.log("  NICHTS HAT SICH BEWEGT"); schlecht++; }
  const neu = Object.fromEntries(eigene.map((n) => [n, fest(N.werte.get(n))])), G2 = kontextNeu({ sb: supabase, profil: drole, jetzt: N.jetzt }); await (await L(D + "vergessen.js")).sitzungVergessen(); await laufen(G2, teile); G2.werte.forEach((v, n) => G2.werte.set(n, fest(v))); runde(neu, G2, "Teilweise = ganz neu");
}
console.log(`\nGleichheit gesamt ${G}/${G + W} · fremde Hosts ${fremd}`); if (process.env.AUS) fs.writeFileSync(process.env.AUS, JSON.stringify(Object.fromEntries(eigene.map((n) => [n, K.werte.get(n)])), (_k, v) => flach(v)));
await vite.close(); await bank.zu(); process.exit(W || schlecht || fremd ? 1 : 0);
