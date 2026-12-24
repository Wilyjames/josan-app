import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright')
const b = await chromium.launch(), p = await b.newPage()
const reihen = { alleLeer: '<td class="r fns tm-leer"></td><td class="r fns tm-leer"></td>', eine: '<td class="r fns tm-leer"></td><td class="r fns">2</td>', keine: '<td class="r fns">1</td><td class="r fns">2</td>', hinweis: '<td colspan="5" class="fns">x</td>', b: '<td class="b">x</td>' }
await p.setContent('<table><tbody>' + Object.entries(reihen).map(([k, v]) => `<tr id="${k}" class="lm-det">${v}</tr>`).join('') + '</tbody></table>')
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('tr')].map((t) => [t.id, t.matches('tr.lm-det:not(:has(>td:not(.tm-leer)))'), t.matches('tr.lm-det:where(:has(>td.tm-leer)):not(:has(>td[class="r fns"]))')]))))
await b.close()
