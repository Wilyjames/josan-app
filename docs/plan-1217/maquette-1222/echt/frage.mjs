// node frage.mjs "<js, das etwas zurueckgibt>"
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', e => console.log('FEHLER', String(e.stack || e).slice(0, 300)));
await p.goto('file:///tmp/claude-0/s/431028195639/scratchpad/final/JOSAN-Planspiel-echt.html'); await p.waitForFunction('window.FERTIG');
const r = await p.evaluate(process.argv[2]); console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1)); await br.close();
