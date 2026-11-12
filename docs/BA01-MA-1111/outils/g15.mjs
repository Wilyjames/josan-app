// M1.ba-01 · cas terrain 4 (liste M1 00:41Z) : MA nouveau, premier jour.
// Un Mitarbeiter inventé (« Mia Probe ») est créé dans les Stammdaten (setupOk:false) avec son compte ; premier login → FirstLogin ;
// la Dispo le planifie (KW 47, lundi, Karlsruhe) SANS envoyer → le voit-il ? puis « Plan an alle senden » → sa première Schicht.
import { dispoAendertUndSendet } from "./g14.mjs";
import { KONTEN } from "/home/user/josan-app/scripts/r33/boot-bank/welt.mjs";
import { packWeek } from "/home/user/josan-app/src/lib/woche.js";
const KW47 = "16.11-22.11.26";
const NEU = { id: "mia-probe", name: "Mia Probe", sprache: "de", setupOk: false, pin: "0000", tel: "" };
const UID = "00000000-0000-4000-8000-00000000a1a1", MAIL = "mia.probe@bank.test";

async function anlegen(c) {
  const z = (await c.db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
  const sd = typeof z.value === "string" ? JSON.parse(z.value) : z.value;
  sd.mitarbeiter.push(NEU); sd.loehne = { ...(sd.loehne || {}), [NEU.id]: JSON.parse(JSON.stringify(Object.values(sd.loehne || {})[0] || {})) };
  await c.db.query("update public.app_state set value = $1, version = version + 1 where key = 'app:stammdaten'", [JSON.stringify(sd)]);
  await c.db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [UID, MAIL]);
  await c.db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, $3, true) on conflict (id) do nothing", [UID, MAIL, NEU.id]);
  c.nutzer.set(MAIL, { id: UID, email: MAIL, role: "mitarbeiter", drole: "mitarbeiter" });
}
async function login(c, label) {
  const { page, ctx } = await c.kontext("ma");
  await page.clock.install({ time: new Date("2026-11-11T10:00:00+01:00") });
  c.setSchritt("login-" + label);
  await page.goto(c.APP + "/", { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 90000 });
  await page.click("[data-welt=mitarbeiter]").catch(() => {});
  await page.fill("input[type=email]", MAIL); await page.fill("input[type=password]", c.PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector(".maapp .macontent, .frage-bg, [role=dialog]", { timeout: 120000 }).catch(() => {}); await page.waitForTimeout(3000);
  return { page, ctx };
}
const zuKw47 = async (c, page) => { await c.tab(page, "plan"); for (let i = 0; i < 3; i++) { if (/KW 47/.test(await c.texte(page))) break; await page.evaluate(() => document.querySelector('button[aria-label="Nächste Woche"]')?.click()); await page.waitForTimeout(1300); } };
const karten = (page) => page.evaluate(() => [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].filter((k) => k.getBoundingClientRect().width > 0).map((k) => k.innerText.replace(/\s+/g, " ").slice(0, 100)));
const einplanen = (p) => { p.blocks[0].p[2][0] = ["100 SI", "Mia Probe", "Mia Probe", ""]; };

export async function ersterTag(c) {
  const r = {}; await anlegen(c);
  // 1. premier login : FirstLogin
  let { page, ctx } = await login(c, "1");
  r.erst = await page.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog], .modal, .ov, .modal-bg, .fl-bg, .firstlogin, [class*=first]")].filter((x) => x.getBoundingClientRect().height > 100).pop(); return d ? d.innerText.replace(/\s+/g, " ").slice(0, 200) : null; }); await c.bild(page, "g15-first-login");
  for (let i = 0; i < 6; i++) {
    const b = await page.evaluate(() => { const k = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0 && /^(Weiter|🚀 Los geht|Los geht)/.test((x.innerText || "").trim())); if (!k.length) return null; k[0].click(); return k[0].innerText.trim(); });
    if (!b) { r["knoepfe" + i] = await page.evaluate(() => [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0).map((x) => (x.innerText || "").trim().slice(0, 30) + (x.disabled ? "[dis]" : "")).filter(Boolean).slice(-8)); r["feld" + i] = await page.evaluate(() => [...document.querySelectorAll("input, select, textarea")].filter((x) => x.getBoundingClientRect().width > 0).map((x) => x.type + ":" + (x.placeholder || x.getAttribute("aria-label") || x.id || ""))); break; }
    r["schritt" + i] = b; await page.waitForTimeout(1200);
  }
  r.toastSetup = await c.toasts(page); await page.waitForTimeout(1500);
  r.nachSetup = (await c.texte(page)).replace(/\s+/g, " ").slice(0, 300);
  const sd = (await c.db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
  const m = (typeof sd.value === "string" ? JSON.parse(sd.value) : sd.value).mitarbeiter.find((x) => x.id === NEU.id);
  r.setupOkGespeichert = m && m.setupOk;
  await zuKw47(c, page); r.kw47Leer = await karten(page); await ctx.close();
  // 2. la Dispo l'ajoute SANS envoyer (tables + clé plan:week, pas de copie)
  c.setSchritt("dispo-ohne-senden");
  const master = KONTEN.find((k) => k.drole === "master");
  await c.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
  await c.db.exec("set role authenticated");
  try { const erst = (await c.db.query("select public.plan_woche_lesen($1) as r", [KW47])).rows[0].r; einplanen(erst.woche);
    const w = (await c.db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [KW47, JSON.stringify(erst.woche), JSON.stringify(erst.gelesen)])).rows[0].r; r.ohneSenden = { ok: w.ok, code: w.code || null };
    await c.db.exec("reset role"); await c.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + KW47, JSON.stringify(packWeek(await import("/home/user/josan-app/src/lib/woche.js").then((m) => m.unpackWeek(erst.woche))))]);
  } finally { await c.db.exec("reset role").catch(() => {}); }
  ({ page, ctx } = await login(c, "2")); await zuKw47(c, page); r.vorDemSenden = await karten(page); await c.bild(page, "g15-vor-senden"); await ctx.close();
  // 3. « Plan an alle senden » (sa copie)
  c.setSchritt("dispo-senden"); r.senden = await dispoAendertUndSendet(c, KW47, () => {}, ["Mia Probe"]);
  ({ page, ctx } = await (async () => { const x = await c.kontext("ma"); r.antworten = [];
    x.page.on("response", async (q) => { const u = q.url(); if (/plan_wochen_lesen|plan%3Aweek|plan:week/.test(u)) { let t = ""; try { t = await q.text(); } catch { /* */ } r.antworten.push(q.status() + " " + u.replace(/^https?:\/\/[^/]+/, "").slice(0, 70) + " mia=" + /Mia Probe|mia probe/.test(t) + " kein_recht=" + /kein_recht/.test(t) + " n=" + t.length); } });
    await x.ctx.close(); return login(c, "3"); })());
  page.on("response", async (q) => { const u = q.url(); if (/plan_wochen_lesen|plan%3Aweek/.test(u)) { let t = ""; try { t = await q.text(); } catch { /* */ } r.antworten.push(q.status() + " " + u.replace(/^https?:\/\/[^/]+/, "").slice(0, 70) + " mia=" + /Mia Probe|mia probe/.test(t) + " kein_recht=" + /kein_recht/.test(t) + " n=" + t.length); } });
  await page.reload(); await page.waitForSelector(".maapp .macontent", { timeout: 90000 }); await page.waitForTimeout(3000);
  await c.tab(page, "heute"); r.heute = (await c.texte(page)).replace(/\s+/g, " ").slice(0, 300);
  await zuKw47(c, page); r.nachDemSenden = await karten(page); r.planText = (await c.texte(page)).replace(/\s+/g, " ").slice(0, 400);
  const kv = (await c.db.query("select value from public.app_state where key = $1", ["plan:week:" + KW47])).rows[0]; const v = kv && (typeof kv.value === "string" ? JSON.parse(kv.value) : kv.value);
  r.kvSlot = v && v.blocks[0] && v.blocks[0].p[2] ? JSON.stringify(v.blocks[0].p[2][0]) : null; r.kvKopie = v ? JSON.stringify(v).includes("mia probe") || JSON.stringify(v).includes("Mia Probe") : null; await c.bild(page, "g15-nach-senden");
  c.setSchritt("bestaetigen"); r.bestaetigen = await c.klickText(page, /Wochenplan bestätigen|^Bestätigen$/); await page.waitForTimeout(2500); r.toastB = await c.toasts(page);
  r.nachBestaetigen = await karten(page);
  r.kons = page.kons; await ctx.close(); return r;
}

