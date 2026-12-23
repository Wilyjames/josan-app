// ============================================================
//  PLANSPIEL 1222 · K7 — ce que l'autopilote lit EN PLUS du moteur (../motor/lesen.js), par les portes existantes, sans écriture :
//   · faelle : v2_selbst_faelle(28), les cas distincts par domaine (la lecture de l'écran « Selbstständigkeit ») ;
//   · regler : zwilling_regler_lesen → verlauf, les derniers changements de niveau (repris de la ville s'ils sont déjà lus).
//   · seite  : zwilling_selbststaendigkeit_lesen, le niveau de chaque Bereich (1 = angehalten).
//  Leitung seulement ; chaque lecture peut tomber seule : null = « nicht gelesen ».
//  ÉCRITURE : deux gestes existants, au clic : « autonomie » (zwilling_autonomie_setzen) et « selbst » (zwilling_selbststaendigkeit_setzen :
//  un Bereich à 1 = angehalten, null = wie für alle Bereiche).
// ============================================================
import { reglerPorten } from "../../../../zwillingRegler/etape7/stand.js";
import { faellePorten } from "../../../../v2/ansicht/selbst/porten.js";
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { lesenDarf } from "../../../../../lib/planspielRecht1223.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";
import { ja, neinText } from "../../../gesten/autonomie.js";
import { selbstPorten } from "../../../../zwillingRegler/selbst/selbst.js";
import { ja as selbstJa, neinText as selbstNein } from "../../../gesten/selbst.js";
import { TAGE } from "./spuren.js";

async function rpc(name, args) {
  const { supabase } = await import("../../../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
export const AUTOPILOT_LESER = Object.freeze({ faelle: () => faellePorten(rpc).faelle(TAGE), regler: () => reglerPorten().lesen(), seite: () => selbstPorten().lesen() });
const sicher = (f) => Promise.resolve().then(f).then((r) => (r == null || r.fehler ? null : r), () => null);

export async function autopilotLesen({ profil = "", schon = null, leser = AUTOPILOT_LESER, leitung = lesenDarf(rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG)) } = {}) {
  if (!leitung) return { faelle: null, regler: null, seite: null };
  const [faelle, regler, seite] = await Promise.all([sicher(leser.faelle), (schon && schon.regler) || sicher(leser.regler), sicher(leser.seite)]);
  return { faelle, regler, seite };
}

/** Pose un niveau par le geste existant ; → { ok, text, vorher }. Le serveur juge (droit, limite, historique). */
export async function stufeSetzen({ id, stufe, grund }, { profil, darf, porten = null } = {}) {
  const P = porten || reglerPorten();
  const r = await ja({ id, stufe }, { profil, rechte: { autonomieDarf: darf === true }, porten: { autonomieSetzen: (e) => P.autonomieSetzen({ ...e, grund }) } });
  return r && !r.fehler ? { ok: true, vorher: r.vorher } : { ok: false, text: neinText(r) };
}

/** Arrêter ou rendre un Bereich ; stufe 1 = angehalten, null = comme partout. Lohn et Geld : jamais d'ici. */
export async function bereichSetzen({ bereich, stufe }, { profil, darf, porten = null } = {}) {
  if (bereich === "geld" || bereich === "lohn") return { ok: false, text: "Diese Stufen bleiben, wie sie sind." };
  const r = await selbstJa({ bereich, stufe }, { profil, rechte: { selbstDarf: darf === true }, porten: porten || selbstPorten() });
  return r && !r.fehler ? { ok: true, vorher: Number.isInteger(r.vorher) ? r.vorher : null } : { ok: false, text: selbstNein(r) };
}
