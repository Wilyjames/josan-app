// Sonde de la preuve n°459 — read_from["abwesenheit:waechter_nicht_beim_lesen_1121"], tête 3208db2310.
// La vraie coque <App> (zz-waechter/main.jsx) servie par Vite :5193. Toute requête dont l'hôte n'est pas « localhost »
// est BLOQUÉE et comptée (fremd) ; WebSockets comptés à part. Seule réécriture : la réponse locale de /src/lib/demoData.js
// est enveloppée (window.__weltPatch) pour y poser trois Krank sans AU — rien n'est écrit sur disque.
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.argv[2] || '.'; const UHR = '2026-11-23T10:00:00+01:00';
const PROFILE = [['admin', 'master'], ['gf', 'chefin'], ['dispo', 'einsatzleiter'], ['teamleiter', 'teamleiter'], ['verwaltung', 'verwaltung']];
const ORTE = ['/', '/stamm', '/plan', '/abwesenheiten'];
const NUR = process.argv[3] ? process.argv[3].split(',') : null;
(async () => { const b = await chromium.launch(); let fremd = 0; let fremdExtern = 0; const fremdListe = []; const ws = new Set(); const lignes = [];
  const faelle = [];
  for (const an of [0, 1]) for (const [pid, drole] of PROFILE) { for (const ort of ORTE) faelle.push({ an, pid, drole, ort, W: 1280 }); faelle.push({ an, pid, drole, ort: '/abwesenheiten', W: 390 }); }
  for (const f of faelle) { if (NUR && !NUR.includes(f.pid)) continue;
    const ctx = await b.newContext({ viewport: { width: f.W, height: 900 }, locale: 'de-DE', timezoneId: 'Europe/Berlin', deviceScaleFactor: 1 });
    await ctx.route('**/*', async (r) => { const u = new URL(r.request().url());
      if (u.hostname !== 'localhost' && u.protocol !== 'data:') { fremd++; fremdListe.push(u.host + u.pathname.split('/').slice(0, 3).join('/')); if (!/^(127\.0\.0\.1|\[::1\])$/.test(u.hostname)) fremdExtern++; return r.abort(); }
      if (u.pathname === '/src/lib/demoData.js') { const res = await r.fetch(); const t = await res.text();
        const n = t.replace('export function demoData() {', 'export function demoData() { return (window.__weltPatch || ((x) => x))(__dd0()); }\nfunction __dd0() {');
        if (n === t) throw new Error('enveloppe demoData ratée'); return r.fulfill({ response: res, body: n }); }
      return r.continue(); });
    const p = await ctx.newPage(); const errs = []; const cerr = [];
    p.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
    p.on('console', (m) => { if (m.type() === 'error' && !/WebSocket/.test(m.text())) cerr.push(m.text().slice(0, 200)); });
    p.on('websocket', (w) => ws.add(new URL(w.url()).host));
    await p.clock.install({ time: new Date(UHR) });
    const ortQ = f.ort === '/' ? '' : '&ort=' + encodeURIComponent(f.ort);
    await p.goto(`http://localhost:5193/zz-waechter/index.html?drole=${f.drole}&an=${f.an}${ortQ}`, { waitUntil: 'load' });
    await p.waitForTimeout(9000);
    const mess = () => p.evaluate(() => { const Z = window.__z || { sendeAlle: [], raeumeAuf: [] };
      const s = Z.sendeAlle.filter((x) => x.ids.some((i) => i.startsWith('au-fehlt:'))); const r = Z.raeumeAuf.filter((x) => x.praefix === 'au-fehlt:');
      const side = document.querySelector('button.on[data-anker^="menue-eintrag-"]');
      const pfad = location.pathname; const ansicht = pfad.split('/')[1] || null; const seite = side ? side.dataset.view : null;
      return { schalterAn: window.__an(), pfad, ansicht, seite, gateAktiv: window.__aktiv(ansicht),
        sendeAlle: s.length, sendeIds: s.reduce((n, x) => n + x.ids.filter((i) => i.startsWith('au-fehlt:')).length, 0), raeumeAuf: r.length,
        anrufe: [...s.map((x) => ({ m: 'sendeAlle', pfad: x.pfad, n: x.ids.length })), ...r.map((x) => ({ m: 'raeumeAuf', pfad: x.pfad, soll: x.soll }))],
        titel: (document.querySelector('.mainbar h1, h1') || {}).innerText || null,
        krankOhneAuSichtbar: (document.body.innerText.match(/KRANKMELDUNG OHNE AU-BESCHEINIGUNG \((\d+)\)/i) || [])[1] || null,
        welt: window.__welt || null, weltFehler: window.__weltFehler || null }; });
    const m1 = await mess();
    const tag = `${f.an ? 'AN' : 'AUS'}-${f.pid}-${(f.ort.slice(1) || 'start')}-${f.W}`;
    await p.screenshot({ path: `${OUT}/${tag}.jpg`, type: 'jpeg', quality: 72, fullPage: false });
    // l'horloge avance de 16 min (au-delà du Nachlauf de 15 min du waechterTor) : la sentinelle ne se réveille pas seule
    let m2 = null;
    if (f.W === 1280) { await p.clock.runFor(16 * 60 * 1000); await p.waitForTimeout(1500); m2 = await mess(); }
    lignes.push({ fall: tag, profil: f.pid, drole: f.drole, schalter: f.an ? 'AN' : 'AUS', ort: f.ort, W: f.W, ...m1,
      nach16min: m2 && { sendeAlle: m2.sendeAlle, raeumeAuf: m2.raeumeAuf, schalterAn: m2.schalterAn, pfad: m2.pfad },
      pageerror: errs, consoleError: cerr.slice(0, 5) });
    console.log(tag, m1.pfad, 'S', m1.sendeAlle, 'R', m1.raeumeAuf, m2 ? `| +16min S ${m2.sendeAlle} R ${m2.raeumeAuf}` : '', 'err', errs.length, cerr.length);
    await ctx.close(); }
  fs.writeFileSync(`${OUT}/mesures.jsonl`, lignes.map((l) => JSON.stringify(l)).join('\n') + '\n');
  const bilan = { fremd, fremdExtern, fremdListe: [...new Set(fremdListe)], websockets: [...ws], faelle: lignes.length };
  fs.writeFileSync(`${OUT}/bilan.json`, JSON.stringify(bilan, null, 1)); console.log(JSON.stringify(bilan)); await b.close(); })();
