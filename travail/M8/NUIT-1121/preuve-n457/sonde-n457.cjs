// Sonde n°457 — le vrai portail <MA> (zz-sakra/main.jsx). Ta tête :5195, prod :5194 (lecture seule).
// Toute requête hors localhost est BLOQUÉE et comptée (fremd). Horloge installée, de-DE, Europe/Berlin, 390 et 1280.
// Partie 1 (AUS) : md5 de #root.innerHTML, :5195 contre :5194, homo-B / homo-A / umben-R, écrans plan et heute.
// Partie 2 (AN, ma:sakra_maid_1121 seule) sur :5195 : mesures + captures.
const { chromium } = require('playwright'); const fs = require('fs'); const crypto = require('crypto');
const OUT = process.argv[2] || '.'; const UHR = '2026-11-23T14:00:00+01:00';
const FAELLE = [['homo-B', 'fall=homo&sess=B'], ['homo-A', 'fall=homo&sess=A'], ['umben-R', 'fall=umben&sess=R']];
const mess = () => { const t = document.body.innerText;
  return { duBistSakra: /du bist Sakra/.test(t), praesenz: (t.match(/Präsenz deines Teams melden/g) || []).length,
    navProfilSakra: /Profil · Sakra/.test(t), navSakra: [...document.querySelectorAll('nav, [class*="nav"], [data-anker*="nav"]')].some((n) => /Sakra/.test(n.innerText)),
    machtDerSakra: (t.match(/macht der Sakra ([^\n]+)/) || [])[1] || null, sakraName: (t.match(/Sakra: ([^\n⭐]+)/) || [])[1] || null }; };
(async () => {
  const b = await chromium.launch(); let fremd = 0; const fremdListe = []; const erg = { aus: [], an: [] };
  async function seite(port, q, W, an) {
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, locale: 'de-DE', timezoneId: 'Europe/Berlin', deviceScaleFactor: W === 390 ? 2 : 1 });
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname === 'localhost' || u.protocol === 'data:') return r.continue(); fremd++; fremdListe.push(u.host); return r.abort(); });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 140)));
    await p.clock.install({ time: new Date(UHR) });
    await p.goto(`http://localhost:${port}/zz-sakra/index.html?${q}&an=${an ? 1 : 0}`, { waitUntil: 'load' }); await p.waitForTimeout(5000);
    return { ctx, p, errs };
  }
  const klick = (p, s) => p.evaluate((sel) => { const el = document.querySelector(sel); if (el) el.click(); return !!el; }, s);
  const md5 = async (p) => crypto.createHash('md5').update(await p.evaluate(() => document.getElementById('root').innerHTML)).digest('hex');
  // Partie 1 : AUS, md5
  for (const [id, q] of FAELLE) for (const W of [390, 1280]) {
    const h = {};
    for (const port of [5195, 5194]) {
      const { ctx, p, errs } = await seite(port, q, W, false); h[port] = { errs };
      for (const ecran of ['plan', 'heute']) { await klick(p, `[data-anker="ma-tab-${ecran}"]`); await p.waitForTimeout(1800); h[port][ecran] = await md5(p); }
      await ctx.close();
    }
    for (const ecran of ['plan', 'heute']) erg.aus.push({ id, W, ecran, kopf: h[5195][ecran], prod: h[5194][ecran], gleich: h[5195][ecran] === h[5194][ecran], pageerror: [...h[5195].errs, ...h[5194].errs] });
  }
  // Partie 2 : AN, ta tête
  for (const [id, q] of FAELLE) for (const W of [390, 1280]) {
    const { ctx, p, errs } = await seite(5195, q, W, true); const r = { id, W };
    for (const ecran of ['plan', 'heute']) {
      await klick(p, `[data-anker="ma-tab-${ecran}"]`); await p.waitForTimeout(1800);
      r[ecran] = await p.evaluate(mess);
      const f = `${OUT}/AN-${id}-${W}-${ecran}.jpg`;
      await p.screenshot({ path: f, fullPage: true, type: 'jpeg', quality: 78, scale: 'css' });   // 390 : DPR 2, enregistrée à l'échelle CSS (moitié)
    }
    r.pageerror = errs; erg.an.push(r); await ctx.close();
  }
  await b.close();
  fs.writeFileSync(`${OUT}/mesures-n457.json`, JSON.stringify({ fremd, fremdListe, ...erg }, null, 1));
  console.log(JSON.stringify({ fremd, ausGleich: `${erg.aus.filter((x) => x.gleich).length}/${erg.aus.length}` }));
  erg.aus.filter((x) => !x.gleich || x.pageerror.length).forEach((x) => console.log('AUS', JSON.stringify(x)));
  erg.an.forEach((x) => console.log('AN', JSON.stringify(x)));
})();
