import fs from "node:fs"; import { kernFern, kernNah } from "/tmp/claude-0/s/242106313833/scratchpad/wg/src/lib/stimme/kernSatz1226.js";
const T=JSON.parse(fs.readFileSync("txma.json")), e=(s)=>s.toLowerCase().replace(/okay/g,"ok").replace("dreißig","30").replace("fünfzig","50").replace("bitte","").replace(/[^a-zäöüß0-9]/g,""); let g=0,f=0,fr=0;
for(const [id,x] of Object.entries(T)){ const u=kernFern(x.text); if(!u)continue; if(+id.slice(1)>23){fr++;console.log("FREMD",x.text,u);} else if(e(u)===e(x.satz))g++; else {f++; console.log(id,x.satz,"|",x.text,"→",u);} } console.log({g,f,fr});
