// ============================================================
//  V2 · ANSCHLUSS · laufRuhig1223.js (C2-VITESSE, 23.12.2026, clé perf:app_tempo_1223) — L'ÉTAT DONT LE CALCUL EST PRÊT.
//  Mesuré (h96c, téléphone ×4) : après les chiffres de la Lage, `lauf` (le calcul de toute la semaine) partait pendant le
//  rendu, sur le fil principal, une fois à chaque part de l'état qui arrive (plan, puis Fuhrpark, Unterkünfte, Material…) :
//  des blocages de 0,7 à 1,7 s. Le Worker (perf:lauf_worker_1218, laufHintergrund.js) existait, ces écrans ne s'en servaient pas.
//  AN (et Worker AN) : on attend que l'état ne bouge plus (RUHE_MS), le Worker compte, l'écran reçoit l'état avec son résultat
//  en cache. D'ici là : le dernier état compté du même jour, sinon null (« nicht gelesen », comme avant l'arrivée du plan).
//  L'un des deux AUS : l'état reçu, tel quel. Même résultat, au bit près : c'est le même `lauf`, lu dans le même cache.
// ============================================================
import { useEffect, useState } from "react";
import { appTempoAn } from "../../../lib/appTempo1223.js";
import { laufBereit, echtLesenVorabSchritte } from "./echt.js";
import { laufImHintergrund, laufWorkerAn } from "./laufHintergrund.js";
import { appStand } from "./appStand.js";
import { tagVon } from "../kern/zeit.js";

export const RUHE_MS = 400;
export const laufRuhigAn = () => appTempoAn() && laufWorkerAn();

/** Prépare le résultat de `stand` hors du rendu. → Promise (ne lève jamais : un état illisible, `lauf` le dira « nicht gelesen »). */
export const laufVorrechnen = (stand, { heute = "" } = {}) => echtLesenVorabSchritte(stand, { heute }).then(() => laufImHintergrund(stand, { heute })).then(() => true, () => false);

let zuhoerer = 0, letzter = null;   // letzter : { stand, heute }, le dernier état compté que les signaux ont lu
/** Un écran redessine ses signaux quand le calcul est prêt (tagesbericht/ruhigeSignale1223.jsx) ; rend l'arrêt. */
export function signalStandHoeren() { zuhoerer += 1; return () => { zuhoerer -= 1; if (!zuhoerer) letzter = null; }; }
/** L'état pour « Meine Signale ». Personne n'écoute, ou AUS : l'état du relais. Sinon l'état compté ; pas encore : le dernier compté du
 *  même jour, sinon null (aucun plan lu, comme avant l'arrivée du relais). */
export function signalStand() {
  const stand = appStand(); if (!stand || !zuhoerer || !laufRuhigAn()) return stand;
  const heute = tagVon(Math.floor(Date.now() / 60000));
  if (laufBereit(stand, { heute })) letzter = { stand, heute };
  return letzter && letzter.heute === heute ? letzter.stand : null;
}

/** L'état à montrer : `stand` si son calcul est prêt, sinon le dernier prêt du même jour, sinon null. */
export function useLaufRuhig(stand, heute) {
  const an = laufRuhigAn();
  const [gut, setGut] = useState(null);   // { stand, heute } : le dernier état dont le calcul était prêt
  const gleich = !!gut && gut.stand === stand && gut.heute === heute;
  const bereit = !an || !stand || gleich || !!laufBereit(stand, { heute });
  useEffect(() => {
    if (!an || !stand || gleich) return undefined;
    let lebt = true;
    const fertig = () => { if (lebt) setGut({ stand, heute }); };
    const t = setTimeout(() => { if (laufBereit(stand, { heute })) fertig(); else laufVorrechnen(stand, { heute }).then(fertig); }, bereit ? 0 : RUHE_MS);
    return () => { lebt = false; clearTimeout(t); };
  }, [an, stand, heute, gleich, bereit]);
  if (bereit) return stand;
  return gut && gut.heute === heute ? gut.stand : null;
}
