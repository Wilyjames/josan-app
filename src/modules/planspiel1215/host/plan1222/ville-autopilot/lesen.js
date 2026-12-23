// ============================================================
//  PLANSPIEL 1222 · K7 — ce que l'autopilote lit EN PLUS du moteur (../motor/lesen.js), par les portes existantes, sans écriture :
//   · faelle : v2_selbst_faelle(28), les cas distincts par domaine (la lecture de l'écran « Selbstständigkeit ») ;
//   · regler : zwilling_regler_lesen → verlauf, les derniers changements de niveau (repris de la ville s'ils sont déjà lus).
//   · seite  : zwilling_selbststaendigkeit_lesen, le niveau de chaque Bereich (1 = angehalten).
//   · seit   : zwilling_autonomie_seit_lesen, ce qui a été mesuré depuis le dernier changement de chaque action, et les actions suspendues ;
//              { fehlt: true } = le serveur ne l'a pas encore (alors rien ne peut être suspendu).
//  Leitung seulement ; chaque lecture peut tomber seule : null = « nicht gelesen ».
//  ÉCRITURE : deux gestes existants, au clic : « autonomie » (zwilling_autonomie_setzen) et « selbst » (zwilling_selbststaendigkeit_setzen :
//  un Bereich à 1 = angehalten, null = wie für alle Bereiche).
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { reglerPorten } from "../../../../zwillingRegler/etape7/stand.js";
import { faellePorten } from "../../../../v2/ansicht/selbst/porten.js";
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";
import { ja, neinText } from "../../../gesten/autonomie.js";
import { selbstPorten } from "../../../../zwillingRegler/selbst/selbst.js";
import { ja as selbstJa, neinText as selbstNein } from "../../../gesten/selbst.js";
import { TAGE } from "./spuren.js";
import { ganz } from "../motor/_form.js";

async function rpc(name, args) {
  const { supabase } = await import("../../../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
/** La fonction n'est pas (encore) posée sur ce serveur. */
export const fehltNoch = (e) => !!e && (e.code === "PGRST202" || e.code === "42883");
export const AUTOPILOT_LESER = Object.freeze({ faelle: () => faellePorten(rpc).faelle(TAGE), regler: () => reglerPorten().lesen(), seite: () => selbstPorten().lesen(),
  // clé zwilling:aussetzen_1222 éteinte : rien n'est demandé (la fonction n'est peut-être pas posée) ; ce qui fut suspendu se lit encore dans le journal du Regler
  seit: () => schalterAn("zwilling:aussetzen_1222") !== true ? Promise.resolve({ fehlt: true }) : rpc("zwilling_autonomie_seit_lesen").then((x) => x, (e) => { if (fehltNoch(e)) return { fehlt: true }; throw e; }) });
const sicher = (f) => Promise.resolve().then(f).then((r) => (r == null || r.fehler ? null : r), () => null);

export async function autopilotLesen({ profil = "", schon = null, leser = AUTOPILOT_LESER, leitung = rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) } = {}) {
  if (!leitung) return { faelle: null, regler: null, seite: null, seit: null };
  const [faelle, regler, seite, seit] = await Promise.all([sicher(leser.faelle), (schon && schon.regler) || sicher(leser.regler), sicher(leser.seite), sicher(leser.seit)]);
  return { faelle, regler, seite, seit };
}

/** La même trace dans le Verlauf de l'app que les autres changements de niveau ; le journal du serveur la garde de toute façon. */
async function spur(id, r, grund) {
  try { const { logEreignis, verlaufAkteur } = await import("../../../../../lib/verlauf.js"), a = verlaufAkteur(); await logEreignis({ domaene: "system", aktion: "zwilling_autonomie", akteur: (a && a.name) || "", rolle: (a && a.drole) || "", ref: id, vorher: { stufe: r.vorher }, nachher: { stufe: r.stufe }, grund: grund || null }); } catch { /* journal du serveur : zwilling_regler_verlauf */ }
}
/** Pose un niveau par le geste existant (stufe null : l'action suit de nouveau son Bereich) ; → { ok, text, vorher }. Le serveur juge (droit, limite, historique). */
export async function stufeSetzen({ id, stufe, grund }, { profil, darf, porten = null } = {}) {
  const P = porten || reglerPorten();
  if (stufe === null) {
    if (darf !== true) return { ok: false, text: "Die Stufe stellt nur die Geschäftsführung ein." };
    try { const r = await (porten ? porten.folgtBereich({ id, grund }) : rpc("zwilling_autonomie_folgt_bereich", { p_id: id, p_grund: grund || null })); if (!porten) await spur(id, r, grund); return { ok: true, vorher: r.vorher, stufe: ganz(r.stufe) }; }
    catch (e) { return { ok: false, text: fehltNoch(e) ? "Der Server kann das noch nicht. Die Stufe bleibt einzeln eingestellt." : neinText(e) }; }
  }
  const r = await ja({ id, stufe }, { profil, rechte: { autonomieDarf: darf === true }, porten: { autonomieSetzen: (e) => P.autonomieSetzen({ ...e, grund }) } });
  return r && !r.fehler ? { ok: true, vorher: r.vorher } : { ok: false, text: neinText(r) };
}

/** Arrêter ou rendre un Bereich ; stufe 1 = angehalten, null = comme partout. Lohn et Geld : jamais d'ici. */
export async function bereichSetzen({ bereich, stufe }, { profil, darf, porten = null } = {}) {
  if (bereich === "geld" || bereich === "lohn") return { ok: false, text: "Diese Stufen bleiben, wie sie sind." };
  const r = await selbstJa({ bereich, stufe }, { profil, rechte: { selbstDarf: darf === true }, porten: porten || selbstPorten() });
  return r && !r.fehler ? { ok: true, vorher: Number.isInteger(r.vorher) ? r.vorher : null } : { ok: false, text: selbstNein(r) };
}
