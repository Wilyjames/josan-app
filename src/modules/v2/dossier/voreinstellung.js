// ============================================================
//  V2 · DOSSIER · voreinstellung.js (compte 2, fenêtre C2-EINSTELLEN-B, lot 23, 18.12.2026) — TOUT « EINGESTELLT » (§2bis).
//  Concept 14.1 (« Choix » : délai d'opposition ; « Vérification » : horizon de contrôle). Le moteur (entscheidung.js) laisse
//  `widerspruchBis` et `horizont` « à l'appelant » (null). Ce fichier AJOUTE seulement leurs valeurs par défaut, sourcées, et
//  des enveloppes qui les appliquent quand l'appelant n'en donne pas. Aucun fichier existant n'est modifié : moteur aktiviert,
//  clé concept:v2_dossier_1216 AUS → personne n'importe ce fichier, sortie identique.
//  Volontairement SANS défaut (dit dans la fiche) :
//   · kostenGrenze : plafond d'argent = décision humaine (Geld bleibt beim Menschen) ; sans plafond → « zu bestätigen ».
//   · fenster d'einsatzDossier : élargi seulement par l'appelant, aucune nuit déduite d'office (concept 9.1).
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun réglage ici ne touche la paie ni les projets.
//  PUR : importe ./entscheidung.js, ../autonomie/zulaessigkeit.js, ../zeit/zeitachse.js.
// ============================================================
import { waehlen, pruefungSetzen } from "./entscheidung.js";
import { EINSPRUCH_STUNDEN } from "../autonomie/zulaessigkeit.js";
import { HORIZONTE } from "../zeit/zeitachse.js";

const H24 = HORIZONTE.find((h) => h.key === "24h");

/** Chaque valeur par défaut, avec sa source. */
export const VOREINSTELLUNG = Object.freeze({
  widerspruchMinuten: Object.freeze({ wert: EINSPRUCH_STUNDEN * 60, quelle: "autonomie/zulaessigkeit.js:41 EINSPRUCH_STUNDEN = 24 (= ausfuehrung/tore.js:35 EINSPRUCH_MINUTEN) ; concept 14.6 Stufe 4 « J’agis, tu peux t’y opposer »" }),
  pruefHorizont: Object.freeze({ wert: H24.key, minuten: H24.bis, quelle: "zeit/zeitachse.js:28 HORIZONTE « 24h » ; concept 13.1 « Prochaines 24 h : heures de départ, confirmations, ressources retenues et délais de secours »" }),
});

/** waehlen avec délai d'opposition par défaut (jetzt + 24 Std.) si l'appelant n'en donne pas. Sans `jetzt` lisible : null, jamais inventé. */
export function waehlenEingestellt(d, o = {}, { jetzt = null } = {}) {
  const gegeben = Number.isInteger(o.widerspruchBis);
  const bis = gegeben ? o.widerspruchBis : Number.isInteger(jetzt) ? jetzt + VOREINSTELLUNG.widerspruchMinuten.wert : null;
  const r = waehlen(d, { ...o, widerspruchBis: bis });
  return { ...r, voreingestellt: !gegeben && bis != null ? ["widerspruchBis"] : [] };
}

/** pruefungSetzen avec l'horizon de contrôle par défaut (24 Std. ; `bis` calculé si `jetzt` est donné). */
export function pruefungSetzenEingestellt(d, o = {}, { jetzt = null } = {}) {
  if (o.horizont != null) return { dossier: pruefungSetzen(d, o), voreingestellt: [] };
  const h = VOREINSTELLUNG.pruefHorizont;
  const horizont = { key: h.wert, minuten: h.minuten, bis: Number.isInteger(jetzt) ? jetzt + h.minuten : null };
  return { dossier: pruefungSetzen(d, { ...o, horizont }), voreingestellt: ["horizont"] };
}
