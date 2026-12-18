// ============================================================
//  19.12.2026 · C2-ZWEI-TABS-C2 (compte 2, lot F44) — LA MÉTHODE « DEUX ONGLETS » (scripts/recette-r7-1218/zwei-tabs*.mjs,
//  branches RACCORD) sur les écritures des écrans du COMPTE 2.
//  Recensement (grep rpc/insert/update/upsert/delete/localStorage sur les fichiers c2 de reprise/c2-integration-1219) :
//   · ÉCRIT au serveur : v2/kanal/chatEreignis.js → einmal.js → RPC zwilling_ereignis_melden (un fait par Baustelle) ;
//   · ÉCRIT dans le navigateur : la marque « seit deinem letzten Besuch » (ReelModi.jsx, V2Zwilling.jsx, localStorage) ;
//   · le reste (dossier, pilote, stamm, choix, inverse, terrain, zwilling/BueroEcht) : LECTURE seule (kopie, schreibt:false ;
//     BueroEcht/ReelModi refusent tout RPC autre que zwilling_buero_offen_lesen).
//  Ce script rejoue l'écriture serveur, en vrai Chromium, avec le VRAI module chatEreignis.js (servi par vite DEV) :
//   · deux ONGLETS (un contexte, deux pages : même navigateur, même stockage) et deux CONTEXTES (deux appareils) ;
//   · A écrit, puis B écrit SANS RELIRE ; hors ligne puis en ligne ; double clic ; A et B au même instant.
//  Le serveur : PGlite, arbre ENTIER des migrations (src/__tests__/m2-s-droits/_welt.js), partagé par les onglets ;
//  un PostgREST minimal (/rest/v1/rpc/<fn>, rôle authenticated, JWT factice du compte einsatzleiter). Aucun réseau :
//  toute autre adresse est coupée et comptée (« fremd »). Vérité = la ligne zwilling_fakten relue en base à la fin.
//
//  COMMANDE : node scripts/recette-c2-zwei-tabs-1219/zwei-tabs-c2.mjs [--schalter an|aus] [--sortie <dossier hors dépôt>]
//   --schalter an : clé concept:v2_zwei_tabs_c2_1219 posée dans la carte des onglets (défaut : aus = l'app d'hier).
//  Sortie : rapport.json (un verdict par cas). Code 0 = rapport écrit (le verdict est DANS le rapport) ; 2 = garde.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
process.chdir(ROOT);
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SCHALTER_AN = opt("--schalter", "aus") === "an";
const SORTIE = path.resolve(opt("--sortie", path.join("/tmp", "recette-c2-zwei-tabs-1219", SCHALTER_AN ? "an" : "aus")));
const FAKE = "https://bank.supabase.co";
const SEITE = "/__c2-zwei-tabs.html";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
{
  const rel = path.relative(ROOT, SORTIE);
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) { console.error(`GARDE : la sortie ${SORTIE} est dans le dépôt.`); process.exit(2); }
}
fs.mkdirSync(SORTIE, { recursive: true });

export const FAELLE = [
  { id: "onglets-nacheinander", kontexte: 1, art: "nacheinander", text: "deux onglets : A écrit (frist récente), puis B (autre semaine, frist ancienne) écrit sans relire" },
  { id: "onglets-geschlossen", kontexte: 1, art: "geschlossen", text: "deux onglets : A écrit, le bureau ferme le fait, puis B écrit sa frist ancienne" },
  { id: "onglets-offline", kontexte: 1, art: "offline", text: "deux onglets : B hors ligne échoue, A écrit, B revient en ligne et réessaie" },
  { id: "onglets-gleichzeitig", kontexte: 1, art: "gleichzeitig", text: "deux onglets : A et B écrivent au même instant (A part le premier, B 5 ms après avec sa frist ancienne)" },
  { id: "onglets-doppelklick", kontexte: 1, art: "doppelklick", text: "un onglet : la même écriture deux fois de suite (double clic)" },
  { id: "kontexte-nacheinander", kontexte: 2, art: "nacheinander", text: "deux contextes (deux appareils) : A écrit, puis B écrit sans relire" },
];

