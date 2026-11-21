// ============================================================
//  M8 · nuit 21.11.2026 — n°105 · « SCHULUNG ZUWEISEN » SONNE CHEZ LE MITARBEITER.
//  `read_from["schulung:zuweisung_glocke_1121"] = "an"`, STANDARD AUS (décision du
//  propriétaire, QCM 04:52Z, question 4) : absent ou toute autre valeur → le geste
//  d'avant à l'identique (le serveur écrit, AUCUNE cloche).
//  Sous la clé : après le OUI du serveur, UNE cloche au Mitarbeiter visé — id fixe par
//  Schulung et par destinataire, `seit` = l'instant de l'acte (une réémission identique
//  re-sonne), même forme que la cloche voisine du module (`mitteilungNotif` : wichtig,
//  Ziel Reiter Team). En TÂCHE DE FOND : le geste n'attend jamais la cloche, un refus
//  de la cloche ne dé-écrit rien. La Notiz reste au bureau : elle n'entre pas dans le texte.
//  Retour : retirer la valeur (le cache se relit seul, sans redéploiement).
//  Fiche : docs/schalter/schulung-zuweisung-glocke-1121.md
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const SCHULUNG_ZUWEISUNG_GLOCKE = "schulung:zuweisung_glocke_1121";
export function schulungZuweisungGlockeAn() {
  try { return schalterAn(SCHULUNG_ZUWEISUNG_GLOCKE) === true; } catch { return false; }
}

export const SCHULUNG_ZUGEWIESEN_PRAEFIX = "schulung-zugewiesen:";
const clean = (v) => String(v == null ? "" : v).trim();

/** La cloche d'UNE Schulung zugewiesen → LE Mitarbeiter visé. `datumText` = la date déjà lisible
 *  (« Do., 03.12.2026 »), ou vide. `null` sans destinataire, sans Schulung ou sans thème. */
export function schulungZugewiesenNotif(maId, { schulId, thema = "", datumText = "", seit = null } = {}) {
  const id = clean(maId), sid = clean(schulId), th = clean(thema), dt = clean(datumText);
  if (!id || !sid || !th) return null;
  return {
    id: `${SCHULUNG_ZUGEWIESEN_PRAEFIX}${sid}:ma:${id}`,
    an: "ma:" + id,
    typ: "schulung_zugewiesen",
    prioritaet: "wichtig",
    seit: seit || new Date().toISOString(),
    titel: "Schulung zugewiesen",
    text: `Dir wurde eine Schulung zugewiesen: ${th}${dt ? " · " + dt : ""}. Fragen? Schreib der Disposition.`,
    ziel: { tab: "chat" },
  };
}

/** Fait sonner SANS être attendu ; toute erreur est avalée (un geste écrit ne se dé-écrit pas). */
export function schulungZugewiesenLaeuten(maId, daten) {
  const n = schulungZugewiesenNotif(maId, daten);
  if (!n) return;
  void Promise.resolve()
    .then(() => import("../../notifications/repository.js"))
    .then((m) => m.notificationsRepository.sendeAlle([n]))
    .catch((e) => console.warn("[komm] schulung-glocke", e));
}