// Diagnostic : d'où l'app du MA tient-elle son plan ? (toute réponse qui contient le nom)
export async function planQuelle(c) {
  const r = { hellmann: [], mia: [] }; await anlegen(c);
  r.senden = await dispoAendertUndSendet(c, KW47, einplanen, ["Mia Probe"]);
  const fang = (page, re, ziel) => page.on("response", async (q) => { let t = ""; try { t = await q.text(); } catch { return; } if (re.test(t)) ziel.push(q.status() + " " + q.request().method() + " " + q.url().replace(/^https?:\/\/[^/]+/, "").replace(/\?.*/, "").slice(0, 80) + " " + String(q.request().postData() || "").slice(0, 60) + " n=" + t.length); });
  let x = await c.kontext("ma"); fang(x.page, /Dorian Hellmann/, r.hellmann); await c.anmelden(x.page, "mitarbeiter"); await x.page.waitForTimeout(2500); await x.ctx.close();
  x = await login(c, "q"); fang(x.page, /Mia Probe/, r.mia); await x.page.reload(); await x.page.waitForSelector(".maapp .macontent", { timeout: 90000 }); await x.page.waitForTimeout(3000); await x.ctx.close();
  return r;
}

export async function eigenTeil(c) {
  await anlegen(c); const r = { senden: await dispoAendertUndSendet(c, KW47, einplanen, ["Mia Probe"]) };
  const ma = KONTEN.find((k) => k.drole === "mitarbeiter");
  for (const [wer, uid] of [["mia", UID], ["hellmann", ma.id]]) {
    await c.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: "authenticated" })]);
    await c.db.exec("set role authenticated");
    try { const x = (await c.db.query("select public.app_state_eigen_viele_lesen($1::text[]) as r", [["plan:week:" + KW47]])).rows[0].r;
      const z = x && x["plan:week:" + KW47]; const raw = z && z.value; const w = typeof raw === "string" ? JSON.parse(raw) : raw;
      r[wer] = { form: JSON.stringify(x).slice(0, 160), b0p: w && w.blocks ? JSON.stringify(w.blocks[0].p.map((row) => row[0])).slice(0, 300) : null, b0d0: w && w.blocks ? JSON.stringify(w.blocks[0].d[0]).slice(0, 400) : null, keys: w && w.blocks ? Object.keys(w.blocks[0]).join(",") : null };
    } catch (e) { r[wer] = String(e.message).slice(0, 200); } finally { await c.db.exec("reset role"); }
  }
  return r;
}
