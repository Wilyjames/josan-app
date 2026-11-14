// ============================================================
//  T40 · #6 (M2.t-serveur, 12.11.2026) — LES SOURCES DU GARDIEN, LUES PAR LES MÊMES PORTES QUE L'ÉCRAN.
//  schaetzLauf (schaetzLauf.js) reçoit des fonctions ; ici, chacune appelle la porte que l'écran ou l'app
//  appellent DÉJÀ — aucune lecture parallèle, aucun second normaliseur :
//   weeks        : planungRepository.listWeeks() → les tags proches d'aujourd'hui → wochenLesen(tags)
//                  (App.jsx : listWeeks → wochenFenster → wochenLesen). Le gardien ne regarde que la semaine du
//                  jour et la précédente : il lit les tags qui finissent entre J−21 et J+7 (largement assez,
//                  alarmWochenWahl choisit ensuite exactement comme VerbrauchAlarm) ;
//   mitarbeiter  : normSd(stammdatenLesen()).mitarbeiter            (App : data.stammdaten.mitarbeiter)
//   preisEurL    : +normSd(stammdatenLesen()).preis || null         (App.jsx l.15059, mot pour mot)
//   anfragen     : kraftstoffRepository.leitstand().anfragen         (useLeitstand → VerbrauchAlarm lt.anfragen)
//   regeln       : kraftstoffRepository.verbrauchRegeln()            (useVerbrauchsWochen, VERBRAUCH_REGELN_QK)
//   fahrzeuge    : kraftstoffRepository.fahrzeuge()                  (useFahrzeuge)
//   matrix       : distanzRepository.lesen()                         (DISTANZ_QK)
//   unterkuenfte : unterkunftRepository.liste()                      (UNTERKUNFT_QK)
//  Dans l'edge, ces portes lisent le magasin par la clé service (supabase/functions/ks-schaetz-waechter).
// ============================================================
import { planungRepository, wochenLesen } from "../../data/repositories/planung.js";
import { stammdatenLesen } from "../../lib/lohnsaetze.js";
import { normSd } from "../../lib/lohn.js";
import { tagEnde } from "../../lib/ladeplan.js";
import { kraftstoffRepository } from "./repository.js";
import { distanzRepository } from "../einsatzsteuerung/repository.js";
import { unterkunftRepository } from "../unterkunft/repository.js";

import { nahe } from "./schaetzNahe.js"; export { nahe };   // T40 e5 : déplacé (pur), partagé avec l'edge

//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)
//   ↳ déplacé vers ./schaetzNahe.js (T40 e5)

export function schaetzQuellen(heuteIsoTag) {
  let sd = null;
  const stamm = async () => (sd ||= normSd(await stammdatenLesen()));
  let lt = null;
  const leitstand = async () => (lt ||= await kraftstoffRepository.leitstand());
  return {
    weeks: async () => {
      const idx = await planungRepository.listWeeks();
      if (idx == null) throw new Error("plan:index nicht lesbar");
      return (await wochenLesen(nahe(idx, heuteIsoTag), { werfen: true })).filter(Boolean);
    },
    mitarbeiter: async () => (await stamm()).mitarbeiter,
    preisEurL: async () => +((await stamm()) || {}).preis || null,
    anfragen: async () => (await leitstand()).anfragen,
    regeln: () => kraftstoffRepository.verbrauchRegeln(),
    fahrzeuge: () => kraftstoffRepository.fahrzeuge(),
    matrix: () => distanzRepository.lesen(),
    unterkuenfte: () => unterkunftRepository.liste(),
  };
}
