// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi · faelle.js — un cas par son adresse (10.1) et ce qui a changé depuis la simulation (10.7).
//  Le lien est celui de la V2 (`?v2fall=`, v2/ansicht/warum) : même cas, même version, mêmes mots pour ce qui a changé ; un cas
//  que le profil ne voit pas ne rend aucun libellé. Les différences depuis la simulation viennent de anschluss/seitSimulation.js.
//  Rien n'est écrit ; l'adresse perd le paramètre une fois le cas ouvert.
// ============================================================
import { stadtFallVergessen } from "./fallZiel.js";
import { modiNetzAn } from "./tor.js";

const MODULE = () => Promise.all([import("../../../../v2/ansicht/warum/adresse.js"), import("../../../../v2/ansicht/warum/modell.js"), import("../../../../v2/anschluss/lageTor.js"), import("../../../../v2/anschluss/sicht.js"), import("../../../../v2/anschluss/appStand.js")]);
export const NICHT_SICHTBAR = "Diesen Fall gibt es im Plan nicht mehr, oder er ist für dich nicht sichtbar.";
const gleich = (v, d) => v.baustelle === d.baustelle && !!v.segment && v.segment.von === d.beginn;

/** L'adresse porte-t-elle un cas ? (sans charger la V2) */
export const hatFall = (suche) => /[?&]v2fall=/.test(String(suche || ""));
export const fallIn = (suche) => new URLSearchParams(String(suche || "")).get("v2fall");

/** Le lien lu → { auswahl, hinweis } : le service de la ville, et en mots s'il est inchangé ou ce qui a changé. */
export function fallFinden(geoeffnet, dienste) {
  const v = geoeffnet.v, d = v ? dienste.find((x) => gleich(v, x)) : null;
  if (!d) return { auswahl: null, hinweis: { text: NICHT_SICHTBAR, zeilen: [] } };
  return { auswahl: d.id, vorbei: d.vorbei, hinweis: geoeffnet.status === "aktuell" ? { text: "Aus einem Link geöffnet: seitdem unverändert.", zeilen: [] } : { text: "Aus einem Link geöffnet. Du siehst den aktuellen Stand; seitdem geändert:", zeilen: geoeffnet.aenderungen.map((x) => x.replace(/^Verdikt:/, "Zustand:")) } };
}
/** null tant que le Wochenplan n'est pas là : la ville réessaie à la lecture suivante. */
export async function fallOeffnen(suche, dienste, heute, { module = MODULE } = {}) {
  const [A, W, L, S, P] = await module(), l = A.fallAusSuche(suche), stand = P.appStand();
  if (!l) return { auswahl: null, hinweis: { text: NICHT_SICHTBAR, zeilen: [] } };
  if (!stand) return null;
  const r = fallFinden(W.fallOeffnen(l, (L.v2LageFuerLeser(stand, { heute, leser: S.aktuellerLeser() }) || {}).verdikte || []), dienste);
  stadtFallVergessen(); return { ...r, link: fallIn(suche) };
}
/** L'adresse d'un service (`?ort=` : la seule forme que la coque ouvre à froid, lib/navigation/adresse.js) de la ville, ou "" (aucun cas V2 visible pour lui). */
export async function fallAdresse(d, heute, { module = MODULE, ort = window.location } = {}) {
  const [A, W, L, S, P] = await module(), stand = P.appStand(); if (!stand) return "";
  const v = ((L.v2LageFuerLeser(stand, { heute, leser: S.aktuellerLeser() }) || {}).verdikte || []).find((x) => gleich(x, d)), l = v ? W.fallLink(v) : "";
  return l ? `${ort.origin}/?ort=${encodeURIComponent("/mein_zwilling")}&${A.FALL_PARAM}=${encodeURIComponent(l)}${modiNetzAn() ? "&stadt=1" : ""}` : "";
}

const SIM = () => Promise.all([import("../../../../v2/anschluss/seitSimulation.js"), import("../../../../v2/anschluss/sicht.js"), import("../../../../v2/anschluss/appStand.js")]);
let BASIS = null;
/** Le premier état vu dans « Szenarien » est le point de la simulation ; `neu` : l'état de maintenant devient ce point. */
export async function simulationLesen(heute, { neu = false, module = SIM } = {}) {
  const [M, S, P] = await module(), stand = P.appStand(), L = S.aktuellerLeser();
  if (!stand || !L || !L.darf || !L.darf.plan) return null;
  if (!BASIS || neu) { BASIS = stand; return null; }
  const r = M.seitSimulation(BASIS, stand, { heute });
  return !r || r.gleich ? null : r;
}