// ---------- le serveur : PGlite, arbre entier ----------
async function serverBauen() {
  const { weltAufbauen, KONTEN } = await import("../../src/__tests__/m2-s-droits/_welt.js");
  const db = await weltAufbauen();
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`,
  [JSON.stringify({ "zwilling:ein_zustand_1213": "an", "zwilling:chat_ereignis_1219": "an" })]);
  let kette = Promise.resolve();
  const seriell = (fn) => { const p = kette.then(fn, fn); kette = p.catch(() => {}); return p; };
  const subs = new Set(Object.values(KONTEN).map((k) => k.sub));
  let aufrufe = 0;
  async function rpc(name, sub, a) {
    if (!/^[a-z0-9_]+$/.test(name) || !subs.has(sub)) return { status: 401, body: { message: "kein Konto" } };
    const keys = Object.keys(a || {}).filter((k) => /^p_[a-z_]+$/.test(k));
    const satz = `select public.${name}(${keys.map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`;
    return seriell(async () => {
      aufrufe++;
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
        const r = (await db.query(satz, keys.map((k) => a[k]))).rows[0].r;
        await db.exec("commit");
        return { status: 200, body: r };
      } catch (e) { await db.exec("rollback"); return { status: 400, body: { code: e.code || "", message: String(e.message || e).slice(0, 120) } }; }
    });
  }
  const fakt = async (id) => (await seriell(() => db.query("select frist::text frist, offen, geschlossen_am is not null zu from public.zwilling_fakten where id = $1", [id]))).rows[0] || null;
  const schliessen = (id) => seriell(() => db.query("update public.zwilling_fakten set offen = false, geschlossen_am = now() where id = $1", [id]));
  return { db, rpc, fakt, schliessen, sub: KONTEN.einsatzleiter.sub, aufrufe: () => aufrufe };
}

const jwt = (sub) => ["e30", Buffer.from(JSON.stringify({ sub, role: "authenticated" })).toString("base64url"), "sig"].join(".");

// ---------- la page : le VRAI chatEreignis.js, la porte réseau = fetch vers le serveur factice ----------
const HTML = (schalterAn) => `<!doctype html><meta charset="utf-8"><title>c2 zwei tabs</title><body>
<script type="module">
import { chatEreignisMelden } from "/src/modules/v2/kanal/chatEreignis.js";
import { einmalTorSetzen } from "/src/modules/v2/kanal/einmal.js";
import { schalterLeserSetzen } from "/src/lib/schalterKarte.js";
const karte = { "zwilling:ein_zustand_1213": "an", "zwilling:chat_ereignis_1219": "an"${schalterAn ? ', "concept:v2_zwei_tabs_c2_1219": "an"' : ""} };
schalterLeserSetzen(() => karte);
window.__rpcAnzahl = 0;
einmalTorSetzen({ rpc: async (n, a) => {
  window.__rpcAnzahl++;
  const r = await fetch("${FAKE}/rest/v1/rpc/" + n, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + window.__jwt }, body: JSON.stringify(a) });
  const j = await r.json();
  if (!r.ok) throw j;
  return j;
} });
window.__melden = (e) => chatEreignisMelden(e);
window.__bereit = true;
</script></body>`;

async function main() {
  const t0 = Date.now();
  const S = await serverBauen();
  console.log(`[welt] PGlite prêt en ${Date.now() - t0} ms`);
  Object.assign(process.env, { VITE_SUPABASE_URL: "https://faux.supabase.co", VITE_SUPABASE_ANON_KEY: "faux" });
  const { createServer } = await import("vite");
  const seite = { name: "c2-zwei-tabs-seite", configureServer(s) { s.middlewares.use((req, res, next) => { if (req.url && req.url.startsWith(SEITE)) { res.setHeader("content-type", "text/html"); res.end(HTML(SCHALTER_AN)); } else next(); }); } };
  const vite = await createServer({ root: ROOT, configFile: path.join(ROOT, "vite.config.js"), logLevel: "error", plugins: [seite], server: { host: "127.0.0.1", port: 0, hmr: false } });
  await vite.listen();
  const BASE = `http://127.0.0.1:${vite.httpServer.address().port}`;
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const fremd = [];
  const offline = new WeakSet();

  async function kontext() {
    const ctx = await browser.newContext({ serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.route("**/*", async (route) => {
      const q = route.request(); const url = q.url();
      if (url.startsWith(BASE)) return route.continue();
      if (url.startsWith(FAKE)) {
        if (offline.has(q.frame().page())) return route.abort("internetdisconnected").catch(() => {});
        const sub = String(q.headers().authorization || "").replace(/^Bearer\s+/i, "").split(".")[1];
        let s = null; try { s = JSON.parse(Buffer.from(sub || "", "base64url").toString()).sub; } catch { /* rien */ }
        const an = await S.rpc(new URL(url).pathname.replace("/rest/v1/rpc/", ""), s, JSON.parse(q.postData() || "{}"));
        return route.fulfill({ status: an.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify(an.body) }).catch(() => {});
      }
      fremd.push(url.slice(0, 80)); return route.abort().catch(() => {});
    });
    return ctx;
  }
  async function onglet(ctx) {
    const p = await ctx.newPage();
    p.__fehler = [];
    p.on("pageerror", (e) => p.__fehler.push(String(e.message || e).slice(0, 200)));
    await p.goto(BASE + SEITE, { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => window.__bereit === true, null, { timeout: 120000 }).catch((e) => { throw new Error(`page pas prête : ${p.__fehler.join(" | ")} ${String(e.message).slice(0, 80)}`); });
    await p.evaluate((t) => { window.__jwt = t; }, jwt(S.sub));
    return p;
  }
  const melden = (p, e) => p.evaluate((x) => window.__melden(x).then((r) => r || null), e);

  const ergebnisse = [];
  let n = 0;
  for (const f of FAELLE) {
    n++;
    const ref = `zweitabs${String(n).padStart(2, "0")}${SCHALTER_AN ? "an" : "aus"}`;
    const id = `ereignis:chat_problem:baustelle:${ref}`;
    const E = (frist) => ({ art: "chat_problem", objektArt: "baustelle", objektRef: ref, titel: "Problem im Chat", frist });
    const NEU = "2026-12-18", ALT = "2026-12-11";
    const ctxA = await kontext();
    const ctxB = f.kontexte === 2 ? await kontext() : ctxA;
    const A = await onglet(ctxA), B = await onglet(ctxB);
    const vorAufrufe = S.aufrufe();
    let erwartet = { frist: NEU, offen: true };
    if (f.art === "nacheinander") { await melden(A, E(NEU)); await melden(B, E(ALT)); }
    if (f.art === "geschlossen") { await melden(A, E(NEU)); await S.schliessen(id); await melden(B, E(ALT)); erwartet = { frist: NEU, offen: false }; }
    if (f.art === "offline") { offline.add(B); await melden(B, E(ALT)); await melden(A, E(NEU)); offline.delete(B); await melden(B, E(ALT)); }
    if (f.art === "gleichzeitig") { await Promise.all([melden(A, E(NEU)), warte(5).then(() => melden(B, E(ALT)))]); }
    if (f.art === "doppelklick") { await Promise.all([melden(A, E(NEU)), melden(A, E(NEU))]); erwartet = { frist: NEU, offen: true, aufrufe: 1 }; }
    await warte(200);
    const ist = await S.fakt(id);
    const aufrufe = S.aufrufe() - vorAufrufe;
    const ok = !!ist && ist.frist === erwartet.frist && ist.offen === erwartet.offen && (erwartet.aufrufe === undefined || aufrufe === erwartet.aufrufe);
    const fehler = [...A.__fehler, ...(B === A ? [] : B.__fehler)];
    ergebnisse.push({ id: f.id, text: f.text, erwartet, ist, serverAufrufe: aufrufe, verlust: !ok, fehler });
    console.log(`${ok ? "VERT " : "PERTE"} ${f.id} — attendu ${JSON.stringify(erwartet)} · base ${JSON.stringify(ist)} · appels ${aufrufe}`);
    await ctxA.close(); if (ctxB !== ctxA) await ctxB.close();
  }
  await browser.close(); await vite.close(); await S.db.close();
  const rapport = { schalter: SCHALTER_AN ? "an" : "aus", faelle: ergebnisse, verluste: ergebnisse.filter((x) => x.verlust).map((x) => x.id), fremd };
  fs.writeFileSync(path.join(SORTIE, "rapport.json"), JSON.stringify(rapport, null, 2));
  console.log(`schalter ${rapport.schalter} · pertes ${rapport.verluste.length}/${ergebnisse.length} (${rapport.verluste.join(", ") || "—"}) · hôtes étrangers ${fremd.length} · ${SORTIE}/rapport.json`);
}

main().catch((e) => { console.error(e); process.exit(1); });
