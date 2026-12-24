// Zwei Fassungen, dieselben Schritte: Ist jeder Text gleich? node gleich.mjs <alt.html> <neu.html> [breite]
import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [A, B] = process.argv.slice(2, 4).map(f => path.resolve(f)), W = +(process.argv[4] || 1440);
const lauf = async f => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: W < 700 ? 844 : 900 } }), err = [];
  p.on('pageerror', e => err.push(String(e.message).slice(0, 200)));
  await p.goto('file://' + f); await p.waitForFunction('window.FERTIG===1', null, { timeout: 120000 });
  const r = await p.evaluate(async () => {
    const aus = [], V = VERSION, merk = n => { const t = (document.body.innerText || '').split(V).join('VERSION'); let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; aus.push([n, t.length, h, t]); };
    S.ruhig = true; S.spielt = false;
    const tu = a => { try { act(a); } catch (e) { aus.push([a, -1, 0, 'FEHLER ' + String(e && e.message).slice(0, 80)]); return; } S.spielt = false; malen({}); merk(a); };
    merk('Start');
    for (const [k] of PROFIL) { profil(k); S.spielt = false; malen({}); merk('Profil ' + k); }
    profil('gf');
    for (const f of faelle()) { fallSetzen(f.id, null, false); for (const s of [0, 3, 6, 9]) { S.ph = s; malen({}); merk('Fall ' + faelle().indexOf(f) + ' Schritt ' + s); } }
    for (const m of [0, 1, 2, 3]) tu('modus:' + m);
    tu('modus:2'); for (let i = 0; i < 6; i++) tu('sim:' + i);
    tu('modus:3'); tu('modus:0');
    for (let i = 0; i < 8; i++) tu('einstAlle:' + i); tu('eZu');
    for (let i = 0; i < 6; i++) tu('mauto:' + i);
    for (const a of ['mauto:0', 'apLauf', 'apTag', 'apTag', 'mauto:1', 'mauto:2', 'apNeu']) tu(a);
    for (let i = 0; i < 4; i++) tu('mgelernt:' + i);
    for (let i = 0; i < 5; i++) tu('prog:' + i);
    tu('modus:0'); for (const h of Object.keys(HAUS).filter(h => !/^(ma|bs)\./.test(h))) { tu('haus:' + h); HAUS[h].r.forEach((q, i) => { S.raum = i; S.ding = q[3].length ? i + ':0' : ''; malen({}); merk('Haus ' + h + ' Raum ' + i); }); }
    for (const h of Object.keys(HAUS).filter(h => /^(ma|bs)\./.test(h)).filter((x, i) => i % 12 === 0)) tu('haus:' + h);
    tu('raus'); for (const a of ['legende', 'zu', 'liste', 'zu', 'live', 'live', 'bezugFrei:0', 'bezugT:20', 'bezugT:60', 'bezugAlles', 'bezugEnde']) tu(a);
    return aus;
  });
  await b.close(); return { r, err };
};
const [a, b] = await Promise.all([lauf(A), lauf(B)]);
let un = 0; const n = Math.max(a.r.length, b.r.length);
for (let i = 0; i < n; i++) { const x = a.r[i], y = b.r[i]; if (!x || !y || x[0] !== y[0] || x[2] !== y[2]) { un++; if (un <= 12) { const xz = (x ? x[3] : '').split('\n'), yz = (y ? y[3] : '').split('\n'); let k = 0; while (k < Math.max(xz.length, yz.length) && xz[k] === yz[k]) k++; console.log('ANDERS bei', x && x[0], '| Zeile', k, '| Längen', x && x[1], y && y[1], process.env.ZEIGEN ? '\n   alt: ' + (xz[k] || '').slice(0, 160) + '\n   neu: ' + (yz[k] || '').slice(0, 160) : ''); } } }
const feh = r => r.filter(q => q[1] === -1).map(q => q[0] + ' ' + q[3]);
console.log('Schritte', n, '| Texte verschieden', un, '| Seitenfehler', a.err.length, b.err.length, '| Befehle ohne Wirkung', feh(a.r).length, feh(b.r).length, feh(b.r).slice(0, 4));
