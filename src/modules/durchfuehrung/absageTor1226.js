// ============================================================
//  26.12.2026 · JUMEAU-2 — UNE ABSAGE VIVANTE NE DEVIENT PAS « DURCHGEFÜHRT » EN SILENCE.
//
//  La porte du constat (`durchfuehrungRepository.setzen`, `alleDurchgefuehrt`) ne lisait pas la réponse de la
//  personne : un oui en lot écrivait « durchgeführt » sur une Schicht qu'elle avait refusée.
//   · un par un : la porte refuse et le dit ; l'écran demande « War doch da? », et le oui repasse avec `trotzAbsage` ;
//   · en lot : la Schicht refusée reste ouverte et elle est rendue dans `abgesagt`, l'écran la nomme.
//  La Zusage est lue comme partout (`wochenStatus` : un vieux « nein » sur un plan changé n'est plus une Absage).
//  La paie ne bouge pas : une Schicht refusée n'est payée qu'une fois la Absage corrigée. Semaine illisible : la
//  porte ne juge pas (la paie, elle, attend la confirmation).
//
//  Clé `durchfuehrung:absage_bleibt_1226`, AUS par défaut. Fiche : docs/schalter/durchfuehrung-absage-bleibt-1226.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { gleicherName } from "../../lib/format.js";
import { frage } from "../../lib/frage.js";
import { tt } from "../../i18n.js";
import { dsKey } from "./logic.js";

export const ABSAGE_BLEIBT_SCHALTER = "durchfuehrung:absage_bleibt_1226";
const forciert = new Map();
export function absageBleibtAn() {
  if (forciert.has(ABSAGE_BLEIBT_SCHALTER)) return forciert.get(ABSAGE_BLEIBT_SCHALTER);
  try { return schalterAn(ABSAGE_BLEIBT_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function absageBleibtSetzen(an) { if (an == null) forciert.delete(ABSAGE_BLEIBT_SCHALTER); else forciert.set(ABSAGE_BLEIBT_SCHALTER, !!an); }

export const ABGESAGT_TEXT = "Diese Person hat die Schicht abgesagt. Es wurde nichts eingetragen.";
export const HAT_ABGESAGT_OFFEN = "Hat abgesagt, bleibt offen";

/** (name, schichtKey) => bool pour la semaine `tag` ; null = rien à juger (clé éteinte ou semaine illisible). */
export async function absagenDerWoche(tag) {
  if (!absageBleibtAn() || !tag) return null;
  try {
    const [{ planWocheLesen }, { bestaetigungRepository }, { wochenStatus }, { weekEinsaetze }] = await Promise.all([
      import("../bestaetigung/planTor.js"), import("../bestaetigung/repository.js"), import("../bestaetigung/logic.js"), import("../../lib/woche.js")]);
    const [week, d] = await Promise.all([planWocheLesen(tag), bestaetigungRepository.list(tag)]);
    if (!week) return null;
    const st = wochenStatus(week, d.conf, d.conf2), nein = weekEinsaetze(week).filter((e) => (st.get(e.id) || {}).st === "abgelehnt");
    return (name, schichtKey) => nein.some((e) => dsKey(e) === schichtKey && gleicherName(e.name, name));
  } catch (e) { console.warn("[durchfuehrung] Absage", e); return null; }
}

/** La porte d'une seule Schicht : lève quand la personne a dit non. `absage: true` sur l'erreur = l'écran peut demander. */
export async function absageTor({ tag, name, schichtKey }) {
  const hat = await absagenDerWoche(tag);
  if (hat && hat(name, schichtKey)) throw Object.assign(new Error(tt(ABGESAGT_TEXT)), { absage: true });
}

/** L'écran : fait le geste ; si la porte répond « a refusé », demande une fois et le refait en le disant.
 *  `schon` : l'écran connaît déjà le refus, la question vient tout de suite, sans attendre la porte.
 *  Rend `{ nein: true }` quand on a répondu non : rien n'est écrit. */
export async function mitAbsageFrage(text, tun, frageFn = frage, schon = false) {
  try { if (schon) throw Object.assign(new Error(ABGESAGT_TEXT), { absage: true }); return await tun({}); } catch (e) {
    if (!e || e.absage !== true) throw e;
    const a = await frageFn({ titel: tt("Hat abgesagt. War doch da?"), text, gefahr: false, okLabel: tt("War doch da"),
      details: tt("Die Schicht wird als durchgeführt eingetragen. Der Lohn zählt erst, wenn die Absage korrigiert ist.") });
    if (!a || a.ok === false) return { nein: true };
    return tun({ trotzAbsage: true });
  }
}

/** « Hat abgesagt, bleibt offen: Alba (Mo 21.12.) » ou "" ; sert à la boîte et au message. */
export const abgesagtSatz = (l) => (l && l.length ? `${tt(HAT_ABGESAGT_OFFEN)}: ${[...new Set(l.map((z) => z.name))].join(", ")}` : "");
