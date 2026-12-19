// ============================================================
//  ROUGES · 19.12.2026 — app-pruefung ④ « chaque ligne réglable : Probe → phrase de la Probe » (clé fix:planspiel_probe_fest_1219, AUS).
//  Relevé PLANSPIEL-3 (prod 3da90656fb, 1440, org.sinne) : 4 lignes de l'onglet « Einstellen » s'ouvraient comme réglables
//  (stand « geste ») sans aucune valeur à choisir → « Probe » restait grise :
//    · netz.signal.abwesenheit_offen.zuordnung, netz.signal.monat_nicht_abschliessbar.zuordnung : le catalogue (planspiel.gen.js)
//      dit zu: true, opt: [], règle « Lohn bleibt immer bei dir: grau … nie simuliert » — des signaux de la paie dont la clé
//      ne contient pas « lohn » (LOHN_RE ne les attrape pas) ;
//    · netz.signal.kanal.eskalation_laeutet_immer, netz.signal.einmal : art « sperre » (règle fixe, aucun réglage).
//  Le même catalogue les tient déjà pour fermés ailleurs (app-pruefen.mjs, mode non-O5 : s.art === "sperre" || s.zu → fest).
//  Passe app-pruefen 1440 (clé AN, prod 0cfa530676) : même défaut sur org.haende — autonomie.grenze.geld/sonst/stufe5,
//  autonomie.verlauf.stufe3/stufe4, autonomie.garde_fous (art « sperre », « Kein Regler: die Grenze ist im Server fest »).
//  Sur TOUT le catalogue de la prod, les lignes ouvertes comme réglables alors que le catalogue les ferme sont exactement 11 :
//  ces 4 netz.signal.*, ces 6 autonomie.* et autonomie.netz_skala (banc ③).
//  Règle : une ligne fermée au catalogue (zu: true ou art « sperre ») est GRISE (Schloss, non cliquable) : la règle fixe
//  (sperre) avec « Feste Regel », un signal de la paie (zu: true, règle « Lohn ») avec la phrase de la paie.
//  Seule une ligne que l'onglet ouvrait (stand « geste ») peut devenir grise ; « grau » et « nicht » restent tels quels.
//  AUS (ou clé illisible) : la ligne rendue telle quelle (même référence) → l'onglet d'avant, à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const FIX_PLANSPIEL_PROBE_FEST_SCHALTER = "fix:planspiel_probe_fest_1219";
export const FEST_GRAU = Object.freeze({ id: "fest", name: "Feste Regel", satz: "Feste Regel: hier nicht einstellbar." });
export const LOHN_SIGNAL_GRAU = Object.freeze({ id: "lohn", name: "Lohn", satz: "Lohn stellst du im Lohnbereich ein, nicht hier." });

const an = (f) => { try { return f(FIX_PLANSPIEL_PROBE_FEST_SCHALTER) === true; } catch { return false; } };
const schluessel = (e) => String((e && (e.key ?? e.k)) || "");
const istLohnRegel = (e) => (Array.isArray(e.reg) ? e.reg : Array.isArray(e.regeln) ? e.regeln : []).some((r) => /\bLohn\b/.test(String(r || "")));

/** { grau } pour une ligne fermée au catalogue (zu: true ou art « sperre ») ; sinon null (→ gesteFuer). */
export function festGeste(roh, key, { schalter = schalterAn } = {}) {
  if (!key || !an(schalter)) return null;
  const e = (Array.isArray(roh) ? roh : []).find((x) => x && typeof x === "object" && schluessel(x) === key);
  if (!e || !(e.zu === true || e.art === "sperre")) return null;
  return { grau: e.art !== "sperre" && istLohnRegel(e) ? LOHN_SIGNAL_GRAU : FEST_GRAU };
}

/** La ligne « geste » de zeilenFuer, grise (même forme que les lignes grises de steuerung.js) si le catalogue la ferme ; sinon la même. */
export function festZeile(roh, zeile, o = {}) {
  const f = zeile && zeile.stand === "geste" ? festGeste(roh, zeile.key, o) : null;
  if (!f) return zeile;
  const { probeDarf, ...rest } = zeile;   // eslint-disable-line no-unused-vars
  return { ...rest, stand: "grau", gesteId: null, darf: false, warum: f.grau.satz, satz: f.grau.name };
}
