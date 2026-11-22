// Mesure complémentaire : homo-B (et témoin homo-A) avec ma:sakra_maid_1121 ET ma:homonym_rest_maid_1121 à AN, en mémoire.
const { chromium } = require('playwright'); const fs = require('fs'); const OUT = process.argv[2] || '.';
const LAEUFE = [['homo-B', 'fall=homo&sess=B', [390, 1280], true], ['homo-A', 'fall=homo&sess=A', [1280], false]]; const EXTRA = process.argv[3] || ''; const PFX = process.argv[4] || 'AN2'; const DATEI = process.argv[5] || 'mesures-2cles.jsonl';
const heute = () => { const t = document.body.innerText; const wg = [...document.querySelectorAll('.warn-gross')].map((x) => x.innerText).join(' | ');
  return { heute_duBistSakra: /du bist Sakra/.test(t), praesenzTeamMelden: (t.match(/Präsenz deines Teams melden/g) || []).length,
    psa150SA: /Punkte · 150 SA/.test(t), psa100SI: /Punkte · 100 SI/.test(t), wocheSchichten: (t.match(/KW 48 · (\d+) Schichten?/) || [])[1] || null,
    navProfilSakra: /Profil · Sakra/.test(t), mappeWeitere: (t.match(/Weitere Schichten in deiner Mappe\s*(\d+)/) || [])[1] || null,
    maGrosseWarnung: (wg.match(/LEISTUNGSNACHWEIS FEHLT \((\d+)\)/) || [])[1] ?? (wg ? 'autre:' + wg.slice(0, 60) : '0 (non rendu)') }; };
const plan = () => { const t = document.body.innerText; const hero = document.querySelector('.mx-fnc.hero');
  return { plan_LN_hochladen: !!document.querySelector('[data-anker="mitarbeiter-ln"]'), plan_hero_duBistSakra: !!hero && /du bist Sakra/.test(hero.innerText),
    plan_teamMelden: !!document.querySelector('[data-anker="mitarbeiter-sakra-team"]'), plan_sakraZeit: !!document.querySelector('[data-anker="ma-sakra-zeit"]'),
    plan_machtDerSakra: (t.match(/macht der Sakra ([^\n]+)/) || [])[1] || null, plan_navProfilSakra: /Profil · Sakra/.test(t) }; };
(async () => { const b = await chromium.launch(); let fremd = 0; const ws = new Set(); const out = [];
  for (const [id, q, breiten, mitPlan] of LAEUFE) for (const W of breiten) {
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, locale: 'de-DE', timezoneId: 'Europe/Berlin', deviceScaleFactor: W === 390 ? 2 : 1 });
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname === 'localhost' || u.protocol === 'data:') return r.continue(); fremd++; return r.abort(); });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 140))); p.on('websocket', (w) => ws.add(new URL(w.url()).host));
    await p.clock.install({ time: new Date('2026-11-23T14:00:00+01:00') });
    await p.goto(`http://localhost:5194/zz-sakra/index.html?${q}&an=1&rest=1${EXTRA}`, { waitUntil: 'load' }); await p.waitForTimeout(5000);
    const klick = (s) => p.evaluate((sel) => { const el = document.querySelector(sel); if (el) el.click(); return !!el; }, s);
    const tag = `${PFX}-${id}-${W}`; let m = {};
    if (mitPlan) { await klick('[data-anker="ma-tab-plan"]'); await p.waitForTimeout(1200);
      if (!(await p.locator('.mx-fnc.hero').count())) { await p.screenshot({ path: `${OUT}/${tag}-plan.jpg`, fullPage: true, type: 'jpeg', quality: 78, scale: 'css' });
        await klick('[data-anker="ma-plan-karte"]'); await p.waitForTimeout(1200); m = await p.evaluate(plan);
        const hgt = await p.evaluate(() => { const s = document.querySelector('.mx-sheet.on'); return s ? Math.max(...[s, ...s.querySelectorAll('*')].map((x) => x.scrollHeight)) : 0; });
        await p.setViewportSize({ width: W, height: Math.min(Math.max(900, hgt + 120), 6000) }); await p.waitForTimeout(500);
        await p.screenshot({ path: `${OUT}/${tag}-blatt.jpg`, type: 'jpeg', quality: 78, scale: 'css' }); await p.setViewportSize({ width: W, height: 900 }); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
      } else { m = await p.evaluate(plan); await p.screenshot({ path: `${OUT}/${tag}-plan.jpg`, fullPage: true, type: 'jpeg', quality: 78, scale: 'css' }); } }
    await klick('[data-anker="ma-tab-heute"]'); await p.waitForTimeout(1800);
    const hh = await p.evaluate(heute); await p.screenshot({ path: `${OUT}/${tag}-heute.jpg`, fullPage: true, type: 'jpeg', quality: 78, scale: 'css' });
    out.push({ id, cles: 'sakra_maid=an + homonym_rest_maid=an' + (EXTRA ? ' + maheute:homonym_maid=an' : ''), W, ...hh, ...m, pageerror: errs }); await ctx.close(); }
  fs.writeFileSync(`${OUT}/${DATEI}`, [JSON.stringify({ fremd, websockets: [...ws] }), ...out.map((o) => JSON.stringify(o))].join('\n') + '\n');
  console.log(JSON.stringify({ fremd, websockets: [...ws] })); out.forEach((o) => console.log(JSON.stringify(o))); await b.close(); })();
