const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2];
const FAELLE = [ // nom, uhr, welt, ziel, ist
  ["i-pendant", "2026-11-23T10:00:00+01:00", "eins", "mo", 0],
  ["i-apres-fin", "2026-11-23T13:00:00+01:00", "eins", "mo", 0],
  ["ii-sans-ist", "2026-11-24T10:00:00+01:00", "eins", "mo", 0, "2026-11-23"],
  ["ii-avec-ist", "2026-11-24T10:00:00+01:00", "eins", "mo", 1, "2026-11-23"],
  ["iii-semaine", "2026-11-23T10:00:00+01:00", "zwei", "none", 0],
  ["iii-blatt-di", "2026-11-23T10:00:00+01:00", "zwei", "di", 0],
];
const mess = () => { const q = (s) => [...document.querySelectorAll(s)]; const karten = q('[data-anker="ma-plan-karte"]'); const blatt = q('[data-anker="ma-plan-schicht"]')[0];
  const f = (el) => { if (!el) return null; const t = el.innerText, h = el.innerHTML; return { offen: />offen</.test(h), bestaetigt: /bestätigt/.test(t), nichtMehr: /nicht mehr (für dich )?eingeplant/.test(t),
    knoepfe: ['Ablehnen', 'Noch unsicher', 'Bestätigen'].filter((k) => h.includes(k + '<') || t.includes(k)), psa: /PSA vollständig/.test(t), problem: /Problem melden/.test(t), kannNicht: /Kann nicht/.test(t),
    status: /aria-label="Dein Status"|ma-anwesenheit-/.test(h), nachDer: /Nach der Schicht/.test(t), satz: /Diese Schicht ist nicht mehr eingeplant/.test(t),
    pastille: (h.match(/<span class="mx-pc [gro]">(Ist-Zeit fehlt|Ist wird geprüft|✓ Ist bestätigt|Ist abgelehnt)<\/span>/) || [])[1] || null }; };
  const t = document.body.innerText; const H = document.body.innerHTML; return { seiteKnoepfe: ['Ablehnen', 'Noch unsicher', 'Bestätigen<'].filter((k) => H.includes(k)), seitePastille: (H.match(/<span class="mx-pc [gro]">(Ist-Zeit fehlt|Ist wird geprüft|✓ Ist bestätigt|Ist abgelehnt)<\/span>/) || [])[1] || null, kopf: ((t.match(/Nov\. 2026 ·[^\n]*/) || [''])[0]).replace(' Nächste Woche', ''), karten: karten.map(f), blatt: f(blatt), html: document.getElementById('root').innerHTML }; };
(async () => { const b = await chromium.launch(); let fremd = 0; const lignes = [];
  for (const [port, tete] of [[5193, 'v8i'], [5194, 'prod563b']]) for (const an of [1, 0]) { if (tete === 'prod563b' && an === 1) continue;
    for (const [nom, uhr, welt, ziel, ist, heute] of FAELLE) for (const W of [390, 1280]) {
      const ctx = await b.newContext({ viewport: { width: W, height: 900 }, locale: 'de-DE', timezoneId: 'Europe/Berlin', deviceScaleFactor: W === 390 ? 2 : 1 });
      await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname === 'localhost' || u.protocol === 'data:') return r.continue(); fremd++; return r.abort(); });
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 100)));
      await p.clock.install({ time: new Date(uhr) });
      await p.goto(`http://localhost:${port}/zz-preuve/index.html?an=${an}&welt=${welt}&ziel=${ziel}&ist=${ist}${heute ? "&heute=" + heute : ""}`, { waitUntil: 'load' }); await p.waitForTimeout(2000);
      const m = await p.evaluate(mess); const html = m.html; delete m.html;
      lignes.push({ tete, an, nom, W, errs, ...m, md5: require('crypto').createHash('md5').update(html).digest('hex') });
      if (tete === 'v8i') await p.screenshot({ path: `${OUT}/${an ? 'AN' : 'AUS'}-${nom}-${W}.png`, fullPage: true });
      await ctx.close(); } }
  console.log(JSON.stringify({ fremd })); for (const l of lignes) console.log(JSON.stringify(l)); await b.close(); })();
