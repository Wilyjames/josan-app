// M1.ba-01 · cas terrain 3 (liste M1 00:41Z) : deux Schichten le même jour sur deux Baustellen.
// Le monde de banc ne lui en donne qu'une par jour : on lui ajoute, lundi 09.11, « BÜ Wiesloch » 16:00–20:00 (après Karlsruhe 07:00–15:00),
// écrit comme la Dispo l'écrit (plan_woche_schreiben, compte master). Personnes du monde de banc (inventées).
import { KONTEN } from "/home/user/josan-app/scripts/r33/boot-bank/welt.mjs";
import { packWeek, unpackWeek } from "/home/user/josan-app/src/lib/woche.js";
import { kopieStempeln } from "/home/user/josan-app/src/lib/planKopie.js";
const TAG = "09.11-15.11.26";
async function zweiteSchicht(c) {
  const master = KONTEN.find((k) => k.drole === "master");
  await c.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
  await c.db.exec("set role authenticated");
  try {
    const q = (w, g) => c.db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [TAG, JSON.stringify(w), g ? JSON.stringify(g) : null]);
    const erst = (await c.db.query("select public.plan_woche_lesen($1) as r", [TAG])).rows[0].r;   // la lecture d'abord, comme à la Dispo : la semaine et son jeton (gelesen)
    const p = erst.woche; const b1 = p.blocks[1];
    b1.t[0] = "BÜ Wiesloch";
    b1.d[0] = ["16:00-20:00", "InfraGo", "A-3001", "", "", "", "", "", "", "", "", "", "", b1.d[0][13] || "s1-ba01-zweite-schicht"];
    b1.p[0][0] = ["100 SI", "Dorian Hellmann", "Dorian Hellmann", ""];
    // « Plan an alle senden » (planSenden.js kopieInWocheSchreiben) : la copie du MA est tamponnée sur la semaine du serveur, puis écrite
    const gesendet = process.env.OHNE_SENDEN ? p : packWeek(kopieStempeln(unpackWeek(p), ["Dorian Hellmann"], new Date().toISOString()));
    const r = (await q(gesendet, erst.gelesen)).rows[0].r;
    await c.db.exec("reset role");   // la Dispo écrit AUSSI la clé plan:week (planung.js writeWeekZusammengefuehrt → sSeriell) : c'est elle que lit l'app du MA
    await c.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + TAG, JSON.stringify(gesendet)]);
    return { gelesen: !!erst.gelesen, ok: r.ok, code: r.code || null };
  } finally { await c.db.exec("reset role"); }
}
const karten = (page) => page.evaluate(() => [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].filter((k) => k.getBoundingClientRect().width > 0).map((k) => k.innerText.replace(/\s+/g, " ").slice(0, 90)));
export async function zweiSchichten(c) {
  const r = { schreiben: await zweiteSchicht(c) };
  const { page, ctx } = await c.kontext("ma");
  await page.clock.install({ time: new Date("2026-11-09T15:30:00+01:00") });
  c.setSchritt("login"); await c.anmelden(page, "mitarbeiter"); await page.waitForTimeout(2500);
  await c.tab(page, "heute");
  r.heute = (await c.texte(page)).replace(/\s+/g, " ").slice(0, 500);
  r.checkin = await page.evaluate(() => { const b = document.querySelector('[data-anker="heute.checkin"]'); return b ? b.innerText.trim() + (b.disabled ? " [dis " + (b.title || "") + "]" : "") : null; });
  await c.bild(page, "g13-heute");
  await c.tab(page, "plan"); await page.waitForTimeout(1200);
  r.plan = await karten(page); await c.bild(page, "g13-plan");
  // Ist des deux Schichten, chacune sur sa carte
  const ist = async (re, von, bis) => {
    await page.evaluate((src) => { const k = [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].find((x) => new RegExp(src).test(x.innerText)); if (k) k.click(); }, re); await page.waitForTimeout(1300);
    const z = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.getBoundingClientRect().width > 0 && (x.innerText || "").trim() === "Zeiten erfassen"); if (!b) return null; b.click(); return true; }); await page.waitForTimeout(1000);
    const zeit = []; for (const h of await page.$$("input[type=time]")) if (await h.isVisible()) zeit.push(h);
    if (zeit.length >= 2) { await zeit[0].fill(von); await zeit[1].fill(bis); }
    const s = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.getBoundingClientRect().width > 0 && (x.innerText || "").trim() === "speichern"); if (!b) return null; b.click(); return true; }); await page.waitForTimeout(2200);
    const t = await c.toasts(page); await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(600);
    return { z, felder: zeit.length, s, t };
  };
  c.setSchritt("ist-1"); r.ist1 = await ist("07:00", "07:05", "15:00");
  await c.tab(page, "plan"); await page.waitForTimeout(800);
  c.setSchritt("ist-2"); r.ist2 = await ist("16:00", "16:10", "20:05");
  const I = (await c.db.query("select value from public.app_state where key = 'state:ist'")).rows[0];
  const v = I && (typeof I.value === "string" ? JSON.parse(I.value) : I.value);
  r.istSchluessel = v ? Object.entries(v).filter(([k]) => k.startsWith(TAG)).map(([k, x]) => k + "=" + x.von + "-" + x.bis) : null;
  r.kons = page.kons; await ctx.close(); return r;
}

