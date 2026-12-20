// ============================================================
//  V2 · ANSICHT · zeitluecken1220/variante.js (compte 3, lot 5 n°105, 20.12.2026) — concept §13.6 « Après reprise : la variante
//  d'origine est gardée et une variante recalculée dit les postes touchés ». `varianteNeuBerechnen` (zeit/zeitachse.js) existait sans
//  appelant ; anschluss/neuberechnen.js#varianteNachReprise l'appelle, ce module le monte dans l'écran Zeit.
//  Clé concept:v2_variante_neu_1220 (AUS) ET concept:v2_echte_daten_1217 : sinon l'écran Zeit rend ce qu'il rendait hier, à l'octet.
//  SOURCE RÉELLE : la semaine montrée que le relais du Wochenplan a déjà déposée (anschluss/appStand.js : weeks, week, heure de dépôt).
//  Aucune lecture réseau, aucune écriture, aucune migration.
//  LA VARIANTE D'ORIGINE = la première lecture de cette semaine vue dans la SESSION (mémoire du module, alimentée par un effet, jamais
//  pendant le rendu) ; rien n'est persisté. Une nouvelle version déposée → la variante recalculée, à côté de l'originale.
//  À l'écran : des COMPTES et des dates TT.MM.JJJJ hh:mm (Berlin) seulement — aucun nom, aucun lieu, aucun id, aucun montant.
//  PUR (sauf la mémoire de session).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { wocheWaehlen } from "../../anschluss/echt.js";
import { postenAusWoche, varianteNachReprise } from "../../anschluss/neuberechnen.js";
import { fingerabdruck } from "../../anschluss/fingerabdruck.js";
import { datumText, datumUhr } from "../../anschluss/quellenZeitVoll.js";

export const V2_VARIANTE_NEU_SCHALTER = "concept:v2_variante_neu_1220";
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict (toute erreur → AUS). */
export const varianteNeuAn = () => { try { return schalterAn(V2_VARIANTE_NEU_SCHALTER) === true && v2EchteDatenAn(); } catch { return false; } };

// -- la mémoire de la SESSION : { [lundi]: { version, zeitpunkt, posten } } ------------------------------------------------
let ERSTE = Object.freeze({});
export const ersteVarianten = () => ERSTE;
export function _varianteLeeren() { ERSTE = Object.freeze({}); }
/** Note la variante d'origine d'une semaine (la première vue seulement). */
export function varianteMerken(montag, v) {
  if (!montag || !v || ERSTE[montag]) return false;
  ERSTE = Object.freeze({ ...ERSTE, [montag]: Object.freeze({ ...v }) });
  return true;
}

const stand = (z) => (Number.isInteger(z) ? `Stand ${datumUhr(z)}` : "Lesezeit nicht gemessen");
const posten = (n) => `${n} Posten`;

/**
 * @param o { stand (appStand), L (lecteur), zeiten (appStandZeiten), heute, erste (mémoire ; défaut : la session) }
 * @returns null | { von, aktuell: { version, zeitpunkt, posten }, merken: bool, zeilen: [texte], neuBerechnet, betroffen }
 */
export function varianteModell({ stand: st = null, L = null, zeiten = {}, heute = "", erste = ERSTE } = {}) {
  if (L && L.darf && L.darf.plan === false) return { von: null, aktuell: null, merken: false, neuBerechnet: false, betroffen: null, zeilen: ["Variante: kein Zugriff"] };
  const w = wocheWaehlen(st, heute);
  if (!w.von || !w.week) return { von: null, aktuell: null, merken: false, neuBerechnet: false, betroffen: null, zeilen: ["Variante: nicht gelesen · keine Woche gezeigt"] };
  const p = postenAusWoche(w.week);
  if (!p) return { von: w.von, aktuell: null, merken: false, neuBerechnet: false, betroffen: null, zeilen: [`Variante Woche ab ${datumText(w.von)}: nicht gelesen`] };
  const aktuell = { version: fingerabdruck(p), zeitpunkt: Number.isInteger(zeiten && zeiten.weeks) ? zeiten.weeks : null, posten: p };
  const alt = (erste && erste[w.von]) || null;
  const kopf = `Woche ab ${datumText(w.von)}`;
  if (!alt) return { von: w.von, aktuell, merken: true, neuBerechnet: false, betroffen: null,
    zeilen: [`Ursprüngliche Variante · ${kopf} · ${stand(aktuell.zeitpunkt)} · ${posten(p.length)}`, "Seit dieser Lesung keine neue Version des Wochenplans"] };
  const r = varianteNachReprise(alt, aktuell);
  if (!r || !r.neuBerechnet) return { von: w.von, aktuell, merken: false, neuBerechnet: false, betroffen: 0,
    zeilen: [`Ursprüngliche Variante · ${kopf} · ${stand(alt.zeitpunkt)} · ${posten(alt.posten.length)}`, "Seit dieser Lesung keine neue Version des Wochenplans"] };
  const teile = [r.geaendert ? `${r.geaendert} geändert` : "", r.entfallen ? `${r.entfallen} entfallen` : "", r.hinzu ? `${r.hinzu} neu` : ""].filter(Boolean).join(", ");
  return { von: w.von, aktuell, merken: false, neuBerechnet: true, betroffen: r.betroffen,
    zeilen: [
      `Ursprüngliche Variante (bleibt erhalten) · ${kopf} · ${stand(r.original.zeitpunkt)} · ${posten(r.original.posten)}`,
      `Neu berechnete Variante · ${stand(r.neu.zeitpunkt)} · ${posten(r.neu.posten)}`,
      r.betroffen ? `Betroffene Posten: ${r.betroffen}${teile ? ` (${teile})` : ""}` : "Neue Version des Wochenplans, kein Posten betroffen",
    ] };
}
