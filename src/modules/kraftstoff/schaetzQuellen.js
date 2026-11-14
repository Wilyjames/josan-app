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

const TAG = 86400000;

/** Les tags de l'index dont la semaine finit entre heute−21 j et heute+7 j (un tag illisible est gardé). */
export function nahe(idx, heuteIsoTag) {
  const h = Date.parse(`${heuteIsoTag}T12:00:00Z`);
  const vu = new Set(), aus = [];
  for (const t of idx || []) {
    if (vu.has(t)) continue;
    vu.add(t);
    const e = tagEnde(t);
    if (!e || (e.getTime() >= h - 21 * TAG && e.getTime() <= h + 7 * TAG)) aus.push(t);
  }
  return aus;
}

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
