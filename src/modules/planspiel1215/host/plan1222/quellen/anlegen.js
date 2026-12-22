// ============================================================
//  C2-PLAN-QUELLEN 1222 — ce que host/appDaten.jsx prend ici (clé fix:planspiel_quellen_halten_1222 ; AUS : la lecture d'hier, rien posé).
// ============================================================
import { tor as torDirekt } from "../../../../zwillingRegler/leitstand/laden.js";
import { leseFehlerFuer } from "../../../../../lib/leseFehler.js";
import { neuMalen } from "../../neuMalen.js";
import { quellenHaltenAn, haltenLesen, nachreichenSetzen, quellenStand } from "./halten.js";

/** La porte RPC de l'hôte ; clé AN, les Stufen de l'Autopilot sont tenues comme les autres sources. */
export { torDirekt };   // la lecture seule, partie d'avance (perf:planspiel_schnell_1222, host/appDaten.jsx) : la tenue reste autour, à sa place
export const tor = (name, args, lesen = torDirekt) => (name === "autopilot_stufen_lesen" && quellenHaltenAn() ? haltenLesen("autopilotStufen", () => lesen(name, args)) : lesen(name, args));

const STAMM = "app:stammdaten";
const leerOderFehler = () => { try { return leseFehlerFuer(STAMM) ? null : { zustand: "leer", grund: null, nochmal: false }; } catch { return null; } };
const hatWas = (r) => r != null && (Array.isArray(r) || r.carnet != null || r.mitarbeiter != null);
/** Les deux lectures des Stammdaten (noms seulement). */
export function stammHalten(name, lesen) {
  return quellenHaltenAn() ? haltenLesen(name, () => Promise.resolve(lesen()).then((r) => (hatWas(r) ? r : null)), { leer: leerOderFehler }) : lesen();
}

/** Après chaque lecture de l'hôte : la porte d'arrivée tardive, l'état daté des sources, « Neu lesen », la ligne sous la ville. */
export function quellenHaltenAnlegen(app, { profil, laden, nachladen, leiste = () => import("./leisteHost.js") }) {
  if (!quellenHaltenAn()) return false;
  const voll = (laden && laden.voll) || laden;
  // une source arrivée après coup entre seule : rien d'autre n'est relu
  nachreichenSetzen((neu) => nachladen(app, profil, Object.assign(async () => ({ ...(app._q || {}), ...neu, _teil: new Set(Object.keys(neu)) }), { voll })).then(neuMalen));
  app.quellenStand = quellenStand;
  app.quellenNeuLesen = () => nachladen(app, profil, voll).then(neuMalen);
  // le carnet gardé porte SON heure, pas celle de cette relecture
  const s = quellenStand().find((x) => x.quelle === "baustellenNamen");
  if (s && s.zustand === "gehalten" && app._q) { app._q.baustellenNamenAm = s.gelesenAm; if (app.baustellen) app.baustellen.adressbuchAm = s.gelesenAm; }
  if (typeof document !== "undefined") leiste().then((m) => m.leisteSetzen(app), () => { /* pas chargée : la ville reste */ });
  return true;
}
