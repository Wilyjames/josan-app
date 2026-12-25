// ZWILLING-SMART-4 (25.12.2026) — DAS MATERIAL DES LETZTEN EIGENEN PLANS, AUF DEM SCHIRM : seine Woche liegt sechs Wochen zurück und ist nicht geladen. Karte, « Ja », Woche nachgelesen, « Rückgängig ». Monde inventé.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/material-letzter-plan-1225.mjs --karte <CLES.tsv> --dist <d> [--breite 390] [--bilder d] [--dunkel]
import fs from "node:fs"; import path from "node:path"; import { unpackWeek, packWeek } from "../../src/lib/woche.js"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { MONTAG } from "../planspiel-abnahme-1222/woche.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = Number(arg("breite", "1440")), ORT = "Neudorf Testfeld", DUNKEL = process.argv.includes("--dunkel");
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms)), plus = (n) => new Date(Date.parse(`${MONTAG}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10), json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const t2 = (iso) => iso.slice(8, 10) + "." + iso.slice(5, 7), sechs = (mo) => new Date(Date.parse(`${mo}T12:00:00Z`) + 6 * 864e5).toISOString().slice(0, 10), wochenTag = (mo) => `${t2(mo)}-${t2(sechs(mo))}.${sechs(mo).slice(2, 4)}`;
const ALT = plus(-42), ALT_TAG = wochenTag(ALT);
async function welt(db) {
  await db.query("select set_config('request.jwt.claims', '', false)"); const hol = async (k) => json(((await db.query("select value from public.app_state where key = $1", [k])).rows[0] || {}).value);
  const w = unpackWeek(await hol("plan:week:" + wochenTag(MONTAG))), k = w.blocks.find((b) => b.pers.length > 2); w.tag = ALT_TAG; w.monday = typeof w.monday === "string" && w.monday.length > 10 ? new Date(Date.parse(w.monday) - 42 * 864e5).toISOString() : ALT; w.blocks = [k];
  for (let d = 0; d < 7; d++) { const an = d < 2; k.titles[d] = an ? ORT : ""; Object.assign(k.days[d], { uhrzeit: an ? "07:00-15:00" : "", status: an ? "Erfolgreich" : "", sid: an ? `zs-alt-${d}` : "" }); for (const p of k.pers) { const z = p.perDay[d]; if (an && z.gemeldet) z.abgerechnet = z.gemeldet; if (!an) Object.assign(z, { gemeldet: "", abgerechnet: "", maId: "" }); } }
  k.mat = [0, 1].map((tag) => ({ tag, name: "Leitbake (Übung)", menge: "10", einheit: "Stk", status: "auf Baustelle", standort: ORT })); await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", ["plan:week:" + ALT_TAG, JSON.stringify(packWeek(w))]);
  await db.query("delete from public.plan_wochen where tag = $1", [ALT_TAG]);   // sinon la table garde la semaine du monde de banc et passe devant
  const geplant = Object.fromEntries([0, 1].map((d) => [d, k.pers.map((p) => p.perDay[d].maId).filter(Boolean)])), chef = (await db.query("select id from public.profiles where drole = 'chefin' limit 1")).rows[0];
  await db.query("insert into public.event_log (am, typ, domaene, aktion, ref_text, akteur, akteur_name, rolle, nachher, payload, quelle_key) values ($1, 'plan.schichten_angelegt', 'plan', 'schichten_angelegt', $2, $3, 'Bank (Übung)', 'chefin', $4, $5::jsonb, 'verlauf')", [`${plus(-45)}T09:00:00.000Z`, ALT_TAG, chef ? chef.id : null, ORT, JSON.stringify({ details: { woche: ALT_TAG, block: 0, neu: [0], zielPlan: "B", ueber: "zwilling", uhrzeit: "07:00-15:00", tage: [0, 1], geplant } })]);
}
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: ["zwilling:ziel_drei_plaene_1224", "zwilling:ein_gedaechtnis_1224"], weltFertig: welt }), db = bank.db;
/** Le matériel de ce chantier dans les semaines à venir. */
const matNeu = async () => { const r = (await db.query("select key, value from public.app_state where key like 'plan:week:%'")).rows, l = []; for (const x of r) { if (x.key.endsWith(ALT_TAG)) continue; const w = unpackWeek(json(x.value)); for (const b of (w && w.blocks) || []) if ((b.titles || []).includes(ORT)) l.push(...(b.mat || []).map((m) => `${b.titles[m.tag]}|${m.tag}|${m.name}|${m.menge}`)); } return l; };
const bild = async (s, n) => { if (!arg("bilder")) return; if (DUNKEL) await s.page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark")); fs.mkdirSync(arg("bilder"), { recursive: true }); const e = await s.page.$(".zp"); await (e || s.page).screenshot({ path: path.join(arg("bilder"), `material-${breite}${DUNKEL ? "-dunkel" : ""}-${n}.png`) }); };
async function zurSeite() {
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, dunkel: DUNKEL, skala: arg("bilder") ? 2 : 1 }), p = s.page;
  await s.geh("/plan"); await s.ruhig(); await s.geh("/zwilling_regler"); await s.ruhig();
  await p.waitForSelector('[data-tab="vergleich"]', { timeout: 30000 }).catch(async (e) => { console.log(p.url(), (await p.evaluate(() => document.body.innerText)).slice(0, 600)); throw e; }); await p.click('[data-tab="vergleich"]');
  await p.waitForSelector(".zp", { timeout: 60000 }); await p.waitForSelector("[data-ziel-aendern] summary", { timeout: 60000 }); return s;
}
async function ja(s, name, spaeter = false) {
  const p = s.page;
  if (!(await p.$("[data-ziel-wahl]:visible"))) await p.click("[data-ziel-aendern] summary");
  await p.fill("[data-ziel-baustelle]", ORT); await p.press("[data-ziel-baustelle]", "Tab"); await p.fill("[data-ziel-adresse]", "Teststraße 1, 12345 Neudorf"); await p.press("[data-ziel-adresse]", "Tab"); if (spaeter) { await p.waitForFunction((o) => document.querySelector("[data-ziel-titel]").textContent.includes(o), ORT, { timeout: 90000 }); if (await p.$eval('[data-ziel-woche="-"]', (b) => b.disabled)) await p.click('[data-ziel-woche="+"]'); await warte(1500); spaeter = false; }   // die laufende Woche kann schon vorbei sein
  await p.waitForFunction((o) => { const t = document.querySelector("[data-ziel-titel]"); return t && t.textContent.includes(o) && document.querySelector('[data-plan="B"]') && !document.querySelector(".zp [aria-busy=true]"); }, ORT, { timeout: 90000 });
  if (spaeter && await p.$eval('[data-ziel-woche="-"]', (b) => b.disabled)) { const vor = await p.textContent("[data-ziel-titel]"); await p.click('[data-ziel-woche="+"]'); await p.waitForFunction((v) => { const t = document.querySelector("[data-ziel-titel]").textContent; return t !== v && /KW/.test(t) && document.querySelector('[data-plan="B"]') && !document.querySelector(".zp [aria-busy=true]"); }, vor, { timeout: 90000 }); }
  await p.click('[data-plan-wahl="B"]'); await p.click("[data-plan-uebernehmen]"); await p.waitForSelector("[data-ja]", { timeout: 60000 });
  const karte = (await p.textContent("[data-vor]")).replace(/\s+/g, " "); console.log(`     carte : ${karte}`); await bild(s, name + "-1-vor-dem-ja");
  if (s.stoer) await s.stoer(); await p.click("[data-ja]"); await p.waitForSelector('[data-getan="eingetragen"], [data-fehler]', { timeout: 90000 }); await s.ruhig(8000);
  const f = await p.$("[data-fehler]");  await bild(s, name + "-2-eingetragen"); return karte;
}
const zurueck = async (s, name) => { const p = s.page; await p.click("[data-zurueck]"); await p.waitForSelector('[data-getan="zurueck"], [data-fehler]', { timeout: 60000 }); await s.ruhig(8000); await bild(s, name); const f = await p.$("[data-fehler]"); return f ? f.textContent() : ""; };
try {
  const s = await zurSeite(), p = s.page;
  const karte = await ja(s, "material", true); ok("die Karte nennt das Material des letzten eigenen Plans", /10 Stk Leitbake/.test(karte));
  let m = []; for (let i = 0; i < 60 && !m.length; i++) { m = await matNeu(); await warte(500); } ok("nach dem Ja steht es in der neuen Woche, im Server nachgelesen", m.length > 0 && m.every((x) => /Leitbake \(Übung\)\|10$/.test(x) && x.startsWith(ORT)), m.join(" · "));
  const echt = (await db.query("select nachher from public.event_log where aktion = 'schichten_angelegt' order by am desc limit 1")).rows[0]; ok("ein echtes Ja schreibt die Baustelle genauso ins Verlauf wie die Probe", !!echt && echt.nachher === ORT, echt && echt.nachher);
  const f = await zurueck(s, "material-3-zurueck"); for (let i = 0; i < 60 && m.length; i++) { m = await matNeu(); await warte(500); } ok("Rückgängig: nichts bleibt", !f && !m.length, f || m.join(" · ")); void p;
} catch (e) { ok("la sonde va au bout", false, String(e.stack || e).slice(0, 700)); } finally { await bank.zu().catch(() => {}); }
console.log(rot ? `${rot} ROT` : "ALLES GUT"); process.exit(rot ? 1 : 0);
