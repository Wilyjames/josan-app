// Wie viel Rechenzeit braucht „Annahme setzen und neu rechnen“ wirklich? Zeit des Rechners (CPU) statt Wanduhr: unabhängig davon, was sonst auf der Maschine läuft.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const f = path.resolve(process.argv[2]), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('file://' + f); await p.waitForFunction('window.FERTIG===1', null, { timeout: 90000 });
const faeden = () => { const o = new Map(); for (const pid of fs.readdirSync('/proc').filter(x => /^\d+$/.test(x))) { let c; try { c = fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8'); } catch { continue; } if (!c.includes('--type=renderer')) continue; let ts; try { ts = fs.readdirSync(`/proc/${pid}/task`); } catch { continue; } for (const t of ts) try { const s = fs.readFileSync(`/proc/${pid}/task/${t}/stat`, 'utf8'), n = s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')), q = s.slice(s.lastIndexOf(')') + 2).split(' '); o.set(t, [n, (+q[11] + +q[12]) * 10, pid]); } catch { /* weg */ } } return o; };
const eigen = async () => { const s = await b.newBrowserCDPSession(); const i = await s.send('SystemInfo.getProcessInfo'); return new Set(i.processInfo.filter(q => q.type === 'renderer').map(q => String(q.id))); }; const mein = await eigen();
const mess = async (n, fn) => { const a = faeden(), t0 = Date.now(); await p.evaluate(fn); await p.waitForFunction(() => RF() && !R.laeuft, null, { timeout: 60000, polling: 20 }); const w = Date.now() - t0, z = faeden(), o = {}; for (const [t, [name, ms, pid]] of z) if (mein.has(pid)) { const d = ms - (a.has(t) ? a.get(t)[1] : 0); if (d >= 10) o[name] = (o[name] || 0) + d; } console.log(n, '· Wanduhr', w, 'ms · Rechenzeit', JSON.stringify(o)); };
await p.evaluate(() => { S.ruhig = true; S.spielt = false; profil('gf'); const l = faelle(); fallSetzen(l[1].id, null, false); modus(2); act('sim:0'); }); await p.waitForFunction(() => RF() && !R.laeuft, null, { timeout: 60000 }); await p.waitForTimeout(500);
await mess('Annahme 1 (Person 4 fällt aus)', () => { const i = MA.findIndex((m, k) => k > 3); AN.setze('ab', i, 1); });
await mess('lösen', () => AN.leeren());
await mess('Annahme 2 (Person 20 fällt aus)', () => { AN.setze('ab', 20, 1); });
await mess('lösen', () => AN.leeren());
await mess('Annahme 3 (Tempo 30)', () => { AN.setze('tempo', 'alle', 30); }).catch(e => console.log('Tempo:', String(e.message).slice(0, 80)));
await b.close(); console.log('Last', fs.readFileSync('/proc/loadavg', 'utf8').trim());
