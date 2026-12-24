// st-zeitachse.mjs : die erste Öffnung in einer Tabelle (Werkzeug von C2-PLAN-BILD), Test-App, Testkonto ; nur Namen und Dauern
import { oeffne } from './st-oeffnen.mjs'; import { zeitachse, ohneAufgehobene } from './zeitachse/zeitachse.mjs'
const { c, p, ende } = await oeffne({ drole: process.env.DROLE || 'chefin', W: 1440, H: 900 })
await p.waitForSelector('nav, [role=navigation]', { timeout: 90000 }).catch(() => console.log('kein nav')); await p.waitForTimeout(3000)
if (process.env.OHNE) await ohneAufgehobene(c)
await p.evaluate(() => { history.pushState({}, '', '/mein_zwilling'); dispatchEvent(new PopStateEvent('popstate')) }); await p.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 60000 }); await p.waitForTimeout(+(process.env.PAUSE || 1500))
console.log(process.env.DROLE || 'chefin', process.env.OHNE ? 'ohne aufgehobene Lesung' : 'mit aufgehobener Lesung'); console.log(await zeitachse(p)); await ende().catch(() => {}); process.exit(0)
