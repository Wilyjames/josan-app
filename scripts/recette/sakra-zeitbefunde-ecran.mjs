// ============================================================
//  18.11.2026 · LOHN — HARNAIS D'ÉCRAN du hotfix zeitbefunde (lohn:sakra_zeitbefunde_server_1118, migration 20261118150000).
//  Demande M6 13:27Z : « Mein Plan › Zeiterfassung — mein Team », personnes INVENTÉES, AUS puis AN, 390 et 1280.
//
//  CE QUE LE HARNAIS PROUVE, ET CE QU'IL NE PROUVE PAS. Le monde de dev (`?dev=ma&welt=palette&mid=ma-13`, MA-13 =
//  Sakra du jour) écrit en mémoire : il ne passe PAS par la porte serveur. Donc :
//   · la RÉPONSE de la porte est calculée par le VRAI serveur, dans PGlite (toutes les migrations, droits de prod,
//     session du compte MA-13) : app_state_eigen_lesen('state:zeitbefunde'), clé absente (AUS) puis "an" (AN) ;
//   · cette réponse est posée dans le magasin de la page AVANT d'ouvrir la carte : l'écran rend exactement ce que la
//     porte rend (rendu de la forme réduite, à 390 et 1280) ;
//   · la Meldung « anwesend » du Sakra est jouée DEUX FOIS à l'écran ; la map que l'app renverrait est ensuite écrite
//     par le vrai serveur (app_state_eigen_schreiben, session MA-13, clé AN) ; on relit la valeur entière : le texte
//     du Lohn doit être intact.
//  La preuve serveur reste le banc src/__tests__/lohn-1117/sakra-zeitbefunde-server-pglite.test.js.
//
//  DEV LOCAL SEULEMENT : vite lancé ici sur 127.0.0.1, VITE_SUPABASE_* vidées ; TOUTE requête vers un autre hôte est
//  bloquée et rend le cas ROUGE. Aucune cloche : « anwesend » n'en sonne aucune (zeitbefund/repository.js, melden).
//  Données INVENTÉES, marquées RECETTE-* ; aucun nom réel, aucune valeur de paie réelle.
//  Sortie (HORS du dépôt) : <sortie>/resultats.json et <sortie>/png/{aus,an}-{390,1280}.png.
//  Code 0 = vert ; 1 = au moins un critère rouge ; 2 = usage / garde.
//  Usage : node scripts/recette/sakra-zeitbefunde-ecran.mjs [--sortie <dossier>] [--port 5241] [--ohne-fix]
//   --ohne-fix : contre-preuve, le serveur de 813d (sans la migration) — attendu : ROUGE (code 1).
// ============================================================
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { basisAufbauen } from "../../src/__tests__/droits-fuites/_basis.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const STAMP = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const SORTIE = path.resolve(opt("--sortie", path.join("/tmp", "recette-sakra-zeitbefunde", STAMP)));
const PORT = Number(opt("--port", 5241));
const BASE = `http://127.0.0.1:${PORT}`;
const HOTES_OK = new Set(["127.0.0.1", "localhost"]);
const JOUR = "2026-11-09T07:30:00+01:00";   // lundi KW 46 du monde palette : MA-13 y est Sakra
const TAG = "2026-11-09", WOCHE = "09.11-15.11.26";
const SCHALTER = "lohn:sakra_zeitbefunde_server_1118";
const TAILLES = [[390, 844], [1280, 900]];
const rel = path.relative(ROOT, SORTIE);
if (!rel.startsWith("..") && !path.isAbsolute(rel)) { console.error(`GARDE : la sortie ${SORTIE} est dans le dépôt.`); process.exit(2); }
fs.mkdirSync(path.join(SORTIE, "png"), { recursive: true });

// ---------- serveur de dev local, sans Supabase ----------
const env = { ...process.env };
for (const k of Object.keys(env)) if (k.startsWith("VITE_SUPABASE")) env[k] = "";
if (await fetch(`${BASE}/`).then(() => true, () => false)) { console.error(`GARDE : le port ${PORT} répond déjà.`); process.exit(2); }
let vite = spawn(path.join(ROOT, "node_modules", ".bin", "vite"), ["--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore", env, detached: true });
const viteStop = () => { if (!vite) return; try { process.kill(-vite.pid, "SIGTERM"); } catch { /* déjà parti */ } vite = null; };
process.on("exit", viteStop);
let pret = false;
for (let i = 0; i < 240; i++) { try { if ((await fetch(BASE + "/")).ok) { pret = true; break; } } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }
if (!pret) { console.error("serveur local injoignable"); process.exit(2); }

