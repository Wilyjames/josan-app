// ZWILLING-SMART-4 (25.12.2026) — LE « JA » QUAND UN DIENST TOMBE : 503 sur l'écriture des lits ou des trajets. La page dit-elle ce qui est vrai ? Monde inventé.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/ziel-503-1225.mjs --karte <CLES.tsv> --dist <d> --dienst unterkunft|fahrgemeinschaft [--breite 1440] [--bilder d]
import fs from "node:fs"; import path from "node:path"; import { unpackWeek, weekEinsaetze } from "../../src/lib/woche.js"; import { schnappschuss, fingerprint, sKey } from "../../src/lib/schichtKern.js"; import { wKey } from "../../src/modules/bestaetigung/logic.js"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = Number(arg("breite", "1440")), ORT = "Neudorf Testfeld", HAUS = "Haus Nah (Übung)";
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bis = async (f, max = 30000) => { const t = Date.now(); let x; while (Date.now() - t < max) { x = await f(); if (x) return x; await warte(200); } return x; };
/** Tout le monde habite loin du chantier neuf ; une maison avec de la place est tout près. */
async function welt(db) {
  await db.query("select set_config('request.jwt.claims', '', false)");
  const hol = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return typeof r.value === "string" ? JSON.parse(r.value) : r.value; };
  const setz = (k, v) => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(v)]);
  const sd = await hol("app:stammdaten"); sd.mitarbeiter = sd.mitarbeiter.map((m, i) => ({ ...m, start: `Erfundene Straße ${i + 1}, 90001 Musterstadt` })); await setz("app:stammdaten", sd);
  const u = await hol("state:unterkunft"); u.unterkuenfte.push({ ...u.unterkuenfte[0], id: "zj-uk", name: HAUS, adresse: "Erfundene Allee 9, 12345 Neudorf", baustelle: "", plaetze: 12, betten: Array.from({ length: 12 }, (_, i) => `Bett ${i + 1}`), vertragsEnde: "2027-12-31", belegungen: [] }); await setz("state:unterkunft", u);
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch(() => {});
}
const bank = await bankStarten({ karte: arg("karte"), an: ["zwilling:ziel_drei_plaene_1224", "zwilling:ein_gedaechtnis_1224", ...(process.argv.includes("--dossier") ? ["zwilling:dossier_1225"] : [])], ...(arg("quelle") ? { quelle: arg("quelle") } : arg("dist") ? { dist: arg("dist") } : {}), weltFertig: welt }), db = bank.db;
const frage = async (s, p) => (await db.query(s, p)).rows, json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const lage = async () => { const kv = async (k) => json(((await frage("select value from public.app_state where key = $1", [k]))[0] || {}).value) || {};
  const h = ((await kv("state:unterkunft")).unterkuenfte || []).find((x) => x.id === "zj-uk"), g = await frage("select * from public.notifications order by created_at"), v2 = await kv("state:notifv2"), v = (await kv("state:fahrgemeinschaft_vorschlaege")).vorschlaege || [];
  const wochen = (await frage("select key, value from public.app_state where key like 'plan:week:%'")).filter((w) => JSON.stringify(w.value).includes(ORT)).map((w) => w.key);
  return { betten: (h && h.belegungen) || [], glocken: [...g, ...v2].filter((n) => /^uk-|unterkunft|aufenthalt/i.test(`${n.id} ${n.typ} ${n.titel}`)).map((n) => ({ id: String(n.id), an: String(n.an || n.fuer || n.empfaenger || n.ma_id || n.mitarbeiter_id || ""), titel: n.titel || "", text: n.text || "" })), alle: [...v2], vorschlaege: v.filter((x) => x.baustelle === ORT), wochen }; };
const bild = async (s, n) => { if (!arg("bilder")) return; fs.mkdirSync(arg("bilder"), { recursive: true }); const e = await s.page.$(".zp"); await (e || s.page).screenshot({ path: path.join(arg("bilder"), `app-${breite}-${n}.png`) }); };
const kurz = (l) => `lits ${l.betten.length} (muets ${l.betten.filter((b) => b.still).length}) · cloches logement ${l.glocken.length} · trajets proposés ${l.vorschlaege.length} · Wochenplan ${l.wochen.length ? "oui" : "non"}`;

async function zurSeite() {
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page;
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

const DIENST = arg("dienst", "unterkunft"), NAME = DIENST === "unterkunft" ? "Unterkunft" : "Fahrten", DOSSIER = process.argv.includes("--dossier");
try {
  const s = await zurSeite(), p = s.page; let an = false, n = 0; s.stoer = async () => { an = true; };
  await p.route(/\/rest\/v1\//, (r) => { const q = r.request(), b = q.postData() || "", u = decodeURIComponent(q.url()); if (an && q.method() !== "GET" && !/\/rpc\//.test(u) && `${u} ${q.method() === "POST" ? b.slice(0, 200) : ""}`.includes(`state:${DIENST}`)) { n += 1; return r.fulfill({ status: 503, contentType: "application/json", body: '{"message":"Service Unavailable"}' }); } return r.fallback(); });
  const zeile = async () => ((await p.innerText(DOSSIER ? `[data-schritt="${DIENST === "unterkunft" ? "unterkunft" : "fahrten"}"]` : `[data-getan-zeile="${NAME}"]`)) || "").replace(/\s+/g, " "), hat = (l) => (DIENST === "unterkunft" ? l.betten.length : l.vorschlaege.length);
  await ja(s, "503-" + DIENST, true); let l = await lage(), z = await zeile(); ok("der Dienst fiel aus, der Server hat nichts", n > 0 && hat(l) === 0, `${n} × 503`); ok("die Seite sagt es", /Noch nicht gesendet/.test(z), z); await bild(s, "503-" + DIENST + "-wartet");
  an = false; await bis(async () => hat(await lage()) > 0, 90000); await bis(async () => !/Noch nicht gesendet/.test(await zeile()), 30000); l = await lage(); z = await zeile(); ok("Netz da: es ging von selbst raus, und die Seite sagt es jetzt", hat(l) > 0 && !/Noch nicht|Nicht auf dem Server/.test(z), `${kurz(l)} · ${z}`); await bild(s, "503-" + DIENST + "-da");
  an = true; const f = await zurueck(s, "503-" + DIENST + "-zurueck"); const t = (await p.innerText(".zp-getan")).replace(/\s+/g, " "); l = await lage(); console.log("     Rückgängig ohne Netz:", f || t.slice(0, 400), "·", kurz(l)); ok("Rückgängig ohne Netz: gesagt, was noch wartet", !!f || hat(l) === 0 || /noch nicht/.test(t));
  an = false; await bis(async () => hat(await lage()) === 0, 90000); l = await lage(); ok("Netz da: alles ist zurückgenommen", !hat(l) || !!f, kurz(l));
} catch (e) { ok("la sonde va au bout", false, String(e.stack || e).slice(0, 500)); } finally { await bank.zu().catch(() => {}); }
console.log(rot ? `${rot} ROT` : "ALLES GUT"); process.exit(rot ? 1 : 0);
