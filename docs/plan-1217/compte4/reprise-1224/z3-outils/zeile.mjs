import { bankStarten } from "/tmp/claude-0/s/742886069821/scratchpad/zug/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltFaelle } from "/tmp/claude-0/s/742886069821/scratchpad/zug/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S="/tmp/claude-0/s/742886069821/scratchpad";const b=await bankStarten({karte:S+"/k-heute.tsv",dist:S+"/bank/ec-z19",bauen:false,welt:weltFaelle({})});
for(const br of [1440,360]){const s=await b.sitzung({drole:"fuhrpark",breite:br,hoehe:900,planspiel:false});await s.geh("/fzfuehrerschein");const p=s.page;await p.waitForTimeout(3000);await p.mouse.move(br/2,500);for(let i=0;i<10;i++){await p.mouse.wheel(0,700);await p.waitForTimeout(300);}
const l=p.locator("li.zvh-z").first();await l.waitFor({timeout:15000});console.log(br,await p.locator("h3.zvh-titel").first().innerText(),"|",(await l.innerText()).replace(/\s+/g," "));await l.scrollIntoViewIfNeeded();await p.screenshot({path:S+`/fahrtage-${br}.png`});await s.zu();}
await b.zu();process.exit(0);
