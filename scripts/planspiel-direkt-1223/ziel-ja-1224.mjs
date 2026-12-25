// ZWILLING-SMART-4, T4 · 24.12.2026 — LE PARCOURS DU « JA » DANS L'APP MONTÉE (monde inventé, vrais écrans, vraies portes, vraie base du banc) :
// un but → Plan B → Ja → lits réservés en silence et trajets proposés → « Plan senden » → la personne l'apprend → « Rückgängig », avant et après l'envoi.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/ziel-ja-1224.mjs --karte <CLES.tsv> [--dist d | --quelle http://127.0.0.1:5199] [--bilder d] [--breite 1440]
import { MATRIX_ART, matrixSchreiben } from "../../src/modules/einsatzsteuerung/logic.js"; import fs from "node:fs"; import path from "node:path"; import { unpackWeek, weekEinsaetze } from "../../src/lib/woche.js"; import { schnappschuss, fingerprint, sKey } from "../../src/lib/schichtKern.js"; import { wKey } from "../../src/modules/bestaetigung/logic.js"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = Number(arg("breite", "1440")), ORT = "Neudorf Testfeld", HAUS = "Haus Nah (Übung)";
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${d}` : ""}`); if (!w) rot++; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const bis = async (f, max = 30000) => { const t = Date.now(); let x; while (Date.now() - t < max) { x = await f(); if (x) return x; await warte(200); } return x; };
/** Tout le monde habite loin du chantier neuf ; une maison avec de la place est tout près. */
async function welt(db) {
  await db.query("select set_config('request.jwt.claims', '', false)");
  const hol = async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return typeof r.value === "string" ? JSON.parse(r.value) : r.value; };
  const setz = (k, v) => db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(v)]);
  const sd = await hol("app:stammdaten"); sd.mitarbeiter = sd.mitarbeiter.map((m, i) => ({ ...m, start: `Erfundene Straße ${i + 1}, 90001 Musterstadt` })); sd.verbrauch = 8; sd.preis = 1.75; await setz("app:stammdaten", sd);
  //  des distances inventées, pour voir l'Anfahrt et le Sprit dans les trois plans ; une personne reste sans route
  let mx = {}; sd.mitarbeiter.slice(1).forEach((m, i) => { mx = matrixSchreiben(mx, { art: MATRIX_ART.MA_BAU, von: m.start, nach: "Teststraße 1, 12345 Neudorf" }, { km: 60 + 7 * i, lage: "gemessen", quelle: "Übung" }); });
  await db.query("insert into public.app_state (key, value, version) values ('state:distanzmatrix', $1, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify({ eintraege: mx })]);
  const u = await hol("state:unterkunft"); u.unterkuenfte.push({ ...u.unterkuenfte[0], id: "zj-uk", name: HAUS, adresse: "Erfundene Allee 9, 12345 Neudorf", baustelle: "", plaetze: 12, betten: Array.from({ length: 12 }, (_, i) => `Bett ${i + 1}`), vertragsEnde: "2027-12-31", belegungen: [] }); await setz("state:unterkunft", u);
  //  des trajets déjà faits vers ce chantier : la moitié des personnes a une Tankanfrage genehmigt, une autre une demande refusée (elle ne compte pas)
  const f = await hol("state:fuelreq"), muster = (f.anfragen || [])[0] || {}; f.anfragen = [...(f.anfragen || []), ...sd.mitarbeiter.map((m, i) => ({ ...muster, id: `zj-t-${i}`, maId: m.id, maName: m.name, baustellen: [{ baustelle: ORT }], kmEinfach: 40 + i, kmBerechnet: null, status: i % 2 ? "angenommen" : "abgelehnt" }))]; await setz("state:fuelreq", f);
  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const k of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [k]).catch(() => {});
}
const bank = await bankStarten({ karte: arg("karte"), an: ["zwilling:ziel_drei_plaene_1224", "zwilling:ein_gedaechtnis_1224"], ...(arg("quelle") ? { quelle: arg("quelle") } : arg("dist") ? { dist: arg("dist") } : {}), weltFertig: welt }), db = bank.db;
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
  await p.fill("[data-ziel-baustelle]", ORT); await p.press("[data-ziel-baustelle]", "Tab"); await p.fill("[data-ziel-adresse]", "Teststraße 1, 12345 Neudorf"); await p.press("[data-ziel-adresse]", "Tab");
  await p.waitForFunction((o) => { const t = document.querySelector("[data-ziel-titel]"); return t && t.textContent.includes(o) && document.querySelector('[data-plan="B"]') && !document.querySelector(".zp [aria-busy=true]"); }, ORT, { timeout: 90000 });
  if (spaeter && await p.$eval('[data-ziel-woche="-"]', (b) => b.disabled)) { const vor = await p.textContent("[data-ziel-titel]"); await p.click('[data-ziel-woche="+"]'); await p.waitForFunction((v) => { const t = document.querySelector("[data-ziel-titel]").textContent; return t !== v && /KW/.test(t) && document.querySelector('[data-plan="B"]') && !document.querySelector(".zp [aria-busy=true]"); }, vor, { timeout: 90000 }); }
  console.log("     Anfahrt:", (await p.$$eval("[data-anfahrt]", (l) => l.map((x) => x.innerText.replace(/\s+/g, " ")))).join(" | ")); await (await p.$("[data-plan=\"A\"]")).screenshot({ path: path.join(arg("bilder") || "/tmp", `anfahrt-${breite}.png`) }).catch(() => {}); await p.click('[data-plan-wahl="B"]'); await p.click("[data-plan-uebernehmen]"); await p.waitForSelector("[data-ja]", { timeout: 60000 });
  const karte = (await p.textContent("[data-vor]")).replace(/\s+/g, " "); console.log(`     carte : ${karte}`); await bild(s, name + "-1-vor-dem-ja");
  await p.click("[data-ja]"); await p.waitForSelector('[data-getan="eingetragen"], [data-fehler]', { timeout: 90000 }); await s.ruhig(8000);
  const f = await p.$("[data-fehler]"); ok("Ja : eingetragen", !f, f ? await f.textContent() : ""); await bild(s, name + "-2-eingetragen"); return karte;
}
const zurueck = async (s, name) => { const p = s.page; await p.click("[data-zurueck]"); await p.waitForSelector('[data-getan="zurueck"], [data-fehler]', { timeout: 60000 }); await s.ruhig(8000); await bild(s, name); const f = await p.$("[data-fehler]"); return f ? f.textContent() : ""; };