// Diagnostic : ce que le MA lit du plan au login, et ce que la base porte après l'envoi.
export async function planLesen(c) {
  const r = { schreiben: await zweiteSchicht(c), lesen: [] };
  const { page, ctx } = await c.kontext("ma");
  page.on("request", (q) => { const u = q.url(); if (/plan|woche|week/i.test(u)) r.lesen.push(q.method() + " " + u.replace(/^https?:\/\/[^/]+/, "").slice(0, 110) + " " + String(q.postData() || "").slice(0, 80)); });
  await page.clock.install({ time: new Date("2026-11-09T15:30:00+01:00") });
  await c.anmelden(page, "mitarbeiter"); await page.waitForTimeout(3000);
  const kv = (await c.db.query("select value from public.app_state where key = $1", ["plan:week:" + TAG])).rows[0];
  const v = kv && (typeof kv.value === "string" ? JSON.parse(kv.value) : kv.value);
  r.kvBlock1Tag0 = v && v.blocks[1] ? { t: v.blocks[1].t[0], d: v.blocks[1].d[0][0], p: v.blocks[1].p[0][0][1], kopie: JSON.stringify(v.blocks[1].k || v.blocks[1].kopie || null).slice(0, 120) } : null;
  const tb = await c.db.query("select table_name from information_schema.tables where table_schema='public' and table_name like 'plan_%'");
  r.tabellen = tb.rows.map((x) => x.table_name);
  await ctx.close(); return r;
}

export async function blockPruefen(c) {
  const r = { schreiben: await zweiteSchicht(c) };
  const cols = await c.db.query("select column_name from information_schema.columns where table_schema='public' and table_name='plan_bloecke'");
  r.spalten = cols.rows.map((x) => x.column_name);
  const b = await c.db.query("select b.block_index, b.* from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 order by b.block_index", [TAG]);
  r.bloecke = b.rows.map((x) => JSON.stringify(x).slice(0, 700));
  const ma = KONTEN.find((k) => k.drole === "mitarbeiter");
  await c.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ma.id, role: "authenticated" })]);
  await c.db.exec("set role authenticated");
  try { const l = (await c.db.query("select public.plan_wochen_lesen($1::text[]) as r", [[TAG]])).rows[0].r; r.maLiest = JSON.stringify(l).slice(0, 1500); } catch (e) { r.maFehler = String(e.message).slice(0, 200); } finally { await c.db.exec("reset role"); }
  return r;
}
