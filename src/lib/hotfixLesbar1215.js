// ============================================================
//  HOTFIX 15.12 (propriétaire, via DOK) — clé client `hotfix:lesbar_1215`. Fiche : docs/schalter/hotfix-lesbar-1215.md.
//  Source : revue externe vérifiée par DOK (bus travail/DOK/REVUE-EXTERNE-LIMITES-JUMEAU-1215.md, section 2).
//  AFFICHAGE SEUL : aucun calcul ne change. Les nombres viennent des modèles d'aujourd'hui ; ici, seulement leurs mots.
//   (a) un pourcentage montre sa base : « 89 % · 312 von 351 Std · KW 50 » ; une petite base (< 20 Std) : « wenig Daten » ;
//       « Beauftragt » dit sa source (« aus Wochenplan » — décision 44-bis du 13.12, zwilling:messung_alles_1213, montrée,
//       jamais changée) ;
//   (b) (c) « Alles erledigt » et la complétude des Berichte, hors Leitstand : à AUTO-KOMM (src/lib/lesbarErledigt1215.js,
//       fiche hotfix-lesbar-1215-erledigt.md) — rien ici ;
//   (d) un coût de carburant incomplet dit « teilweise erfasst » et le nombre de Belege comptés ;
//   (e) le niveau 4 d'autonomie se lit « eingestellt » ; « ausgeführt » seulement avec une trace d'exécution.
//  AUS (absente, « aus », autre valeur, carte illisible) : rien n'est appelé — l'app d'aujourd'hui, à l'octet.
//  Pur : aucun React, aucun DOM.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HF_LESBAR_SCHALTER = "hotfix:lesbar_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function lesbarAn() {
  try { return schalterAn(HF_LESBAR_SCHALTER) === true; } catch { return false; }
}

/** Sous ce nombre d'heures, la base est petite : le pourcentage est signalé « wenig Daten ». */
export const WENIG_DATEN_STD = 20;
export const WENIG_DATEN = "wenig Daten";

const NF1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const zahl = (x) => NF1.format(Math.round((Number(x) || 0) * 10) / 10);
const ok = (x) => x != null && Number.isFinite(Number(x));

/** La semaine ISO d'un lundi « YYYY-MM-DD » (ou null). */
export function kwVon(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ""))) return null;
  const d = new Date(`${iso}T12:00:00Z`);
  const t = new Date(d); t.setUTCDate(t.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const j1 = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((t - j1) / 86400000 - 3 + ((j1.getUTCDay() + 6) % 7)) / 7);
}

/** « KW 50 », « KW 49–50 » (du premier au dernier jour donné) ; rien de lisible : "". */
export function kwText(von, bis = null) {
  const a = kwVon(von);
  if (a == null) return "";
  const b = bis ? kwVon(bis) : null;
  return b != null && b !== a ? `KW ${a}–${b}` : `KW ${a}`;
}

/** La base est-elle petite ? (un dénominateur absent n'en est pas une : rien à signaler) */
export const wenigDaten = (basis) => ok(basis) && Number(basis) < WENIG_DATEN_STD;

/**
 * La base d'un pourcentage : « 312 von 351 Std · KW 50 » (+ « · wenig Daten » sous 20 Std).
 * `zeitraum` : déjà écrit (« KW 50 »), facultatif. Sans dénominateur : "".
 */
export function basisText(ist, basis, zeitraum = "") {
  if (!ok(basis) || !ok(ist)) return "";
  return [`${zahl(ist)} von ${zahl(basis)} ${stdWort()}`, zeitraum || "", wenigDaten(basis) ? WENIG_DATEN : ""].filter(Boolean).join(" · ");   /* L2 hotfix:chiffres_lage_1215 : « Std. » (AUS : « Std ») */
}

/** La source de « Beauftragt » : sous 44-bis, le plan de la semaine ; une enveloppe de contrat (sans 44-bis) : le LV. */
export function beauftragtQuelle(glied) {
  const q = glied && typeof glied.quelle === "string" ? glied.quelle : "";
  if (glied && glied.vertrag) return q.startsWith("LV") ? "aus LV-Hülle" : "aus Soll je Funktion";
  return q.startsWith("Wochenplan") || !q ? "aus Wochenplan" : `aus ${q}`;
}

/** (d) « teilweise erfasst · 3 von 10 Belegen mit Betrag » ; tout est compté : "". `wort` : [singulier, pluriel datif]. */
export function teilweiseText(mitBetrag, alle, wort = ["Beleg", "Belegen"]) {
  if (!ok(alle) || !(Number(alle) > 0) || Number(mitBetrag) >= Number(alle)) return "";
  return `teilweise erfasst · ${Math.round(Number(mitBetrag) || 0)} von ${Math.round(alle)} ${Math.round(alle) === 1 ? wort[0] : wort[1]} mit Betrag`;
}

/** (e) Le niveau d'autonomie : une configuration, pas une exécution. */
export const AUTONOMIE_WORT = Object.freeze({
  eingestellt: "eingestellt",
  ausgefuehrt: "ausgeführt",
  hinweis: "Eingestellt heißt: erlaubt. Ausgeführt ist nur, was eine Spur im Protokoll hat.",
});
import { stdWort } from "./hotfixChiffresLage1215.js";   // REPRISE 15.12 (L2)
