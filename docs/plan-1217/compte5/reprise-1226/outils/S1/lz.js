import { it, vi } from "vitest"; import fs from "fs";
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { KARTE, laden, lauf, welt } from "../ma2-sprache-1224/_lauf.js";
import { katalogOrdre } from "../../lib/assistent/katalogOrdre1224.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js"; import { klartextVor, klartext } from "../../modules/assistent/voll1224/klartext1225.js";
schalterLeserSetzen(() => KARTE);
it("z", async () => { await laden(); const W = welt(); let o="";
 for (const l of fs.readFileSync("/tmp/claude-0/s/665446396190/scratchpad/lz.txt","utf8").split("\n").filter(Boolean)) { const [d,q]=l.split("|");
  const r = lauf(q,d,W); const Z={welt:W,kontext:{drole:d},jetzt:new Date()}; let k; try{const u=unterwegs(q,{...Z,faden:[],ordre:()=>false,karte:()=>null,kennt:()=>false}); k=[klartextVor(q,Z),u&&u.satz,katalogOrdre(q),u&&u.satz&&katalogOrdre(u.satz)]}catch(e){k=e.stack.slice(0,300)}
  o+=l+"\n   "+JSON.stringify(r).slice(0,200)+"\n   "+JSON.stringify(k).slice(0,900)+"\n"; } fs.writeFileSync("/tmp/claude-0/s/665446396190/scratchpad/lz.aus",o); },200000);
