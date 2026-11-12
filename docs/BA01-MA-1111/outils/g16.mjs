// M1.ba-01 · cas terrain 5 (liste M1 00:41Z) : le MA change de téléphone / se reconnecte — rien perdu, rien en double.
// Téléphone A (contexte 1) : Ist + Urlaub en ligne, puis une Krankmeldung SANS réseau (reste en file sur A).
// Téléphone B (contexte 2, stockage neuf) : que voit-il ? Puis A retrouve le réseau : la Krankmeldung part-elle UNE fois ? B la voit-il ?
const zuAntr = async (c, page) => { await c.tab(page, "chat"); await page.waitForTimeout(800); await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-team-b1.antraege-voll"]') || [...document.querySelectorAll("button")].find((x) => /Anträge\s*&\s*Belege/.test(x.innerText || "")); if (b) b.click(); }); await page.waitForTimeout(1500); };
const exakt = (page, text) => page.evaluate((t) => { const b = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0 && (x.innerText || "").trim() === t); if (!b.length) return null; b[0].scrollIntoView({ block: "center" }); b[0].click(); return t; }, text);
const zaehlen = async (c) => {
  const a = (await c.db.query("select value from public.app_state where key = 'state:antraege'")).rows[0];
  const L = a ? (typeof a.value === "string" ? JSON.parse(a.value) : a.value) : [];
  const mein = (Array.isArray(L) ? L : []).filter((x) => x && /hellmann/i.test(String(x.ma || x.name || x.maName || x.person || JSON.stringify(x).slice(0, 200))));
  const i = (await c.db.query("select value from public.app_state where key = 'state:ist'")).rows[0];
  const I = i ? (typeof i.value === "string" ? JSON.parse(i.value) : i.value) : {};
  return { antraege: mein.map((x) => (x.typ || x.art || "?") + ":" + (x.von || "") + "-" + (x.bis || "")), ist2015: Object.values(I || {}).filter((x) => x && x.von === "20:15").length };
};
const antraegeText = async (c, page) => { await zuAntr(c, page); return ((await c.texte(page)).match(/[^\n]*(Krank|Urlaub)[^\n]*/g) || []).slice(0, 8); };

export async function telefonWechsel(c) {
  const r = {};
  const fremd = { "s:x-fremd|p:fremder kollege": { sid: "x-fremd", tag: "2026-11-09", person: { name: "Fremder Kollege", maId: "fremder-kollege" }, ort: null, quellen: {}, korrekturen: [], klaerungRef: null, ts: "2026-11-09T10:00:00Z" } };
  await c.db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", ["state:zeitbefunde", JSON.stringify(fremd)]);
  // ── Téléphone A
  const A = await c.kontext("ma"); c.setSchritt("A-login"); await c.anmelden(A.page, "mitarbeiter"); await A.page.waitForTimeout(8000);
  c.setSchritt("A-ist"); await c.tab(A.page, "plan");
  await A.page.evaluate(() => { const k = [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].find((x) => /20:00/.test(x.innerText)); if (k) k.click(); }); await A.page.waitForTimeout(1300);
  await exakt(A.page, "Zeiten erfassen"); await A.page.waitForTimeout(1000);
  const zeit = []; for (const h of await A.page.$$("input[type=time]")) if (await h.isVisible()) zeit.push(h);
  if (zeit.length >= 2) { await zeit[0].fill("20:15"); await zeit[1].fill("04:50"); }
  await exakt(A.page, "speichern"); await A.page.waitForTimeout(2200); r.A_ist = await c.toasts(A.page);
  c.setSchritt("A-urlaub"); await zuAntr(c, A.page); await c.klickText(A.page, /^Urlaub/); await A.page.waitForTimeout(1300);
  { const v = []; for (const d of await A.page.$$("input[type=date]")) if (await d.isVisible()) v.push(d); if (v[0]) await v[0].fill("2026-12-21"); if (v[1]) await v[1].fill("2026-12-23"); }
  await exakt(A.page, "Urlaub beantragen"); await A.page.waitForTimeout(2500); r.A_urlaub = await c.toasts(A.page);
  await A.page.keyboard.press("Escape").catch(() => {}); await A.page.waitForTimeout(500);
  c.setSchritt("A-offline"); c.setOffline(true); await A.ctx.setOffline(true);
  await zuAntr(c, A.page); await c.klickText(A.page, /^Krankmeldung/); await A.page.waitForTimeout(1200);
  await A.page.fill("#wf-von", "2026-11-19").catch(() => {}); await A.page.fill("#wf-bis", "2026-11-19").catch(() => {});
  await exakt(A.page, "Krankmeldung senden"); await A.page.waitForTimeout(2500); r.A_krankOffline = await c.toasts(A.page);
  r.nachA = await zaehlen(c);
  // ── Téléphone B (A reste hors ligne) — le monde du banc doit rester en ligne pour B
  c.setOffline(false);
  const B = await c.kontext("ma"); c.setSchritt("B-login"); await c.anmelden(B.page, "mitarbeiter"); await B.page.waitForTimeout(3000);
  await c.tab(B.page, "plan"); r.B_karte = await B.page.evaluate(() => { const k = [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].find((x) => /20:00/.test(x.innerText)); return k ? k.innerText.replace(/\s+/g, " ").slice(0, 120) : null; });
  r.B_antraege = await antraegeText(c, B.page); await c.bild(B.page, "g16-B-vor");
  // ── A retrouve le réseau
  c.setSchritt("A-online"); await A.ctx.setOffline(false); await A.page.waitForTimeout(10000); r.A_online = await c.toasts(A.page);
  r.nachReconnect = await zaehlen(c);
  c.setSchritt("B-reload"); await B.page.reload(); await B.page.waitForSelector(".maapp .macontent", { timeout: 90000 }); await B.page.waitForTimeout(3000);
  r.B_antraegeNach = await antraegeText(c, B.page); await c.bild(B.page, "g16-B-nach");
  // ── A se reconnecte (rechargement) : rien ne repart
  c.setSchritt("A-reload"); await A.page.reload(); await A.page.waitForSelector(".maapp .macontent", { timeout: 90000 }); await A.page.waitForTimeout(6000);
  r.nachAReload = await zaehlen(c);
  r.konsA = A.page.kons.filter((k) => !/ERR_INTERNET_DISCONNECTED/.test(k)); r.konsB = B.page.kons;
  await A.ctx.close(); await B.ctx.close(); return r;
}
