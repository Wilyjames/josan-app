// ============================================================
//  T5 · LES LECTURES du compte rendu : les DEUX portes que la ville emploie déjà (plan1222/motor/lesen.js, MOTOR_LESER),
//  avec les mêmes arguments, donc les mêmes nombres. Aucune fonction serveur neuve, aucune écriture.
//   · netzVerlauf : la Leitung seulement (le serveur le refuse aux autres) ;  · auftraege : le Büro, clé de l'exécuteur AN.
//  Une porte qui tombe = « nicht gelesen », jamais 0.
// ============================================================
import { MOTOR_LESER } from "../planspiel1215/host/plan1222/motor/lesen.js";
import { PLANSPIEL_LEITUNG } from "../planspiel1215/host/schalter.js";
import { rechtOderListe1219 } from "../../lib/rollenRecht1219.js";
import { berichtVon } from "./bericht.js";
import { ablaufName } from "../planspielFassung/direkt/ablaufNamen.js";   // 24.12. : les mêmes phrases qu'à l'écran « Abläufe », jamais les titres du code

const sicher = (f) => Promise.resolve().then(f).then((r) => (r == null || r.fehler ? null : r), () => null);

export async function berichtLesen({ profil = "", jetzt = Date.now(), leser = MOTOR_LESER, leitung = rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) } = {}) {
  const [V, A] = await Promise.all([leitung ? sicher(leser.netzVerlauf) : null, sicher(leser.auftraege)]);
  return berichtVon({ netzVerlauf: V, netzRecht: !!leitung, auftraege: Array.isArray(A) ? A : null }, { jetzt, name: ablaufName });
}