try {
  const s = await zurSeite(); let l = await lage(); const g0 = l.glocken.length, da0 = new Set(l.glocken.map((n) => n.id)); console.log(`     départ : ${kurz(l)}`);
  const karte = await ja(s, "a"); l = await lage(); console.log(`     après Ja : ${kurz(l)}`);
  ok("la carte nomme la maison et les trajets avant le oui", karte.includes(HAUS) && /Fahrten/.test(karte));
  ok("lits réservés, tous muets", l.betten.length > 0 && l.betten.every((b) => b.still === true), `${l.betten.length}`); ok("aucune cloche de logement avant l'envoi", l.glocken.length === g0); ok("le Kasten est dans la semaine", l.wochen.length === 1, l.wochen.join());
  const f1 = await zurueck(s, "a-3-zurueck"); l = await lage(); console.log(`     Rückgängig avant l'envoi : ${kurz(l)}`);
  ok("Rückgängig avant l'envoi : tout est reparti, personne n'a rien reçu", !f1 && !l.betten.length && !l.vorschlaege.length && !l.wochen.length && !l.glocken.some((n) => !da0.has(n.id) && n.an.startsWith("ma:")), [f1, ...l.glocken.filter((n) => !da0.has(n.id)).map((n) => `${n.an} ${n.id} ${n.titel} ${n.text}`)].join(" | "));
  // le bureau ne reçoit jamais « Bedarf offen » pour un chantier déjà reparti, même un instant
  { let max = 0; for (let n = 0; n < 24; n++) { l = await lage(); max = Math.max(max, l.glocken.filter((x) => x.id.startsWith("uk-bedarf:") && x.text.includes(ORT)).length); await warte(500); } ok("aucune cloche « Bedarf offen » pour le chantier repris, 12 s durant", max === 0, String(max)); }
  // ② deuxième passage : une collègue envoie le plan pendant que la page reste ouverte
  await s.page.click("[data-neu-rechnen]"); await s.page.waitForSelector("[data-ziel-aendern] summary", { timeout: 60000 }); await ja(s, "b", true); l = await lage(); const wer = l.betten.map((b) => b.maId), woche = l.wochen[0].slice("plan:week:".length); console.log(`     deuxième Ja : ${kurz(l)} · ${woche}`);
  const k = await bank.sitzung({ drole: "einsatzleiter", breite: 1440, planspiel: false }), q = k.page; await k.geh("/plan"); await k.ruhig();
  const weiter = q.getByRole("button", { name: /^(›|Nächste Woche.*|nächste KW.*)$/i }).first(); await weiter.click().catch((e) => console.log("weiter", e.message.slice(0, 200))); await k.ruhig(4000);
  const knopf = q.getByRole("button", { name: /Plan an alle senden|Nicht gesendete Schichten senden/ }).first(); ok("le bouton « Plan senden » est là", await knopf.waitFor({ timeout: 15000 }).then(() => true, () => false), (await q.evaluate(() => document.body.innerText)).match(/KW \d+ · [\d.-]+/)?.[0]);
  if (arg("bilder")) await q.screenshot({ path: path.join(arg("bilder"), "plan-senden-vorher.png") });
  await knopf.scrollIntoViewIfNeeded(); await knopf.click();
  const dlg = await bis(() => q.evaluate(() => { const e = [...document.querySelectorAll("button")].filter((b) => /^(Ja, senden|Senden)$/.test(b.innerText.trim()) && b.getClientRects().length); const t = [...document.querySelectorAll("[class*=toast]")].map((x) => x.innerText).join(" | "); return e.length ? "FRAGE " + (e[0].closest("[role=dialog],[role=alertdialog],form,div[class]").innerText || "").replace(/\s+/g, " ").slice(0, 500) : t ? "TOAST " + t : ""; }), 20000); console.log("     dialogue :", dlg);
  if (arg("bilder")) await q.screenshot({ path: path.join(arg("bilder"), "plan-senden-frage.png") });
  await q.getByRole("button", { name: "Senden", exact: true }).click(); await k.ruhig(15000); await warte(3000);
  l = await lage(); console.log(`     plan envoyé : ${kurz(l)}`); const eigene = l.glocken.filter((n) => wer.some((id) => n.an === `ma:${id}`)); for (const n of eigene) console.log(`       ${n.an} · ${n.titel} · ${n.text}`);
  ok("après l'envoi : plus aucun lit muet, chaque personne a appris le sien une fois", l.betten.every((b) => !b.still) && wer.every((id) => eigene.filter((n) => n.an === `ma:${id}`).length === 1), `${eigene.length} / ${wer.length}`);
  ok("aucune erreur du serveur ni de l'écran pendant l'envoi", !k.http4.length && !k.konsole.length, [...k.http4, ...k.konsole].join(" | ").slice(0, 300));
  // une personne confirme sa semaine, comme sur son téléphone (même forme que la semaine inventée)
  { const w = unpackWeek(json((await frage("select value from public.app_state where key = $1", ["plan:week:" + woche]))[0].value)), E = weekEinsaetze(w).filter((e) => e.maId === wer[0] && (w.blocks[e.block].titles || []).includes(ORT)), c = json((await frage("select value from public.app_state where key = 'state:conf2'"))[0].value), k2 = wKey(woche, E[0].name), z = (c[k2] ||= { ts: new Date().toISOString(), schichten: {} });
    for (const e of E) { const snap = schnappschuss(e, w.monday); z.schichten[sKey(e)] = { st: "bestaetigt", ts: new Date().toISOString(), quelle: "app", v: fingerprint(snap), snap }; }
    await frage("select set_config('request.jwt.claims', '', false)"); await frage("update public.app_state set value = $1, version = version + 1 where key = 'state:conf2'", [JSON.stringify(c)]);
    for (const m of Object.keys((await frage("select value from public.app_config where key = 'kv_spiegel'"))[0].value)) await frage("select public.kv_spiegel_angleichen($1, true)", [m]).catch(() => {}); console.log(`     ${wer[0]} confirme ${E.length} Schichten`); }
  const alt = new Set(l.alle.map((n) => `${n.id}|${n.titel}`)), f2 = await zurueck(s, "b-3-zurueck-nach-senden"); await warte(2500); l = await lage(); console.log(`     Rückgängig après l'envoi : ${kurz(l)}`); const neu = l.alle.filter((n) => !alt.has(`${n.id}|${n.titel}`)); for (const n of neu) console.log(`       ${n.an} · ${n.titel} · ${n.text || ""}`);
  ok("Rückgängig après l'envoi : lits, trajets et Kasten sont repartis", !f2 && !l.betten.length && !l.vorschlaege.length && !l.wochen.length, f2);
  ok("chaque personne apprend que son lit est retiré", wer.every((id) => neu.some((n) => n.an === `ma:${id}` && /^uk-/.test(n.id) && /entfällt/.test(n.text || ""))), `${neu.length} cloches nouvelles`);
  // la cloche « Unterkunft-Bedarf offen » du bureau : elle s'éteint quand le Kasten est parti (meneur du serveur ou gardien de la page)
  const offen = async () => { const p = (await frage("select an, quelle_id as id, text, zurueckgezogen_am from public.notifications where quelle_id like 'uk-bedarf:%'")).filter((n) => String(n.text).includes(ORT)); const v2 = l.alle.filter((n) => String(n.id).startsWith("uk-bedarf:") && String(n.text).includes(ORT)); return { tabelle: p.map((n) => `${n.id} ${n.zurueckgezogen_am ? "weg" : "OFFEN"}`), kv: v2.map((n) => n.id), an: p.filter((n) => !n.zurueckgezogen_am).length + v2.length }; };
  const o1 = await offen(); console.log("     Bedarf offen, juste après :", JSON.stringify(o1)); console.log("     meneur :", JSON.stringify((await frage("select public.uk_bedarf_fuehren() as r").catch((e) => [{ r: e.message }]))[0].r), "· horloge", JSON.stringify(await frage("select * from public.waechter_uhr").catch((e) => e.message)).slice(0, 900));
  l = await lage(); const o2 = await offen(); console.log("     Bedarf offen, après le meneur :", JSON.stringify(o2)); ok("aucune cloche « Bedarf offen » pour un chantier qui n'est plus dans le plan", o2.an === 0);
  const raus = neu.filter((n) => /Aus Schicht entfernt/.test(n.titel)); ok("qui avait confirmé apprend que l'Einsatz est retiré, jour par jour ; les autres non", raus.length === 5 && raus.every((n) => n.an === `ma:${wer[0]}`), `${raus.length}`);
 console.log("     page :", (await s.text("[data-getan]")).replace(/\s+/g, " "));
} catch (e) { ok("parcours", false, e.stack.slice(0, 900)); }
await bank.zu(); console.log(rot ? `${rot} ROT` : "TOUT OK"); process.exit(rot ? 1 : 0);
