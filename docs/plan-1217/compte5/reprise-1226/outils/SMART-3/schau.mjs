// node schau.mjs <name> <leit 0|1> <hell 0|1> [befehl]
const [,, name, leit, hell, befehl] = process.argv; const L = await import(process.env.W + '/bau/seite/abnahme/lib.mjs');
Object.assign(L.mitD3, { ruhe: true, dossier1225: true, team1225: true, zeitfilm1225: true, ...(+leit ? { leitstand1226: true } : {}) });
await L.probe('leit-' + name, 'x', async T => { if (+hell) { await T.p.evaluate(() => document.documentElement.setAttribute('data-theme', 'light')).catch(() => {}); }
  await T.p.waitForFunction(() => MOTV.fertig, null, { timeout: 120000 }).catch(() => console.log('nicht fertig')); await T.p.waitForTimeout(500);
  console.log(T.w, JSON.stringify(await T.p.evaluate(() => MOTV.stand.map((q, i) => MOTV.kurz[i] + ': ' + q.s + ' | ' + q.z + ' ' + q.e + ' | ' + q.t)), null, 1));
  if (befehl) for (const b of befehl.split(' ')) { if (/^!/.test(b)) { console.log(JSON.stringify(await T.p.evaluate(new Function('return (' + b.slice(1).replace(/~/g, ' ') + ')')), null, 1)); } else await T.tu(b, 900); }
  await T.bild(+hell ? 'hell' : 'dunkel'); });
