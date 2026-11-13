import { karteBerechnen, karteQuelle, KARTE_REL } from "/home/user/josan-app/scripts/echtzeit-karte.mjs";
import fs from "node:fs";
process.chdir("/home/user/josan-app");
const k = await karteBerechnen(); fs.writeFileSync(process.argv[2], karteQuelle(k)); console.log(KARTE_REL);
