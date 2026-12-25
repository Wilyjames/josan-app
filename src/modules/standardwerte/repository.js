// C2-EINSTELLEN W8 — les valeurs standard choisies par la Leitung (table standardwerte, portes 20261223150400). Clé éteinte : aucune lecture.
import { useSyncExternalStore } from "react";
import { standardAn, standardSatz } from "./katalog.js";
import { halter, standardJetzt } from "./jetzt.js";

let rpc = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
};
/** Bancs et scènes seulement. */
export function standardRpcErsetzen(fn) { rpc = fn; vergessen(); }

// l'état garde le MÊME objet tant que rien n'a changé : il sert de dépendance aux useMemo des écrans
const LEER = Object.freeze({ satz: standardSatz(null), darf: false, gelesen: false, fehler: false });
let stand = LEER, laeuft = null, am = 0;
const hoerer = new Set();
const setzen = (s) => { stand = s; halter.satz = s.satz; for (const f of [...hoerer]) f(); };
export function vergessen() { laeuft = null; am = 0; setzen(LEER); }

/** Lit une fois, garde 5 minutes. Un échec n'arrête aucun calcul : les valeurs de l'app valent, et `fehler` le dit. */
export function standardLaden({ neu = false } = {}) {
  if (!standardAn()) return Promise.resolve(null);
  if (laeuft) return laeuft;
  if (!neu && stand.gelesen && Date.now() - am < 300000) return Promise.resolve(stand.satz);
  laeuft = rpc("standardwerte_lesen", {}).then((d) => {
    am = Date.now(); setzen({ satz: standardSatz(d && d.werte), darf: !!(d && d.darf_regeln), gelesen: true, fehler: false });
    return stand.satz;
  }, () => { am = Date.now(); setzen({ ...stand, gelesen: true, fehler: true }); return stand.satz; }).finally(() => { laeuft = null; });
  return laeuft;
}
/** Une autre personne a changé une valeur : relire, seulement si quelqu'un ici l'avait lue. */
export const standardNeuLesen = () => (stand.gelesen ? standardLaden({ neu: true }) : Promise.resolve(null));
export { standardJetzt };
halter.laden = () => { if (!stand.gelesen) standardLaden(); };

/** null = remettre la valeur de l'app. Lève l'erreur du serveur (42501 : pas la Leitung). */
export async function standardSpeichern(key, wert) {
  await rpc("standardwert_setzen", { p_schluessel: key, p_wert: wert });
  return standardLaden({ neu: true });
}

const abonnieren = (f) => { hoerer.add(f); standardLaden(); return () => hoerer.delete(f); };
const still = () => () => {};
/** L'état complet pour un écran ; clé éteinte : null, aucune lecture. */
export function useStandardwerte() {
  const an = standardAn();
  return useSyncExternalStore(an ? abonnieren : still, () => (an ? stand : null), () => (an ? stand : null));
}
