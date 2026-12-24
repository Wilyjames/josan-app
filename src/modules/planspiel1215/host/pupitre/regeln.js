// ============================================================
//  PUPITRE 1217 · P2 RÉGLER (clé planspiel:pupitre_regeln_1217) — le PLAN et son exécution, sans accès serveur ici :
//  les portes sont données (zwillingRegler/vernetzung/pultPorten.js, ou celles d'un banc).
//  Règles (ordre de la Chefin 17.12 : « tout selon l'autonomie la plus élevée, sauf la paie ; seule la chefin règle ») :
//   · seule la Geschäftsführung (profil « chefin ») ET le serveur d'accord (darf de zwilling_ablauf_stufen_lesen) ;
//   · un Ablauf se règle de 0 à son plafond (le code de ses pas, jamais au-delà de 4 : Stufe 5 n'est pas construite) ;
//   · la paie n'est jamais réglée (« Lohn: manuell ») ; Geld : la Selbstständigkeit du Bereich n'est pas réglée ici
//     (décision de la Chefin, Lexoffice), ses Abläufe oui, un par un, par la même porte ;
//   · un Grund facultatif (300 signes au plus) pour chaque réglage ; arrêt au premier refus du serveur ; Rückgängig remet les valeurs d'avant.
// ============================================================
import { reglerDeckel, STUFE_HART } from "../../lesen/pupitre.js";
import { nurAnsehen, planspielRechteAn } from "../../../../lib/planspielRecht1223.js";   // 24.12 : la clé du serveur (planspiel:rechte_1223), pas celle de la page entière
import { grundFrei, grundSatz } from "../../../../lib/grundFrei.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";

// domaine du Steuerpult → Bereich de la Selbstständigkeit (le même que gestenBruecke.js AUTOPILOT_BEREICH, sans geld)
export const BEREICH_VON = Object.freeze({ netz: "ablaeufe", plan: "planung", terrain: "terrain", ln: "leistung", res: "ressourcen", verw: "konformitaet", komm: "kommunikation" });
export const BEREICH_MAX = STUFE_HART;
export const GRUND_MAX = 300;

/** Les messages des refus du serveur (allemand). */
export const PULT_FEHLER = Object.freeze({
  "42501": "Nur die Geschäftsführung stellt das ein.",
  "22023": "Der Grund ist zu lang (höchstens 300 Zeichen).",
  "0A000": "Lohn bleibt beim Menschen.",
  "55000": "Ketten-Regler ist aus: einzelne Abläufe lassen sich gerade nicht einstellen.",
});

export const grundOk = grundFrei;   // freiwillig (K7, 24.12) : ohne Grund steht « Ohne Grund » im Verlauf
/** Le texte d'un refus ; clé planspiel:rechte_1223 AN : la phrase commune pour un droit manquant. */
export const pultFehler = (code) => (code === "42501" ? nurAnsehen(PULT_FEHLER[code]) : PULT_FEHLER[code]);
/** Régler : la Geschäftsführung seule, et le serveur d'accord. Clé planspiel:rechte_1223 AN : le serveur seul (l'Administrator, ou le profil à qui il donne planspiel.tief ;
 *  Chef, 23.12, 14:53). Avant le 24.12, la page attendait encore « chefin » pendant que le serveur ne disait oui qu'à l'Administrator : personne ne réglait. */
export const darfRegeln = (pult, profil) => (planspielRechteAn() || profil === "chefin") && !!pult && pult.darf === true;

/** Les Stufen offertes pour un Ablauf : 0 … plafond ; [] pour la paie. */
export function stufenWahl(a) {
  const d = reglerDeckel(a);
  return d == null ? [] : Array.from({ length: d + 1 }, (_, i) => i);
}

/** A4 (24.12.2026), même clé que la ville (regler/schreiben.js) : le retour d'une Stufe héritée la libère au lieu de la réécrire comme Stufe propre. */
export const STUFE_LOESEN = "fix:stufe_loesen_1223";
export const loesenAn = () => { try { return schalterAn(STUFE_LOESEN) === true; } catch { return false; } };
/** D'où vient la Stufe avant le geste : `erbe` = null (son Bereich) ou la Stufe de sa Kette ; rien pour une Stufe propre, ou clé AUS. */
const erbeVon = (a) => (!loesenAn() || (a.eigen && a.eigen.quelle === "eigen") ? {} : { erbe: a.eigen && a.eigen.quelle === "kette" ? a.eigen.stufe : null });

/** Un seul réglage d'Ablauf → le plan, ou null s'il est refusé ici (paie, hors plafond, déjà posé). */
export function einzelPlan(a, stufe) {
  if (!a || a.paie || !Number.isInteger(stufe)) return null;
  const d = reglerDeckel(a);
  if (d == null || stufe < 0 || stufe > d) return null;
  if (a.eigen && a.eigen.quelle === "eigen" && a.eigen.stufe === stufe) return null;
  return { bereiche: [], ablaeufe: [{ id: a.id, titel: a.titel, domaene: a.domaene, von: a.stufe, nach: stufe, ...erbeVon(a) }] };
}

/** Un réglage de Bereich → le plan, ou null (Bereich inconnu, Geld, paie, valeur d'avant non lue, hors 1–4, déjà posé). */
export function bereichPlan(gruppe, stufe) {
  if (!gruppe || !BEREICH_VON[gruppe.id] || !Number.isInteger(stufe) || stufe < 1 || stufe > BEREICH_MAX) return null;
  if (!Number.isInteger(gruppe.autopilot) || gruppe.autopilot === stufe) return null;
  return { bereiche: [{ domaene: gruppe.id, bereich: BEREICH_VON[gruppe.id], von: gruppe.autopilot, nach: stufe }], ablaeufe: [] };
}

