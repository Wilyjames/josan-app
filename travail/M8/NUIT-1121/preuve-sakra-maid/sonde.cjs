// Sonde de la preuve ma:sakra_maid_1121 (22.11) — le vrai portail <MA> (zz-sakra/main.jsx) servi par Vite :5194 (prod 563ba21285).
// Toute requête dont l'hôte n'est pas « localhost » est BLOQUÉE et comptée (fremd) ; les WebSockets sont comptés à part.
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2] || '.'; const UHR = '2026-11-23T14:00:00+01:00';   // lundi, Schicht 07:00–12:00 finie
const FAELLE = [ // id, query
  ['homo-B', 'fall=homo&sess=B'], ['homo-A', 'fall=homo&sess=A'], ['umben-R', 'fall=umben&sess=R'],
  ['homo-viewAs', 'fall=homo&sess=B&viewas=1'], ['umben-viewAs', 'fall=umben&sess=R&viewas=1'],
];
const messPlan = () => { const q = (s, r = document) => [...r.querySelectorAll(s)]; const T = (el) => (el ? el.innerText : '');
  const karte = q('.mx-sc')[0]; const kT = T(karte);
  const blattLn = q('[data-testid="mc-ln-nachweis"]').filter((x) => !x.closest('.mx-sc'));
  const hero = q('.mx-fnc.hero')[0];
  const bT = document.body.innerText;
  return {
    kopfProfilSakra: /Profil · Sakra/.test(bT),
    karte_duBistSakra: /du bist Sakra/.test(kT), karte_SakraName: (kT.match(/Sakra: ([^\n⭐]+)/) || [])[1] || null,
    karte_LN_hochladen: !!(karte && karte.querySelector('[data-testid="mc-ln-nachweis"] [data-anker="mitarbeiter-ln"]')),
    blatt_offen: !!hero, blatt_hero_duBistSakra: !!hero && /du bist Sakra/.test(hero.innerText),
    blatt_SakraDu: /\nSakra\nDu\n/.test(bT),
    blatt_teamMelden: !!document.querySelector('[data-anker="mitarbeiter-sakra-team"]'),
    blatt_LN_hochladen: blattLn.some((x) => x.querySelector('[data-anker="mitarbeiter-ln"]')),
    blatt_LN_machtDerSakra: (bT.match(/macht der Sakra ([^\n]+)/) || [])[1] || null,
    blatt_sakraSicht_ZeiterfassungMeinTeam: !!document.querySelector('[data-anker="ma-sakra-zeit"]'),
    plan_warnGross: q('.warn-gross').map(T).join(' | ') || null,
  }; };
const messHeute = () => { const q = (s) => [...document.querySelectorAll(s)]; const bT = document.body.innerText;
  const wg = q('.warn-gross').map((x) => x.innerText).join(' | ');
  return { heute_warnGross_LN_FEHLT: (wg.match(/LEISTUNGSNACHWEIS FEHLT \((\d+)\)/) || [])[1] ?? (wg ? 'autre:' + wg.slice(0, 80) : '0 (non rendu)'),
    heute_lage_LN_hochladen: (bT.match(/Leistungsnachweise? hochladen[^\n]*/) || [null])[0],
    heute_duBistSakra: /du bist Sakra/.test(bT), heute_lage: (bT.match(/Deine Lage\n([^\n]*)/) || [])[1] || null }; };
(async () => { const b = await chromium.launch(); let fremd = 0; const fremdListe = []; const ws = new Set(); const lignes = [];
  for (const [id, query] of FAELLE) for (const an of [0, 1]) for (const W of [390, 1280]) {
    const ctx = await b.newContext({ viewport: { width: W, height: 900 }, locale: 'de-DE', timezoneId: 'Europe/Berlin', deviceScaleFactor: W === 390 ? 2 : 1 });
    await ctx.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname === 'localhost' || u.protocol === 'data:') return r.continue(); fremd++; fremdListe.push(u.host); return r.abort(); });
    const p = await ctx.newPage(); const errs = []; const cerr = [];
    p.on('pageerror', (e) => errs.push(e.message.slice(0, 160))); p.on('console', (m) => { if (m.type() === 'error' && !/WebSocket/.test(m.text())) cerr.push(m.text().slice(0, 160)); });
    p.on('websocket', (w) => ws.add(new URL(w.url()).host));
    await p.clock.install({ time: new Date(UHR) });
    await p.goto(`http://localhost:5194/zz-sakra/index.html?${query}&an=${an}`, { waitUntil: 'load' }); await p.waitForTimeout(5000);
    const tag = `${an ? 'AN' : 'AUS'}-${id}-${W}`;
    const klick = (sel) => p.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
    await klick('[data-anker="ma-tab-plan"]'); await p.waitForTimeout(1200);
    let blattGeklickt = false;
    if (!(await p.locator('.mx-fnc.hero').count())) {   // 390 : la liste d'abord, puis la feuille de la Schicht (dialog)
      await p.screenshot({ path: `${OUT}/${tag}-plan.jpg`, fullPage: true, type: 'jpeg', quality: 78, scale: 'css' });
      await klick('[data-anker="ma-plan-karte"]'); await p.waitForTimeout(1200); blattGeklickt = true; }
    const plan = await p.evaluate(messPlan);
    if (blattGeklickt) { const hgt = await p.evaluate(() => { const s = document.querySelector('.mx-sheet.on'); if (!s) return 0; return Math.max(...[s, ...s.querySelectorAll('*')].map((x) => x.scrollHeight)); });
      await p.setViewportSize({ width: W, height: Math.min(Math.max(900, hgt + 120), 6000) }); await p.waitForTimeout(500);
      await p.screenshot({ path: `${OUT}/${tag}-blatt.jpg`, fullPage: false, type: 'jpeg', quality: 78, scale: 'css' });
      await p.setViewportSize({ width: W, height: 900 }); await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
    else await p.screenshot({ path: `${OUT}/${tag}-plan.jpg`, fullPage: true, type: 'jpeg', quality: 78, scale: 'css' });
    await klick('[data-anker="ma-tab-heute"]'); await p.waitForTimeout(1800);
    const heute = await p.evaluate(messHeute);
    await p.screenshot({ path: `${OUT}/${tag}-heute.jpg`, fullPage: true, type: 'jpeg', quality: 78, scale: 'css' });
    lignes.push({ id, an: an ? 'AN' : 'AUS', W, ...plan, ...heute, pageerror: errs, consoleError: cerr.slice(0, 4) });
    await ctx.close(); }
  fs.writeFileSync(`${OUT}/mesures.jsonl`, lignes.map((l) => JSON.stringify(l)).join('\n') + '\n');
  console.log(JSON.stringify({ fremd, fremdListe: [...new Set(fremdListe)], websockets: [...ws] }));
  for (const l of lignes) console.log(JSON.stringify(l)); await b.close(); })();
