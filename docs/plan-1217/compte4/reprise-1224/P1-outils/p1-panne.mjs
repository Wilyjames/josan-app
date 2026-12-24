import { bankStarten, DIST, KARTE, AUS, welt, holen } from "./p1-kopf.mjs"; import fs from "node:fs";
fs.mkdirSync(AUS, { recursive: true });
const bank = await bankStarten({ karte: KARTE, dist: DIST, bauen: false, welt });
const aus = (pfad, m, u) => !/\/auth\//.test(pfad) && !["HEAD"].includes(m) && (process.env.NUR_SCHREIBEN ? !["GET"].includes(m) : true);
let serie0 = null; const serie = [];
for (const breite of (process.env.BREITEN || "1440 390").split(" ").map(Number)) {
  const lauf = async (name, vor, tun, nach) => {
    const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, ruhig: 400 }); const p = s.page;
    const w = async (t) => { await p.waitForTimeout(t); };
    try {
      await p.evaluate(() => { window.__t = []; const o = new MutationObserver(() => document.querySelectorAll('[data-testid="toast"]').forEach((e) => { const x = e.getAttribute("data-typ") + "|" + e.innerText.replace(/\s+/g, " "); if (window.__t.at(-1) !== x && !window.__t.includes(x)) window.__t.push(x); })); o.observe(document.body, { childList: true, subtree: true }); });
      await vor(s, p); await p.evaluate(() => { window.__t = []; });
      s.stoerung = aus; await tun(s, p); const t0 = Date.now(); let sag = null; while (Date.now() - t0 < 60000) { if ((await p.evaluate(() => window.__t.length))) { sag = Date.now() - t0; break; } await w(250); } console.log("   Wort nach", sag, "ms"); await w(1500);
      const t1 = await p.evaluate(() => window.__t); await s.bild(`${AUS}/${breite}-${name}-panne.png`); const d1 = await nach(bank.db);
      await p.evaluate(() => { window.__t = []; }); s.stoerung = null; await w(3000); let d2; for (let i = 0; i < 40; i++) { d2 = await nach(bank.db); if (d2) break; await w(2000); if (i === 14) await p.evaluate(() => dispatchEvent(new Event("online"))); if (i === 14) console.log("   (rien après 30 s : événement online envoyé)"); }
      const sek = Date.now(); await w(6000); d2 = await nach(bank.db);
      const t2 = await p.evaluate(() => window.__t); await s.bild(`${AUS}/${breite}-${name}-zurueck.png`);
      console.log(`## ${breite} ${name}\n  panne : ${JSON.stringify(t1)} base=${d1}\n  retour: ${JSON.stringify(t2)} base=${d2}`);
    } catch (e) { console.log(`## ${breite} ${name} ECHEC ${String(e.message).slice(0, 500)}`); await s.bild(`${AUS}/${breite}-${name}-echec.png`); }
    if (name === 'serie') console.log('   Schreiben:', JSON.stringify(s.schreiben.slice(-12).map((x) => [x.pfad, x.body.slice(0, 90)])), s.http4.slice(-4)); await s.zu();
  };
  const knopf = (p, re) => p.locator("button:visible").filter({ hasText: re }).first();
  const feld = (p, t) => p.locator("label:visible").filter({ hasText: t }).locator("input").first();
  const projekte = async (s) => { await s.geh("/start"); await s.geh("/projekte"); await s.ruhig(); };
  const auf = async (s, p) => { await projekte(s); await p.locator("button:visible, [role=button]:visible").filter({ hasText: /Büro-Projekt Fulda/ }).first().click(); await s.ruhig(); await p.waitForTimeout(800); };
  const nur = (process.env.NUR || "neu stamm nachtrag serie").split(" ");
  if (nur.includes("neu")) await lauf("neu", async (s, p) => { await projekte(s); await p.locator('button[aria-label="Neues Projekt"]').click(); await feld(p, "Titel (Maßnahme)").fill("Panne Neu " + breite); await feld(p, "Projekt-Nr.").fill("P-77" + breite); },
    async (s, p) => knopf(p, /^Anlegen$/).click(), async (db) => (await holen(db, "state:projekte")).filter((x) => x.titel === "Panne Neu " + breite).length);
  if (nur.includes("stamm")) await lauf("stamm", async (s, p) => { await auf(s, p); await p.locator('[data-testid="pj-stammdaten-oeffnen"]').click(); await feld(p, /Auftragssumme/).fill("12" + breite); },
    async (s, p) => knopf(p, /^Speichern$/).click(), async (db) => JSON.stringify((await holen(db, "state:projekte")).filter((x) => x.id === "pa-bp-F")).includes("12" + breite) ? 1 : 0);
  if (nur.includes("nachtrag")) await lauf("nachtrag", async (s, p) => { await auf(s, p); await knopf(p, /Nachtrag frei erfassen/).click(); await p.waitForTimeout(500); await s.bild(`${AUS}/${breite}-nachtrag-form.png`);
      const L = p.locator("label:visible"); for (let i = 0, n = await L.count(); i < n; i++) { const t = (await L.nth(i).innerText()).slice(0, 60); if (/Betreff|Titel/i.test(t)) await L.nth(i).locator("input").first().fill("Panne NT " + breite).catch(() => {}); if (/Betrag/i.test(t)) await L.nth(i).locator("input").first().fill("100").catch(() => {}); } },
    async (s, p) => knopf(p, /^(Erfassen|Nachtrag erfassen|Anlegen|Speichern)$/).click({ timeout: 5000 }), async (db) => ((await holen(db, "state:nachtraege")) || []).filter((x) => JSON.stringify(x).includes("Panne NT " + breite)).length);
  if (nur.includes("doppel")) await lauf("doppel", async (s, p) => { await auf(s, p); await knopf(p, /Nachtrag frei erfassen/).click(); await p.waitForTimeout(500); await p.locator("label:visible").filter({ hasText: "Betreff" }).locator("input").first().fill("Panne DD " + breite); },
    async (s, p) => { const k = await knopf(p, /^Erfassen$/).elementHandle(); await k.click(); await p.waitForTimeout(1500); console.log("   2. Klick:", await k.click({ timeout: 1500 }).then(() => "ging", (e) => "gesperrt")); }, async (db) => ((await holen(db, "state:nachtraege")) || []).filter((x) => JSON.stringify(x).includes("Panne DD " + breite)).length);
  if (nur.includes("serie")) await lauf("serie", async (s, p) => { await s.geh("/start"); await s.geh("/projektierung"); await p.waitForTimeout(1500); const l = knopf(p, /Liste neu/); if (await l.count()) await l.click(); await s.ruhig(); await p.waitForTimeout(800); await knopf(p, /^Dossier öffnen$/).click({ timeout: 9000 }); await s.ruhig(); await p.waitForTimeout(2000); await knopf(p, /^Schicht im Wochenplan anlegen/).click({ timeout: 9000 }); await p.waitForTimeout(1500); const k = knopf(p, /^\s*\d+ Schichten im Wochenplan anlegen/); await k.scrollIntoViewIfNeeded(); console.log(breite, await k.innerText()); },
    async (s, p) => knopf(p, /^\s*\d+ Schichten im Wochenplan anlegen/).click(), async (db) => { const r = (await db.query("select key, value::text v from public.app_state where key like 'plan:%'")).rows; const n = r.map((x) => [x.key, (x.v.match(/XX9-26-00001/g) || []).length]).filter((x) => x[1]); serie.push(JSON.stringify(n)); const tot = n.reduce((a, x) => a + x[1], 0); return serie0 == null ? ((serie0 = tot), 0) : tot > serie0 ? tot + " (vorher " + serie0 + ")" : 0; });
}
console.log(serie[0], serie.at(-1)); await bank.zu(); process.exit(0);