const browser = await chromium.launch();
async function seite([w, h]) {
  const tel = w < 600;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin", locale: "de-DE", serviceWorkers: "block", hasTouch: tel, isMobile: tel });
  const etat = { console: [], reseau: [], module: {} };
  await ctx.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (u.protocol === "data:" || u.protocol === "blob:" || HOTES_OK.has(u.hostname)) return route.continue();
    etat.reseau.push(`${u.protocol}//${u.hostname}`); return route.abort("blockedbyclient");
  });
  const pa = await ctx.newPage();
  pa.on("request", (r) => { const m = /\/src\/(lib\/storage|lib\/woche|modules\/zeitbefund\/logic|data\/queryClient)\.js/.exec(r.url()); if (m) etat.module[m[1]] = r.url(); });
  pa.on("console", (m) => { if (m.type() === "error") etat.console.push(m.text().replace(/\s+/g, " ").slice(0, 160)); });
  pa.on("pageerror", (e) => etat.console.push("exception : " + String(e && e.message || e).slice(0, 160)));
  await pa.clock.setFixedTime(new Date(JOUR));
  await pa.goto(`${BASE}/?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await pa.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 180000 });
  await pa.waitForTimeout(1500);
  return { ctx, pa, etat };
}

// ---------- ① le monde : la semaine du jour et l'équipe de MA-13, lues dans la page ----------
const s0 = await seite([1280, 900]);
const welt = await s0.pa.evaluate(async ({ M, WOCHE }) => {
  const S = await import(M["lib/storage"]); const W = await import(M["lib/woche"]); const L = await import(M["modules/zeitbefund/logic"]);
  const packed = await S.sGet("plan:week:" + WOCHE, null);
  const week = W.unpackWeek ? W.unpackWeek(packed) : packed;
  const sd = await S.sGet("app:stammdaten", {});
  const heute = W.weekEinsaetze(week).filter((e) => e.tag === 0);
  const ich = heute.find((e) => e.name === "MA-13");
  const zeile = (e) => ({ name: e.name, sid: (week.blocks[e.block].days[e.tag] || {}).sid || null, bi: e.block, d: e.tag });
  const team = heute.filter((e) => e.block === ich.block && e.name !== "MA-13").map(zeile);
  //  le tiers INVENTÉ « MA-1 » (préfixe de MA-13 et MA-14 : garde du préfixe), posé dans une case où MA-13 n'est PAS
  //  planifié : un autre bloc ce jour-là s'il y en a un, sinon le premier jour de la semaine où MA-13 n'a pas de Schicht.
  const alle = W.weekEinsaetze(week), ichAm = new Set(alle.filter((e) => e.name === "MA-13").map((e) => `${e.block}|${e.tag}`));
  const andererBlock = (week.blocks || []).findIndex((b, bi) => bi !== ich.block);
  const freierTag = [0, 1, 2, 3, 4, 5, 6].find((d) => !ichAm.has(`${ich.block}|${d}`));
  const tiers = andererBlock >= 0 ? { name: "MA-1", sid: "recette-tiers", bi: andererBlock, d: 0 }
    : { name: "MA-1", sid: "recette-tiers", bi: freierTag != null ? ich.block : 90, d: freierTag != null ? freierTag : 0 };
  const id = (z) => L.zeitbefundId({ sid: z.sid, tag: "2026-11-09", person: { name: z.name } });
  return { packed, sd, ich: zeile(ich), team, tiers, ids: Object.fromEntries([zeile(ich), ...team, tiers].map((z) => [z.name, id(z)])) };
}, { M: s0.etat.module, WOCHE });
await s0.ctx.close();
if (!welt.team.length || !welt.tiers) { console.error("monde palette inattendu : pas d'équipe ou pas de tiers", JSON.stringify({ ich: welt.ich, team: welt.team, tiers: welt.tiers, packedKeys: Object.keys(welt.packed || {}).slice(0, 8) })); process.exit(2); }
const KOLLEGE = welt.team[0];

// ---------- ② la fixture (contenus inventés, marqués RECETTE-*) ----------
const korr = (id, min, text) => ({ id, art: "abrechnung", feld: "abrechnung", kategorie: "RECETTE-KAT", text, beleg: { id: "RECETTE-BELEG" },
  akteur: "RECETTE-LOHN", rolle: "lohn", ts: "2026-11-09T06:00:00Z", version: 1, clientRequestId: "RECETTE-RUF",
  minuten: min, vorschlagMinuten: 495, abweichungMinuten: min - 495, satzCentProStunde: 1, abweichungCent: 0,
  gesehen: null, gesehenVon: null, zurueckgenommen: null });
const eintrag = (z, korrekturen) => ({ sid: z.sid, tag: TAG, person: { name: z.name }, ort: { weekTag: WOCHE, bi: z.bi, d: z.d }, quellen: {}, korrekturen, klaerungRef: null });
const FIXTURE = {
  [welt.ids[welt.ich.name]]: eintrag(welt.ich, [{ id: "n-ich", kategorie: "RECETTE-KAT", text: "RECETTE-SELBST", akteur: "RECETTE-LOHN", ts: "2026-11-09T06:00:00Z", gesehen: null }]),
  [welt.ids[KOLLEGE.name]]: eintrag(KOLLEGE, [korr("a-kollege", 465, "RECETTE-TEXT")]),
  [welt.ids[welt.tiers.name]]: eintrag(welt.tiers, [korr("a-tiers", 480, "RECETTE-AUTRE")]),
};

// ---------- ③ le vrai serveur, dans PGlite ----------
//  --ohne-fix : le monde de 813d (la migration 20261118150000 sautée) — le harnais doit être ROUGE (contre-preuve).
const OHNE_FIX = args.includes("--ohne-fix");
const db = await basisAufbauen(OHNE_FIX ? { ohne: ["20261118150000_lohn_sakra_zeitbefunde_server.sql", "20261118150100_lohn_sakra_zeitbefunde_tempo.sql"] } : {});
const KONTO = "00000000-0000-4000-8000-0000000000e1";
await db.query("insert into auth.users (id, email) values ($1, 'recette-ma13@example.test')", [KONTO]);
await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'recette-ma13@example.test', 'mitarbeiter', 'ma-13', 'MA-13')", [KONTO]);
await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + WOCHE, JSON.stringify(welt.packed)]);
await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(welt.sd)]);
await db.query("insert into public.app_state (key, value, version) values ('state:zeitbefunde', $1, 1)", [JSON.stringify(FIXTURE)]);
const schalter = (an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCHALTER}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCHALTER}' where key = 'read_from'`);
async function alsMa(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTO, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const tuer = () => alsMa(async () => { const t = (await db.query("select public.app_state_eigen_lesen('state:zeitbefunde') v")).rows[0].v; return { wert: JSON.parse(t.value), version: t.version }; });
await schalter(false); const AUS = await tuer();
await schalter(true); const AN = await tuer();
await schalter(false);

// ---------- ④ l'écran ----------
const out = { ohneFix: OHNE_FIX, jour: JOUR, kollege: KOLLEGE.name, tiers: welt.tiers.name, faelle: {}, schreiben: null };
let rot = 0;
const nein = (fall, grund) => { out.faelle[fall].rot.push(grund); rot++; };
let gesendet = null;
for (const [modus, antwort] of [["aus", AUS], ["an", AN]]) for (const t of TAILLES) {
  const fall = `${modus}-${t[0]}`; out.faelle[fall] = { rot: [] };
  const { ctx, pa, etat } = await seite(t);
  //  Le monde palette tire de NOUVEAUX sid à chaque chargement et sème state:zeitbefunde après le premier rendu :
  //  on attend que le semis soit posé (valeur stable), puis la réponse de la porte est REPLACÉE sur les identifiants
  //  de CETTE page (même personne, sid de sa case), posée dans le magasin, et le cache de l'app est invalidé.
  const umschl = await pa.evaluate(async ({ M, v, WOCHE, ids }) => {
    const S = await import(M["lib/storage"]); const W = await import(M["lib/woche"]); const L = await import(M["modules/zeitbefund/logic"]); const Q = await import(M["data/queryClient"]);
    let alt = "", stabil = 0;
    for (let i = 0; i < 40 && stabil < 3; i++) { await new Promise((r) => setTimeout(r, 500)); const j = JSON.stringify(await S.sGet("state:zeitbefunde", {})); stabil = j === alt && j !== "{}" ? stabil + 1 : 0; alt = j; }
    const pk = await S.sGet("plan:week:" + WOCHE, null); const week = W.unpackWeek ? W.unpackWeek(pk) : pk;
    const zuSeite = {}, zuServer = {}, neu = {};
    for (const [k, e] of Object.entries(v)) {
      const o = e && e.ort; const tagSid = o && week.blocks[o.bi] && (week.blocks[o.bi].days[o.d] || {}).sid;
      const name = e && e.person && e.person.name;
      const echt = Object.values(ids).includes(k) && tagSid && !String(e.sid).startsWith("recette-") ? tagSid : e.sid;
      const nk = L.zeitbefundId({ sid: echt, tag: e.tag, person: { name } });
      neu[nk] = { ...e, sid: echt }; zuSeite[k] = nk; zuServer[nk] = k;
    }
    await S.sSet("state:zeitbefunde", neu); await Q.queryClient.invalidateQueries({ queryKey: L.ZEITBEFUND_QK });
    return { zuServer };
  }, { M: etat.module, v: antwort.wert, WOCHE, ids: welt.ids });
  await pa.locator('[data-anker="ma-plan-karte"]').first().click();
  const karte = pa.locator('[data-anker="ma-sakra-zeit"]').first();
  await karte.waitFor({ timeout: 30000 }).catch(() => nein(fall, "carte « mein Team » absente"));
  await pa.waitForTimeout(1200);
  const roh = JSON.stringify(antwort.wert);
  const text = (await karte.innerText().catch(() => "")).replace(/\s+/g, " ");
  const tiersDa = Object.entries(antwort.wert).some(([k, v]) => k === welt.ids[welt.tiers.name] || (v && v.person && v.person.name === welt.tiers.name));
  out.faelle[fall].antwort = { eintraege: Object.keys(antwort.wert).length, RECETTE_TEXT: roh.includes("RECETTE-TEXT"), RECETTE_AUTRE: roh.includes("RECETTE-AUTRE"), tiers: tiersDa, RECETTE_SELBST: roh.includes("RECETTE-SELBST") };
  if (modus === "aus" && !(roh.includes("RECETTE-TEXT") && roh.includes("RECETTE-AUTRE"))) nein(fall, "AUS : la réponse d'aujourd'hui devrait porter RECETTE-TEXT et RECETTE-AUTRE (constat)");
  if (modus === "an") {
    if (roh.includes("RECETTE-TEXT") || roh.includes("RECETTE-AUTRE")) nein(fall, "AN : un texte du Lohn est dans la réponse");
    if (tiersDa) nein(fall, `AN : le tiers ${welt.tiers.name} est dans la réponse`);
    if (!roh.includes("RECETTE-SELBST")) nein(fall, "AN : sa propre entrée a perdu son texte");
  }
  const zeileK = pa.locator('[data-anker="ma-sakra-zeit"] tr.ze-zeile', { hasText: KOLLEGE.name }).first();
  const zk = (await zeileK.innerText().catch(() => "")).replace(/\s+/g, " ");
  out.faelle[fall].zeile = zk.slice(0, 400);
  if (!/7\s*h\s*45/.test(zk)) nein(fall, "la ligne du collègue n'affiche pas 7 h 45");
  if (modus === "an" && /RECETTE/.test(text)) nein(fall, "AN : un texte RECETTE-* est affiché dans la carte");
  const scroll = await pa.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (scroll > 1) nein(fall, `débordement horizontal ${scroll}px`);
  await zeileK.scrollIntoViewIfNeeded().catch(() => {}); await pa.waitForTimeout(300);
  await zeileK.screenshot({ path: path.join(SORTIE, "png", `${fall}.png`) }).catch(() => {});   // la ligne du collègue (la carte vit dans une feuille au téléphone)
  //  la Meldung « anwesend », deux fois (AN, une taille : la valeur renvoyée est la même)
  if (modus === "an") {
    const gesten = [];
    for (let n = 0; n < 2; n++) {
      const wahl = zeileK.locator('[data-anker="ze-praesenz-wahl"]').first();
      await wahl.click().catch(() => {});
      const option = pa.locator('[role="option"]', { hasText: /anwesend/i }).first();
      if (await option.count()) { await option.click(); await pa.waitForTimeout(900); gesten.push("ok"); } else gesten.push("option « anwesend » introuvable");
    }
    out.faelle[fall].meldung = gesten;
    if (gesten.some((g) => g !== "ok")) nein(fall, "Meldung : " + gesten.join(", "));
    out.faelle[fall].nachMeldung = (zeileK ? (await zeileK.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 200) : "");
    if (!gesendet) {   //  la map que l'app renverrait, remise sur les identifiants du serveur (sid du sid de PGlite)
      const roh = await pa.evaluate(async (M) => { const S = await import(M["lib/storage"]); return await S.sGet("state:zeitbefunde", {}); }, etat.module);
      gesendet = Object.fromEntries(Object.entries(roh).map(([k, e]) => { const sk = umschl.zuServer[k]; return sk ? [sk, { ...e, sid: AN.wert[sk] ? AN.wert[sk].sid : e.sid }] : [k, e]; }));
    }
  }
  if (etat.console.length) nein(fall, "console : " + etat.console.slice(0, 3).join(" | "));
  if (etat.reseau.length) nein(fall, "réseau hors 127.0.0.1 : " + [...new Set(etat.reseau)].join(", "));
  await ctx.close();
}

// ---------- ⑤ ce que l'app renverrait, écrit par le vrai serveur (clé AN) : le texte du Lohn est-il intact ? ----------
await schalter(true);
try {
  const r = await alsMa(async () => { try { return (await db.query("select public.app_state_eigen_schreiben('state:zeitbefunde', $1, $2) r", [JSON.stringify(gesendet || {}), AN.version])).rows[0].r; } catch (e) { return { fehler: e.code, text: String(e.message).slice(0, 160) }; } });
  const voll = JSON.parse((await db.query("select value from public.app_state where key = 'state:zeitbefunde'")).rows[0].value);
  const k = welt.ids[KOLLEGE.name], tk = welt.ids[welt.tiers.name];
  //  jsonb range les clés à sa façon : on compare sans l'ordre des clés
  const kanon = (x) => JSON.stringify(x, (_, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((q) => [q, v[q]])) : v));
  out.schreiben = { antwort: r, kollegeKorrekturenIntakt: kanon(voll[k].korrekturen) === kanon(FIXTURE[k].korrekturen),
    tiersIntakt: kanon(voll[tk]) === kanon(FIXTURE[tk]), lohnTextDa: JSON.stringify(voll).includes("RECETTE-TEXT") && JSON.stringify(voll).includes("RECETTE-AUTRE"),
    praesenzQuelle: voll[k].quellen && voll[k].quellen.praesenz ? voll[k].quellen.praesenz.kanal : null };
  if (r && r.fehler) { rot++; out.schreiben.rot = "écriture refusée"; }
  if (!out.schreiben.kollegeKorrekturenIntakt || !out.schreiben.tiersIntakt) { rot++; out.schreiben.rot = "un champ du Lohn a été perdu"; }
  if (out.schreiben.praesenzQuelle !== "sakra") { rot++; out.schreiben.rot = (out.schreiben.rot || "") + " ; la Meldung n'a pas été écrite"; }
} finally { await schalter(false); }

await browser.close(); await db.close(); viteStop();
out.rot = rot;
fs.writeFileSync(path.join(SORTIE, "resultats.json"), JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify({ sortie: SORTIE, rot, faelle: Object.fromEntries(Object.entries(out.faelle).map(([k, v]) => [k, v.rot])), schreiben: out.schreiben }));
process.exit(rot ? 1 : 0);
