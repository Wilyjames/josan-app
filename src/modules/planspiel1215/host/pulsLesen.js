// ============================================================
//  JUMEAU LIVE 1218 · E2 — la relecture CIBLÉE que le pouls (host/puls.js) demande à la ville (clé planspiel:jumeau_live_1218).
//  Posée sur PL_APP.pulsRelesen par appDaten.jsx, clé AN seulement (AUS : rien de ce fichier ne tourne).
//  Une liste de sonnettes → lesen/klingel.js dit quelles lectures (LESER de host/quellen.js) sont touchées → on relit CELLES-LÀ,
//  par les mêmes portes qu'à l'ouverture (aucune fonction serveur neuve, aucune écriture) ; les autres lectures gardent leur
//  dernière valeur. Une lecture qui tombe garde sa dernière valeur datée (CV:818, CV:953), jamais « null » par-dessus.
//  Droits changés (② rechte) : tout est relu, comme après un « Ja » (la ville se referme sur ce qui n'est plus permis, CV:1254).
//  Puis la ville recalcule ce qui en dépend (appDatenLaden sur les lectures fusionnées) et se repeint (neuMalen) : les faits
//  observés entre deux lectures des dossiers s'animent comme aujourd'hui, un par fait réel (8 au plus).
//  Rend true si quelque chose a été relu, false sinon (le « Stand » du bandeau ne bouge alors pas).
// ============================================================
import { lesenKlingel } from "../lesen/klingel.js";

const brauchbar = (r) => r != null && !(typeof r === "object" && r.fehler);
/**
 * @param app        PL_APP (porte _q, _profil, _heute)
 * @param leser      host/quellen.js LESER
 * @param voll       () => Promise : la relecture complète d'aujourd'hui (nachher)
 * @param teil       (quellen) => Promise : appDatenLaden sur des lectures déjà là (recalcul + repeinture, aucune lecture de plus)
 */
export function pulsRelesenBauen({ app, leser, voll, teil }) {
  return async (klingeln) => {
    const profil = app._profil, heute = app._heute;
    const k = lesenKlingel({ klingeln }, { profil, heute });
    if (k.alles) { await voll(); return true; }
    const namen = k.leser.filter((n) => typeof leser[n] === "function");
    const autopilot = k.leser.includes("autopilotStufen");
    if (!namen.length && !autopilot) return false;
    const frisch = {};
    await Promise.all(namen.map(async (n) => {
      try { const r = await leser[n]({ profil, heute }); if (brauchbar(r)) frisch[n] = r; } catch { /* lecture tombée : la dernière valeur reste */ }
    }));
    if (!Object.keys(frisch).length && !autopilot) return false;   // rien de neuf n'a pu être lu : le « Stand » ne bouge pas
    const basis = app._q || {};
    await teil({ ...basis, ...frisch, _teil: new Set(autopilot ? [...namen, "autopilotStufen"] : namen) });
    return true;
  };
}
