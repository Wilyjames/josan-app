// ============================================================
//  25.12.2026 (K7) — LA PORTE D'UN GROS DÉPÔT (build : scripts/lib/depot-tuer-1225.mjs, VITE_PERF_DEPOT_TUER_1225).
//
//  Les dépôts Kraftstoff, Material, Verwaltung, Unterkunft et Fuhrpark (≈ 1 Mo de source) étaient chargés avec le noyau, et
//  presque rien n'en sert avant la première image. Au build, `repository.js` devient une porte : ses clés, ses petites fonctions
//  et, pour chaque dépôt, un objet du même nom. Le vrai fichier arrive juste après la première image, ou au premier appel.
//
//  Ce qui ne change pas :
//   · un appel fait avant l'arrivée attend, puis part au vrai dépôt, avec les mêmes arguments et dans le même ordre ;
//   · une fois arrivé, l'objet EST le vrai dépôt : lecture, écriture, `in`, `Object.keys` ;
//   · un chargement tombé rejette l'appel (jamais un faux succès) et l'appel suivant recharge.
//  Toutes les méthodes de ces dépôts rendent une promesse (banc : src/__tests__/depot-tuer-1225/).
// ============================================================
import { nachApp, schirmDa } from "../legacy/nachApp.js";
import { ladeMitNachladen } from "./ladeWache.js"; import { lageKommt } from "./nachDerLage.js"; import { vorladenZiel } from "./maSchlank.js";

/** Après l'app, le temps que son premier écran soit peint. */
export const PAUSE_MS = 700, SPAETESTENS_MS = 3000;
const alle = new Set(); let geplant = false;

const inRuhe = () => new Promise((r) => setTimeout(() => (typeof requestIdleCallback === "function" ? requestIdleCallback(() => r(), { timeout: SPAETESTENS_MS }) : r()), PAUSE_MS));
const imMa = () => typeof location !== "undefined" && /^\/ma(\/|$)/.test(location.pathname);
/** Tous les dépôts, une fois l'écran debout. Un échec se tait ici : le premier appel recharge. */
export function depotsVorladen() {
  if (geplant || typeof document === "undefined") return; geplant = true;
  nachApp(() => (imMa() ? schirmDa() : null)).then(inRuhe).then(() => Promise.all([...alle].map((t) => t.laden().catch(() => {})))).catch(() => {});
}

/** 26.12.2026 (A5) : au bureau, sur la Lage, les dépôts que ses chiffres lisent et le code qu'elle demande avant eux (geteilt-lage*, chunk-plan.mjs LAGE_SOFORT) partent dès que le noyau tourne, sans attendre
 *  ses premières lectures. L'import() est ici et non dans bueroTor.jsx : ce qu'un module du démarrage demande entre dans le noyau. */
const fuerDieLage = () => { try { return typeof document !== "undefined" && lageKommt() && vorladenZiel() !== "ma"; } catch { return false; } };
let lageCode = false;
const frueh = (tuer) => { if (!fuerDieLage()) return; tuer.laden().catch(() => {}); if (!lageCode) { lageCode = true; import("./bedarfsprognose.js").catch(() => {}); } };

/** Une porte rend le vrai dépôt à qui veut s'y brancher (le pont des Abläufe, pont.js) : `await depot[DEPOT_ECHT]()`. Un dépôt sans porte n'a pas ce champ. */
export const DEPOT_ECHT = Symbol.for("josan.depot.echt");

export function depotTuer(lade, sofort = false) {
  let da = null, unterwegs = null;
  const laden = () => {
    if (da) return Promise.resolve(da);
    return unterwegs || (unterwegs = ladeMitNachladen(lade, { importieren: (u) => import(/* @vite-ignore */ u) }).then((m) => { da = m; return m; }, (e) => { unterwegs = null; throw e; }));
  };
  const tuer = {
    laden,
    /** Une fonction exportée qui rend une promesse. */
    ruf: (name) => (...a) => (da ? da[name](...a) : laden().then((m) => m[name](...a))),
    /** Un dépôt : avant l'arrivée, chaque nom est une méthode qui attend. */
    objekt: (name) => {
      const merk = new Map();
      const spaeter = (k) => { if (!merk.has(k)) merk.set(k, (...a) => (da ? da[name][k](...a) : laden().then((m) => m[name][k](...a)))); return merk.get(k); };
      return new Proxy({}, {
        get: (_z, k) => (k === DEPOT_ECHT ? () => laden().then((m) => m[name]) : da ? da[name][k] : typeof k !== "string" || k === "then" || k === "toJSON" || k === "$$typeof" ? undefined : spaeter(k)),
        set: (_z, k, w) => { if (!da) throw new Error(`Dépôt ${name} : écriture de ${String(k)} avant l'arrivée`); da[name][k] = w; return true; },
        has: (_z, k) => (da ? k in da[name] : typeof k === "string"),
        ownKeys: () => (da ? Reflect.ownKeys(da[name]) : []),
        getOwnPropertyDescriptor: (_z, k) => { const d = da && Object.getOwnPropertyDescriptor(da[name], k); return d ? { ...d, configurable: true } : undefined; },
      });
    },
  };
  alle.add(tuer); depotsVorladen(); if (sofort) frueh(tuer);
  return tuer;
}
