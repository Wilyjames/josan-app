// ============================================================
//  VITESSE 4 · V2-MZ (ordre du Chef : « écrans du jumeau ultra rapides au démarrage ») — clé perf:mz_schnell_1218.
//  À l'ouverture de « Mein digitaler Zwilling », la MÊME lecture serveur tagesbericht_mein_zwilling_lesen partait 2 à 3
//  fois en même temps : l'écran (MeinZwilling.jsx, épinglé), le bloc V2 (v2/ansicht/mz/host.jsx) et la ville du
//  Planspiel (planspiel1215/host/quellen.js) — tous par tagesberichtRepository.meinZwillingLesen().
//  AN : un appel EN VOL est partagé — ceux qui arrivent pendant qu'il court reçoivent sa réponse (chacun sa COPIE : aucun
//  ne voit ce qu'un autre modifie). Rien n'est gardé après la réponse : l'appel suivant relit le serveur (« Erneut
//  prüfen » relit vraiment). Jamais d'une session à l'autre : la personne connectée fait partie de la clé.
//  AUS (défaut) / carte illisible / toute autre valeur : l'appel d'hier, tel quel.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";

export const MZ_SCHNELL_SCHALTER = "perf:mz_schnell_1218";
export const mzSchnellAn = () => { try { return schalterAn(MZ_SCHNELL_SCHALTER) === true; } catch { return false; } };

const imFlug = new Map();   // personne → promesse en cours
const kopie = (r) => { try { return r && typeof r === "object" && typeof structuredClone === "function" ? structuredClone(r) : r; } catch { return r; } };
const wer = () => { try { return JSON.stringify(verlaufAkteur() ?? null); } catch { return "?"; } };

/** `rufen` : l'appel d'hier (rend une promesse). AUS : `rufen()` tel quel. AN : partagé tant qu'il est en vol. */
export function mzGeteilt(rufen, an = mzSchnellAn) {
  if (!an()) return rufen();
  const k = wer();
  let p = imFlug.get(k);
  if (!p) {
    p = Promise.resolve().then(rufen);
    imFlug.set(k, p);
    const weg = () => { if (imFlug.get(k) === p) imFlug.delete(k); };
    p.then(weg, weg);
  }
  return p.then(kopie);
}

/** Bancs seulement. */
export const _mzGeteiltLeeren = () => imFlug.clear();
