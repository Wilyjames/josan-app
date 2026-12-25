// ============================================================
//  25.12.2026 · HOTFIX — L'APP S'OUVRE AUSSI QUAND LE RÉSEAU EST TRÈS LENT.
//  read_from["netz:letzter_stand_1225"] === "an" (AUS par défaut ; fiche docs/schalter/netz-letzter-stand-1225.md).
//
//  Mesuré (Chromium, 412 px, 9 à 34 s par demande) : plus d'une minute sur « wird geladen ». L'app attend toutes ses
//  lectures de départ, l'une après l'autre. Réseau coupé, elle s'ouvre en deux secondes avec les copies de l'appareil.
//
//  Ici : passé START_FRIST_MS d'écran de départ, les lectures encore en route sont tenues pour tombées, et l'app s'ouvre
//  par le même chemin que sans réseau. Dès qu'elle est ouverte, tout repart au réseau et se relit de soi-même.
//  Rien ne change : sans copie du plan sur l'appareil (premier jour), pour une écriture, pour le profil, la connexion et les Schalter.
// ============================================================
import { startZuSetzen, netzSchalterAn } from "../data/netzTot.js";
import { istLeseRpc } from "./frische.js";

export const LETZTER_STAND = "netz:letzter_stand_1225";
export const START_FRIST_MS = 6000;

let zu = false, offen = false, uhr = null;
const wartend = new Set();

const an = () => netzSchalterAn(LETZTER_STAND);
const fehler = () => Object.assign(new TypeError("Failed to fetch (Start: Netz zu langsam)"), { code: "ABORT_ERR" });   // le code arrête les reprises de postgrest-js

/** Rein : une lecture de données que l'écran de départ peut remplacer par sa copie ? */
export function istStartLesung(u, o) {
  const url = String(u && typeof u === "object" && "url" in u ? u.url : u || "");
  const m = String((o && o.method) || (u && typeof u === "object" && u.method) || "GET").toUpperCase();
  const weg = url.split("/rest/v1/")[1]; if (!weg) return false;
  const name = weg.split("?")[0];
  if (name.startsWith("rpc/")) return istLeseRpc(name.slice(4));
  return (m === "GET" || m === "HEAD") && name !== "app_config" && name !== "profiles";
}

/** L'appareil a-t-il déjà lu le plan un jour ? Sinon il n'y a rien à montrer : on attend le réseau. */
export function planAufGeraet(lager) {
  try { const l = lager || localStorage; for (let i = 0; i < l.length; i++) if (/plan:index/.test(l.key(i) || "")) return true; } catch { /* pas de stockage */ }
  return false;
}

/** Autour du `fetch` du client. Une fois l'app ouverte, il ne fait plus rien. */
export function startFristFetch(innen) {
  return (u, o) => {
    if (offen || !istStartLesung(u, o)) return innen(u, o);
    if (zu) return Promise.reject(fehler());
    return new Promise((ok, nein) => {
      const los = () => nein(fehler()); wartend.add(los);
      innen(u, o).then((r) => { wartend.delete(los); ok(r); }, (e) => { wartend.delete(los); nein(e); });
    });
  };
}

/** L'écran de départ de l'app est là (components/StartBild.jsx, `app`). @returns l'arrêt, quand il s'en va. */
export function startLaeuft({ frist = START_FRIST_MS, lager } = {}) {
  clearTimeout(uhr);
  if (!offen) uhr = setTimeout(() => {
    if (!an() || !planAufGeraet(lager)) return;
    zu = true; startZuSetzen(true);
    for (const los of [...wartend]) los(); wartend.clear();
  }, frist);
  return () => { clearTimeout(uhr); offen = true; zu = false; wartend.clear(); startZuSetzen(false); };
}

/** Banc. */
export function _startFristFuerBank() { clearTimeout(uhr); zu = false; offen = false; wartend.clear(); startZuSetzen(false); }
