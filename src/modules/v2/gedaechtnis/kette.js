// ============================================================
//  V2 · L6 GEDÄCHTNIS · kette.js (T-D, 16.12.2026) — RELIER LES DEUX PARCOURS DU §3.2 E.
//  ① le Hebel du Regelkreis (q1Konzept/regelschleife.js : démarrage mémorisé sur le poste, « wirkt » si l'écart baisse) ;
//  ② le registre économique (statistik/entscheidungen.js:1, state:statistik_entscheidungen ; statuts wirtschaft.js:357).
//  Les deux sont relus avec les MÊMES niveaux de preuve (beweis.js) et les opérations attestées par les modules.
//  Un statut du registre (« Umgesetzt ») n'est PAS une exécution attestée : il dit ce que l'utilisateur a déclaré ;
//  la preuve reste l'accusé du module (vertrag.local.js istBelegt).
//  PUR.
// ============================================================
import { beweisLesen, hebelBewerten } from "./beweis.js";

/** Copie de statistik/wirtschaft.js:357 (un banc vérifie l'égalité ; wirtschaft.js n'est pas importé : il tire la carte). */
export const REGISTER_STATUS = Object.freeze(["Vorgeschlagen", "In Prüfung", "Entschieden", "In Umsetzung", "Umgesetzt", "Abgelehnt", "Wirkung bestätigt", "Ohne Wirkung"]);

/** Ce que dit le statut du registre, en mots de preuve (sans en faire une exécution). */
export function registerAussage(e = {}) {
  const s = e && REGISTER_STATUS.includes(e.status) ? e.status : null;
  if (!s) return { status: null, aussage: "nicht gelesen" };
  if (["Vorgeschlagen", "In Prüfung"].includes(s)) return { status: s, aussage: "vorschlag" };
  if (s === "Entschieden") return { status: s, aussage: "entschieden" };
  if (["In Umsetzung", "Umgesetzt"].includes(s)) return { status: s, aussage: "als umgesetzt gemeldet" };
  if (s === "Abgelehnt") return { status: s, aussage: "abgelehnt" };
  return { status: s, aussage: e.erreicht != null ? "gemessen" : "Urteil ohne Messwert" };
}

/**
 * Le dossier de mémoire d'une décision : décision ↔ actes ↔ résultat.
 * { entscheidung, operationen, beobachtungen, effekt, register (ligne du registre économique), schleife (état de la boucle) }
 */
export function gedaechtnisDossier({ entscheidung, operationen = [], beobachtungen = [], effekt = null, register = null, schleife = null } = {}) {
  const beweis = beweisLesen({ entscheidung, operationen, beobachtungen, effekt, wirtschaft: register });
  const reg = register ? registerAussage(register) : null;
  const hebel = schleife ? hebelBewerten(schleife, operationen) : null;
  const hinweise = [];
  if (reg && reg.aussage === "als umgesetzt gemeldet" && !beweis.stufen.ausfuehrung_belegt.erreicht) hinweise.push("Im Register als umgesetzt gemeldet, aber kein Modul hat die Ausführung bestätigt");
  if (hebel && hebel.stand === "wirkt" && !hebel.ausgefuehrt) hinweise.push("Der Abstand sinkt ohne belegte Ausführung — keine Wirkung dieses Hebels belegt");
  return { id: beweis.id, dossierId: beweis.dossierId, beweis, register: reg, hebel, hinweise };
}
