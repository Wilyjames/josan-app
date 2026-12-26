// A5 · 26.12.2026 — die Tür zu « Wily antwortet sofort » (josan:sofort_1226). Aus : nichts wird geladen, das Versprechen ist gleich erfüllt. Eine Panne schweigt : die Frage wartet wie bisher auf Wily.
import { fragenAn } from "../../lib/assistent/wissen/fragen/schalter.js";
import { sofortAn } from "../../lib/assistent/sofortSchalter1226.js";

let laeuft = null;
export const sofortLaden = () => (sofortAn() && fragenAn() ? laeuft || (laeuft = import("./sofortStueck1226.js").catch(() => { laeuft = null; return null; })) : Promise.resolve(null));
