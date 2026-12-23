// K11 23.12 : à lancer depuis scripts/planspiel-direkt-abnahme-1223/ (ses voisins). Comme welten.mjs, plus : « Live · Stand » (h96f), et avec UHR sans Worker, car l’horloge du banc n’entre pas dans un Worker.
// ============================================================
//  C2-PLAN-ABNAHME · 23.12.2026 — RÉSERVE R1 : le direct sur d'AUTRES mondes inventés. Un passage complet, puis la vraie page ouverte dans l'app.
//    WELT=leer          la semaine en cours n'est pas au plan (aucune Schicht)
//    WELT=ohnefahrzeug  aucun véhicule, aucune attribution, aucun Führerschein
//    UHR=2026-12-31T09:00  ou  UHR=2027-01-01T09:00   la semaine qui change d'année (KW 53)
//    KARTE=<CLES….tsv> DIST=<build de motor.mjs> node scripts/planspiel-direkt-abnahme-1223/welten.mjs
//  Rouge : un Teil en échec ou écarté, la ville qui ne s'ouvre pas, une erreur de page, un mot vide, une semaine fausse.
// ============================================================
import { verschoben } from "./uhr-welt.mjs"; import fs from "node:fs"; import path from "node:path";
const { direktStarten } = await import("./bank-direkt.mjs"), { HEUTE } = await import("./welt-direkt.mjs"), { PRISE } = await import("./prise.mjs"), { stadtOeffnen, tip, text, zeilen, stand, SCHMUTZ } = await import("./stadt.mjs");
const TMP = path.resolve(process.env.BANK_TMP || "/tmp/planspiel-abnahme"), BILD = path.join(TMP, "bilder-direkt"), WELT = process.env.WELT || (verschoben ? process.env.UHR.slice(0, 10) : "wie-immer"); fs.mkdirSync(BILD, { recursive: true });
const kwVon = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); return Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5) / 7); };
const mo = new Date(`${HEUTE}T12:00:00Z`); mo.setUTCDate(mo.getUTCDate() - ((mo.getUTCDay() + 6) % 7)); const so = new Date(+mo + 6 * 864e5), z = (n) => String(n).padStart(2, "0"), TAG = `${z(mo.getUTCDate())}.${z(mo.getUTCMonth() + 1)}-${z(so.getUTCDate())}.${z(so.getUTCMonth() + 1)}.${String(so.getUTCFullYear()).slice(2)}`;
async function welt(db) {
  const q = async (s, p) => (await db.query(s, p)).rows; await q("select set_config('request.jwt.claims', '', false)");
  const lies = async (k) => { const v = (await q("select value from public.app_state where key = $1", [k]))[0]?.value; return typeof v === "string" ? JSON.parse(v) : v; }, setz = (k, w) => q("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(w)]);
  if (WELT === "leer") {
    await db.exec("set session_replication_role = replica");   // ce monde n'a jamais eu cette semaine : pas de corbeille, pas d'avis d'annulation
    await q("delete from public.schicht_zeilen where schicht_id in (select id from public.schichten where source_key like $1)", [`plan:${TAG}:%`]); await q("delete from public.schichten where source_key like $1", [`plan:${TAG}:%`]); await q("delete from public.plan_wochen where tag = $1", [TAG]); await q("delete from public.app_state where key = $1", [`plan:week:${TAG}`]);
    await db.exec("set session_replication_role = origin"); await setz("plan:index", (await lies("plan:index")).filter((t) => t !== TAG));
    const c = await lies("state:conf2"); for (const k of Object.keys(c)) if (k.startsWith(TAG)) delete c[k]; await setz("state:conf2", c);
  }
  if (WELT === "ohnefahrzeug") { const f = await lies("state:fuhrpark"); await setz("state:fuhrpark", { ...f, fahrzeuge: [], zuordnungen: [], ereignisse: [], kfzKosten: [], fuehrerscheine: {} }); }
  for (const d of Object.keys((await q("select value from public.app_config where key = 'kv_spiegel'"))[0]?.value || {})) await q("select public.kv_spiegel_angleichen($1, true)", [d]).catch((e) => console.error(`[welt] Spiegel ${d}: ${e.message.slice(0, 90)}`));
  console.error(`[welt] ${WELT} · heute ${HEUTE} · Woche ${TAG} (KW ${kwVon(HEUTE)}) : ${(await q("select count(*)::int n from public.schichten where source_key like $1", [`plan:${TAG}:%`]))[0].n} Schichten`);
}
const bank = await direktStarten({ karte: process.env.KARTE, an: ["planspiel:fassung_1223", ...(process.env.AN || "").split(",").filter(Boolean)], dist: process.env.DIST || path.join(TMP, "dist-motor"), bauen: true, zusatz: PRISE, weltFertig: welt });
const aus = [], pruef = (was, ok, mehr = "") => aus.push([ok === true, was, ok === true ? "" : String(mehr || ok).slice(0, 400)]), uhr = () => (verschoben ? { uhr: new Date() } : {});
{ const s = await bank.sitzung({ drole: "chefin", planspiel: false, ...uhr() }), p = s.page; await p.evaluate(() => window.__direkt("chefin")); await p.waitForFunction(() => window.__P.staende.length > 0, null, { timeout: 170000 });
  const st = await p.evaluate(() => JSON.parse(JSON.stringify({ x: window.__P.staende[0], f: window.__P.formfehler }))), schlecht = st.x.bericht.filter((e) => e.zustand !== "fertig"); pruef(`Alle ${st.x.bericht.length} Teile gelesen (${Math.round(st.x.ms / 1000)} s)`, !schlecht.length && !st.f.length, [...st.f, ...schlecht.map((e) => `${e.name}: ${e.zustand}${e.grund ? " (" + e.grund + ")" : ""}`)].join(" | ")); await s.zu(); }
async function workerUhr(page) { if (!verschoben) return; await page.evaluate(() => { window.__wk = []; window.Worker = class { constructor(u) { window.__wk.push(String(u).split('/').pop()); throw new Error('ohne Worker (Bank)'); } }; }); }
for (const [breite, hoehe] of [[1440, 900], [390, 844]]) {
  const s = await bank.sitzung({ drole: "chefin", breite, hoehe, planspiel: false, ...uhr() }), o = (await workerUhr(s.page), await stadtOeffnen(s, 90000)), f = o.f; pruef(`${breite}: die Stadt öffnet sich`, !!f, o.grund); if (!f) { await s.page.screenshot({ path: path.join(BILD, `welt-${WELT}-${breite}.png`) }); await s.zu(); continue; }
  const bis = Date.now() + 90000; let da = false; while (!da && Date.now() < bis) { da = /Live · Stand|Live Stand|Stand \d/.test((await text(f)).replace(/\s+/g, ' ')); if (!da) await s.page.waitForTimeout(300); } pruef(`${breite}: „Direkt · Stand“`, da, "kein Stand nach 90 s"); await s.ruhig(90000, 3000); await s.page.waitForTimeout(3000); await s.page.screenshot({ path: path.join(BILD, `welt-${WELT}-${breite}.png`) });
  const alle = []; for (const n of ["Verlauf", "Simulation", "Vorschau", "Jetzt"]) { const r = await tip(f, new RegExp(`^${n}$`, "i"), { in: "nav" }); if (r !== true) pruef(`${breite}: Ansicht „${n}“`, false, r); await s.page.waitForTimeout(1500); alle.push(await text(f)); }
  const t = alle.join("\n"), dreck = zeilen(t).filter((x) => SCHMUTZ.test(x) || /Invalid Date|Infinity|\b-\d+ von\b/.test(x)); pruef(`${breite}: kein leeres Wort in den vier Ansichten`, !dreck.length, [...new Set(dreck)].slice(0, 4).join(" | "));
  const kw = [...new Set([...t.matchAll(/KW (\d+)/g)].map((m) => +m[1]))]; pruef(`${breite}: die Woche ist KW ${kwVon(HEUTE)}`, !kw.length || kw.includes(kwVon(HEUTE)), `auf dem Bildschirm: KW ${kw.join(", ")}`);
  const fehler = s.konsole.filter((x) => /pageerror/.test(x)); pruef(`${breite}: kein Fehler der Seite`, !fehler.length, fehler.slice(0, 3).join(" | ")); console.log('Worker', JSON.stringify(await s.page.evaluate(() => window.__wk || null))); console.log(`\n${WELT} ${breite} oben: ${zeilen(await text(f, "header, #zband, #werte")).slice(0, 26).join(" · ")}\nTafel: ${zeilen(await text(f, "#seite")).slice(0, 14).join(" · ")}`); await s.zu();
}
console.log(`\n${WELT} : ${aus.filter((x) => x[0]).length}/${aus.length}`); for (const [ok, was, mehr] of aus) console.log(`  ${ok ? "GRÜN" : "ROT "} ${was}${mehr ? " — " + mehr : ""}`); await bank.zu(); process.exit(aus.every((x) => x[0]) ? 0 : 1);
