import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', e => console.log('FEHLER', e.message.slice(0, 200), (e.stack || '').split('\n').slice(1, 3).join(' ').slice(0, 200))); p.on('console', m => { if (m.type() === 'error') console.log('KONSOLE', m.text().slice(0, 200)); });
await p.goto('file://' + process.argv[2]); await p.waitForTimeout(12000);
console.log(await p.evaluate(() => JSON.stringify({ fertig: window.FERTIG, G: (() => { try { return typeof GRIFFORT; } catch (x) { return x.message; } })(), O: (() => { try { return OBJ.length; } catch (x) { return x.message; } })(), A: (() => { try { return typeof act; } catch (x) { return x.message; } })() })));
await b.close();
