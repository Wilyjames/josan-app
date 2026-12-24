// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — JUSQU'À QUAND ON PEUT ENCORE DIRE NON (l'Einspruch d'un pas annoncé). Aucun écran.
//  Le compte rendu (zwillingBericht/bericht.js) écrit la fin de la Frist en lettres, sans son jour : « 21:45 Uhr » pour demain, lu à 21:46, se lit
//  comme une heure passée. La carte a besoin de l'INSTANT. Les mêmes lignes (une seule lecture, celle du compte rendu), la même fonction de
//  traces (ville-autopilot/spuren.js#spurenVon), le même choix et le même ordre que son groupe « Angekündigt » : un champ de plus, aucun
//  second calcul, aucune lecture de plus.
// ============================================================
import { MOTOR_LESER } from "../../planspiel1215/host/plan1222/motor/lesen.js";
import { spurenVon } from "../../planspiel1215/host/plan1222/ville-autopilot/spuren.js";
import { wannWort } from "./quellen.js";

/** Le lecteur du compte rendu, qui retient ce qu'il a lu. `fristen(jetzt)` : une valeur par pas annoncé, en millisecondes ; pas lue : null. */
export function leserMitFristen(leser = MOTOR_LESER) {
  const q = {}, merken = (k) => async () => { q[k] = await leser[k](); return q[k]; };
  return {
    leser: { netzVerlauf: merken("netzVerlauf"), auftraege: merken("auftraege") },
    fristen: (jetzt) => (spurenVon(q, { jetzt }).spuren || []).filter((s) => s.art === "wartet" && !s.vorbei).map((s) => s.bis ?? null),
  };
}

/** Le compte rendu, ses pas annoncés avec le jour de leur Frist (« morgen, 21:45 Uhr ») : la feuille qui s'ouvre sous la carte dit la même heure qu'elle. */
export const mitTag = (roh, fristen, jetzt) => (roh && Array.isArray(roh.angekuendigt) && roh.angekuendigt.length === fristen.length
  ? { ...roh, angekuendigt: roh.angekuendigt.map((z, i) => (fristen[i] === null ? z : { ...z, bis: wannWort(fristen[i], jetzt) })) } : roh);

/** La première Frist qui finira : passé cet instant, ce qui a été lu n'est plus vrai (smartStand.js relit). Aucune : null. */
export const ersteFrist = (fristen) => { const l = (Array.isArray(fristen) ? fristen : []).filter((t) => Number.isFinite(t)); return l.length ? Math.min(...l) : null; };