/**
 * « Auf Maximum » : un Bereich (`domaene`) ou tous (null). Lohn jamais.
 *  1 · la Selbstständigkeit de chaque Bereich réglable lue sous 4 → 4 ;
 *  2 · chaque Ablauf sous son plafond → son plafond (ligne propre) ; sauf s'il tient déjà sa Stufe du Bereich (ou du défaut)
 *      et que le Bereich monté en 1 suffit à l'amener à son plafond (pas de ligne propre inutile).
 */
export const PROJEKTE_DOMAENE = "projekte";   // fix:planspiel_max_ohne_projekte_1220 : ce Bereich n'est jamais monté par un « … auf Maximum »
export function maximumPlanFuer(pult, domaene = null, ohneProjekte = false) {
  if (!pult || !Array.isArray(pult.domaenen)) return { bereiche: [], ablaeufe: [] };
  const gruppen = pult.domaenen.filter((g) => (domaene == null || g.id === domaene) && !(ohneProjekte === true && g.id === PROJEKTE_DOMAENE));
  const bereiche = [];
  const ablaeufe = [];
  for (const g of gruppen) {
    // jamais baisser : un Bereich lu à 4 ou plus reste tel quel
    const b = Number.isInteger(g.autopilot) && g.autopilot < BEREICH_MAX ? bereichPlan(g, BEREICH_MAX) : null;
    const bereichNachher = b ? BEREICH_MAX : Number.isInteger(g.autopilot) ? g.autopilot : null;
    if (b) bereiche.push(...b.bereiche);
    for (const a of g.ablaeufe) {
      if (!a || a.paie || a.amMaximum !== false) continue;
      if (ohneProjekte === true && (a.domaene === PROJEKTE_DOMAENE || g.id === PROJEKTE_DOMAENE)) continue;
      const d = reglerDeckel(a);
      if (d == null) continue;
      if (a.eigen && a.eigen.quelle === "eigen" && a.eigen.stufe === d) continue;
      if (b && (a.quelle === "domaene" || a.quelle === "standard") && bereichNachher != null && bereichNachher >= d) continue;
      ablaeufe.push({ id: a.id, titel: a.titel, domaene: g.id, von: a.stufe, nach: d, ...erbeVon(a) });
    }
  }
  return { bereiche, ablaeufe };
}

export const planGroesse = (p) => (p ? p.bereiche.length + p.ablaeufe.length : 0);

/**
 * Exécuter un plan, un réglage à la fois : les Bereiche d'abord, puis les Abläufe. Arrêt au premier refus.
 * @param {{ablauf: Function, bereich: Function}} porten
 * @param {(n:number, total:number) => void} [schritt] progression
 * @returns {Promise<{ gemacht: Array, fehler: null|{ code: string, art: string, id: string } }>}
 */
export async function planAnwenden(plan, grund, porten, schritt = null) {
  const g = grundSatz(grund);
  const gemacht = [];
  if (!grundOk(g)) return { gemacht, fehler: { code: "22023", art: "grund", id: "" } };
  const total = planGroesse(plan);
  for (const b of plan.bereiche) {
    const r = await porten.bereich({ bereich: b.bereich, stufe: b.nach });
    if (!r || r.fehler) return { gemacht, fehler: { code: String((r && r.code) || ""), art: "bereich", id: b.domaene } };
    gemacht.push({ art: "bereich", domaene: b.domaene, bereich: b.bereich, vorher: b.von, nach: b.nach });
    if (schritt) schritt(gemacht.length, total);
  }
  for (const a of plan.ablaeufe) {
    const r = a.loesen ? await porten.loesen({ ablauf: a.id, grund: g, kette: a.kette ?? null }) : await porten.ablauf({ ablauf: a.id, stufe: a.nach, grund: g });
    if (!r || r.fehler) return { gemacht, fehler: { code: String((r && r.code) || ""), art: "ablauf", id: a.id } };
    // avant : la ligne propre d'avant (serveur) ; sans ligne propre, la Stufe lue avant le réglage
    gemacht.push({ art: "ablauf", id: a.id, titel: a.titel, vorher: Number.isInteger(r.vorher) ? r.vorher : a.von, nach: a.nach, ...("erbe" in a && (r.vorher ?? null) === a.erbe ? { erbe: a.erbe } : {}) });   // héritée, et le serveur le confirme
    if (schritt) schritt(gemacht.length, total);
  }
  return { gemacht, fehler: null };
}

/** Le plan inverse d'un réglage fait (ordre inverse) : chaque valeur remise à celle d'avant. */
export function rueckPlan(gemacht = []) {
  const r = [...gemacht].reverse();
  return {
    bereiche: r.filter((x) => x.art === "bereich" && Number.isInteger(x.vorher)).map((x) => ({ domaene: x.domaene, bereich: x.bereich, von: x.nach, nach: x.vorher })),
    ablaeufe: r.filter((x) => x.art === "ablauf" && Number.isInteger(x.vorher)).map((x) => ({ id: x.id, titel: x.titel, von: x.nach, nach: x.vorher, ...("erbe" in x ? { loesen: true, kette: x.erbe } : {}) })),
  };
}

/** Le Grund d'un Rückgängig (toujours dans 3–300 signes). */
export const rueckGrund = (grund) => `Rückgängig: ${String(grund == null ? "" : grund).trim()}`.slice(0, GRUND_MAX);
