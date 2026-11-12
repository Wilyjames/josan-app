// M1.ba-01 · cas terrain 2 (liste M1 00:41Z) : planning modifié APRÈS confirmation.
// Le MA confirme sa semaine dans l'app (conf2 + conf) ; la Dispo déplace ensuite une de ses Schichten et l'envoie
// (même chemin de données que « Plan an alle senden » : semaine du serveur → kopieStempeln → plan_woche_schreiben + clé plan:week).
// Personnes du monde de banc (inventées).
import { KONTEN } from "/home/user/josan-app/scripts/r33/boot-bank/welt.mjs";
import { packWeek, unpackWeek } from "/home/user/josan-app/src/lib/woche.js";
import { kopieStempeln } from "/home/user/josan-app/src/lib/planKopie.js";
import { wKey } from "/home/user/josan-app/src/modules/bestaetigung/logic.js";

export async function dispoAendertUndSendet(c, tag, aendern, namen = ["Dorian Hellmann"]) {
  const master = KONTEN.find((k) => k.drole === "master");
  await c.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
  await c.db.exec("set role authenticated");
  try {
    const erst = (await c.db.query("select public.plan_woche_lesen($1) as r", [tag])).rows[0].r;
    const p = erst.woche; aendern(p);
    const gesendet = packWeek(kopieStempeln(unpackWeek(p), namen, new Date().toISOString()));
    const r = (await c.db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [tag, JSON.stringify(gesendet), JSON.stringify(erst.gelesen)])).rows[0].r;
    await c.db.exec("reset role");
    await c.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + tag, JSON.stringify(gesendet)]);
    // et le registre « envoyé à » (planSenden.js:441 setWaState → state:wa) : sans lui, une semaine future reste invisible (zellUrteil l.182)
    const wa = (await c.db.query("select value from public.app_state where key = 'state:wa'")).rows[0];
    const ws = wa ? (typeof wa.value === "string" ? JSON.parse(wa.value) : wa.value) || {} : {};
    for (const n of namen) ws[wKey(tag, n)] = new Date().toISOString();
    await c.db.query("insert into public.app_state (key, value, version) values ('state:wa', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(ws)]);
    return { ok: r.ok, code: r.code || null };
  } finally { await c.db.exec("reset role").catch(() => {}); }
}

const KW47 = "16.11-22.11.26";
const zuKw47 = async (c, page) => { await c.tab(page, "plan"); for (let i = 0; i < 3; i++) { if (/KW 47/.test(await c.texte(page))) break; await page.evaluate(() => document.querySelector('button[aria-label="Nächste Woche"]')?.click()); await page.waitForTimeout(1300); } };
const lage = async (c, page) => { const t = await c.texte(page);
  return { kopf: (t.match(/KW 47[^\n]*/) || [null])[0], wartet: (t.match(/\d+ Schichte?n? warte[^\n]*/) || [null])[0],
    knopf: await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0 && /bestätigen|Bestätigen/.test(b.innerText || "")).map((b) => (b.innerText || "").trim().slice(0, 40))),
    karten: await page.evaluate(() => [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].filter((k) => k.getBoundingClientRect().width > 0).map((k) => k.innerText.replace(/\s+/g, " ").slice(0, 110))),
    hinweis: (t.match(/[^\n]*(geändert|Änderung|neu geplant|neue Version)[^\n]*/gi) || []).slice(0, 4) }; };

export async function nachBestaetigungGeaendert(c) {
  const r = {};
  // 1. il confirme
  let { page, ctx } = await c.kontext("ma");
  await page.clock.install({ time: new Date("2026-11-11T10:00:00+01:00") });
  c.setSchritt("login-1"); await c.anmelden(page, "mitarbeiter"); await page.waitForTimeout(2000);
  await zuKw47(c, page); r.vorher = await lage(c, page);
  c.setSchritt("bestaetigen"); r.klick = await c.klickText(page, /Wochenplan bestätigen|Ganze Woche bestätigen/); await page.waitForTimeout(2500);
  r.toast1 = await c.toasts(page);
  await ctx.close();
  const conf2a = (await c.db.query("select value from public.app_state where key = 'state:conf2'")).rows[0];
  r.conf2NachBestaetigen = conf2a ? Object.keys(typeof conf2a.value === "string" ? JSON.parse(conf2a.value) : conf2a.value).filter((k) => k.startsWith(KW47)) : null;
  // 2. la Dispo déplace sa Schicht du lundi 16.11 (07:00-15:00 → 06:00-14:00) et envoie
  c.setSchritt("dispo");
  // AENDERUNG=zeit : seule l'heure (règle R34 · B5 du 27.10 : la confirmation reste valable, la carte le dit) ; AENDERUNG=ort : le lieu change
  r.aenderung = process.env.AENDERUNG || "zeit";
  r.dispo = await dispoAendertUndSendet(c, KW47, (p) => { if (r.aenderung === "ort") p.blocks[0].t[0] = "Bf Bruchsal"; else p.blocks[0].d[0][0] = "06:00-14:00"; });
  // 3. il rouvre l'app
  ({ page, ctx } = await c.kontext("ma"));
  await page.clock.install({ time: new Date("2026-11-11T18:00:00+01:00") });
  c.setSchritt("login-2"); await c.anmelden(page, "mitarbeiter"); await page.waitForTimeout(2500);
  await c.tab(page, "heute"); r.heute = ((await c.texte(page)).match(/[^\n]*(bestätigen|warte|geändert|Änderung)[^\n]*/gi) || []).slice(0, 5);
  r.glocke = await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-kopf-glocke"], [aria-label*="Benachrichtigung"], .mx-bell'); return b ? (b.innerText || b.getAttribute("aria-label") || "").trim().slice(0, 60) : null; });
  await zuKw47(c, page); r.nachher = await lage(c, page); await c.bild(page, "g14-nachher");
  // 4. il reconfirme
  c.setSchritt("reconfirm"); r.klick2 = await c.klickText(page, /Wochenplan bestätigen|Ganze Woche bestätigen|^Bestätigen$/); await page.waitForTimeout(2500);
  r.toast2 = await c.toasts(page); r.nachReconfirm = await lage(c, page);
  r.kons = page.kons; await ctx.close(); return r;
}
