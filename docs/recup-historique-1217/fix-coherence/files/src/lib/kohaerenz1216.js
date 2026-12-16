// ============================================================
//  FIX-COHÉRENCE 16.12 (audit 4, docs/audit-1216/4-COHERENCE.md) — quatre clés client, toutes livrées AUS.
//  Fiches : docs/schalter/hotfix-wahre-worte-1216.md, hotfix-du-std-1216.md, hotfix-glossar-1216.md,
//  hotfix-menue-zwilling-1216.md.
//   · hotfix:wahre_worte_1216   — les mots disent ce que le code fait (audit 5.1, 5.2, 5.3) ; la phrase du Cockpit sur la
//                                 Unterschrift dit la vérité de la Stufe 3 (audit 5.4 ; le comportement ne change pas) ;
//   · hotfix:du_std_1216        — le « du » partout (audit 3.2) ; « Std. », « Werktage », « Tage » écrits dans la source
//                                 (audit 3.3) ; la réécriture DOM après coup recule sur ces écrans (data-std-quelle) ;
//   · hotfix:glossar_1216       — un seul mot par chose (audit 3.4) : les constantes GLOSSAR ci-dessous ;
//   · hotfix:menue_zwilling_1216 — « Leitstand » dans le groupe Zwilling du menu ; « Was wäre, wenn? » hors du pli
//                                 « Expertenansicht » (audit 4.1, 4.2).
//  AUS (absente, « aus », autre valeur, carte illisible) : chaque fonction rend son entrée telle quelle — l'app d'hier,
//  à l'octet. Pur : aucun React, aucun DOM, aucune écriture, aucune donnée de paie.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const WAHRE_WORTE_SCHALTER = "hotfix:wahre_worte_1216";
export const DU_STD_SCHALTER = "hotfix:du_std_1216";
export const GLOSSAR_SCHALTER = "hotfix:glossar_1216";
export const MENUE_ZWILLING_SCHALTER = "hotfix:menue_zwilling_1216";

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const wahreWorteAn = () => an(WAHRE_WORTE_SCHALTER);
export const duStdAn = () => an(DU_STD_SCHALTER);
export const glossarAn = () => an(GLOSSAR_SCHALTER);
export const menueZwillingAn = () => an(MENUE_ZWILLING_SCHALTER);

// ------------------------------------------------------------------------------------------------
//  1 · WAHRE WORTE (audit 5.1–5.4)
// ------------------------------------------------------------------------------------------------
/** Option d'une exception (Leitstand) : le texte d'hier → ce que le geste fait vraiment. */
export const WAHRE_OPTION = Object.freeze({
  // 5.1 : le geste ouvre Projekte ; rien n'y prévient le client.
  "Kunde informieren": "Projekt öffnen (Kunde selbst informieren)",
});
/** Phrases du Zwilling : morceau d'hier → morceau vrai. */
export const WAHRE_SAETZE = Object.freeze([
  // 5.2 : l'app LISTE les retours dus ; rien n'est déclenché (migration 20261130110000, l. 27-28).
  ["Rückgaben am Baustellenende ausgelöst", "Rückgaben am Baustellenende angezeigt"],
  // 5.3 : les trajets ressortent ouverts, un véhicule libre est PROPOSÉ.
  ["ein Schaden macht es unverfügbar und ordnet die Fahrten neu", "ein Schaden macht es unverfügbar; die Fahrten werden offen gemeldet, ein freies Fahrzeug vorgeschlagen"],
  ["Schaden: Fahrten neu", "Schaden: Fahrten offen"],
]);
/** 5.4 : la phrase du Cockpit. À la Stufe 3, la bande demande seule la Unterschrift manquante (bandHandlungLn.js). */
export const UNTERSCHRIFT_ALT = "Alles, was Menschen, Geld oder eine Unterschrift betrifft, fragt dich vorher.";
export const UNTERSCHRIFT_WAHR = "Alles, was Menschen oder Geld betrifft, fragt dich vorher. Eine fehlende Unterschrift fordert der Zwilling ab Stufe 3 selbst an – mit Rückgängig.";

/** Le texte d'une option, vrai sous la clé ; AUS : tel quel. */
export function wahreOption(text) {
  if (!wahreWorteAn() || typeof text !== "string") return text;
  return WAHRE_OPTION[text] || text;
}
/** Une phrase, vraie sous la clé ; AUS : telle quelle. */
export function wahrerSatz(text) {
  if (!wahreWorteAn() || typeof text !== "string") return text;
  let t = text;
  for (const [alt, neu] of WAHRE_SAETZE) t = t.split(alt).join(neu);
  return t === UNTERSCHRIFT_ALT ? UNTERSCHRIFT_WAHR : t;
}
