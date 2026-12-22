// PLANSPIEL 1222 · ville-module-ln-geld/ (compte 4, K2) — chargé par compte4/lots/ville-module-ln-geld.js, clé AN seulement.
import { modulePaket } from "../ville-module/montieren.js";
import { MODULE_LN_GELD } from "./module.js";
import { leserFuer } from "./quellen.js";

export const montieren = (app) => modulePaket(app, MODULE_LN_GELD, { basis: leserFuer });
