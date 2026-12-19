// ============================================================
//  ROUGES · 19.12.2026 — app-pruefung ④ « chaque ligne réglable : Probe → phrase de la Probe » (clé fix:planspiel_probe_fest_1219, AUS).
//  Relevé PLANSPIEL-3 (prod 3da90656fb, 1440, org.sinne) : 4 lignes de l'onglet « Einstellen » s'ouvraient comme réglables
//  (stand « geste ») sans aucune valeur à choisir → « Probe » restait grise :
//    · netz.signal.abwesenheit_offen.zuordnung, netz.signal.monat_nicht_abschliessbar.zuordnung : le catalogue (planspiel.gen.js)
//      dit zu: true, opt: [], règle « Lohn bleibt immer bei dir: grau … nie simuliert » — des signaux de la paie dont la clé
//      ne contient pas « lohn » (LOHN_RE ne les attrape pas) ;
//    · netz.signal.kanal.eskalation_laeutet_immer, netz.signal.einmal : art « sperre » (règle fixe, aucun réglage).
//  Le même catalogue les tient déjà pour fermés ailleurs (app-pruefen.mjs, mode non-O5 : s.art === "sperre" || s.zu → fest).
//  Règle : une ligne « netz.signal.* » fermée au catalogue (zu: true ou art « sperre ») est GRISE (Schloss, non cliquable) :
//  la paie avec la phrase de la paie, la règle fixe avec « Feste Regel ». Aucune autre ligne n'est touchée.
//  AUS (ou clé illisible) : null → gesteFuer décide comme avant, à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const FIX_PLANSPIEL_PROBE_FEST_SCHALTER = "fix:planspiel_probe_fest_1219";
export const FEST_GRAU = Object.freeze({ id: "fest", name: "Feste Regel", satz: "Feste Regel: hier nicht einstellbar." });
export const LOHN_SIGNAL_GRAU = Object.freeze({ id: "lohn", name: "Lohn", satz: "Lohn stellst du im Lohnbereich ein, nicht hier." });

const an = (f) => { try { return f(FIX_PLANSPIEL_PROBE_FEST_SCHALTER) === true; } catch { return false; } };
const schluessel = (e) => String((e && (e.key ?? e.k)) || "");
const istLohnRegel = (e) => (Array.isArray(e.reg) ? e.reg : Array.isArray(e.regeln) ? e.regeln : []).some((r) => /\bLohn\b/.test(String(r || "")));

/** { grau } pour une ligne « netz.signal.* » fermée au catalogue (zu: true ou art « sperre ») ; sinon null (→ gesteFuer). */
export function festGeste(roh, key, { schalter = schalterAn } = {}) {
  if (!/^netz\.signal\./.test(String(key || "")) || !an(schalter)) return null;
  const e = (Array.isArray(roh) ? roh : []).find((x) => x && typeof x === "object" && schluessel(x) === key);
  if (!e || !(e.zu === true || e.art === "sperre")) return null;
  return { grau: istLohnRegel(e) ? LOHN_SIGNAL_GRAU : FEST_GRAU };
}
