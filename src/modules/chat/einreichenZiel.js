// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2 — LA table de routage « Einreichen »
//  (MJ-D1, C.rel-dt 8d6a ; décision B : une seule source, celle de T2-b).
//
//  Partie ① de teamRechte.js (B.t2droits), mot pour mot, dans un fichier PUR
//  — aucun appel serveur — pour que l'écran T2-a (B.dispo) l'importe avant
//  que les migrations T2-b ne soient en prod. teamRechte.js la ré-exporte.
//
//  Routage v16 (TEAM-CHAT-ECARTS.md §6.7) : la demande part vers CETTE
//  Abteilung. Ids = CHAT_ABTEILUNGEN (logic.js:555) ou « disposition » (le
//  fil Disposition, D3). Urlaub/Krank → Verwaltung : elle REÇOIT ; la
//  décision reste ENTSCHEID_RECHT (D10). Miroir de
//  public.team_einreichen_ziel — banc t2b.
// ============================================================
import { CHAT_ABTEILUNGEN } from "./logic.js";

export const TEAM_DISPOSITION = "disposition";

export const EINREICHEN_ZIEL = Object.freeze({
  urlaub: "verwaltung",
  krank: "verwaltung",
  gespraech: "verwaltung",
  sonstiges: "verwaltung",
  vorschuss: "lohn",
  material: "material",
  problem: TEAM_DISPOSITION,
  schicht_tausch: TEAM_DISPOSITION,
  ln: "ln",
  tankbeleg: "kraftstoff",
});

// ============================================================
//  09.11.2026 · DÉCISION DE LE PROPRIÉTAIRE (audit fonctions ③, relayée par A o72v/nuu5) :
//  « le menu ET le routage disent la même chose » —
//    Gespräch et Sonstiges → Verwaltung + Geschäftsführung + Einsatzleitung ;
//    Krankmeldung → Verwaltung + Lohn ; Tausch reste à la Disposition.
//  EINREICHEN_ZIEL garde le FIL où la demande arrive (miroir serveur
//  team_einreichen_ziel, inchangé) ; EINREICHEN_EMPFAENGER dit TOUS ceux qui la
//  reçoivent (libellé « Kommt an », menu MA, cloches : antraege/logic.js).
//  Le premier destinataire est toujours le fil. Les droits de décider ne
//  changent pas (ENTSCHEID_RECHT) : recevoir n'est pas décider.
// ============================================================
export const EINREICHEN_EMPFAENGER = Object.freeze({
  krank: Object.freeze(["verwaltung", "lohn"]),
  gespraech: Object.freeze(["verwaltung", "chefin", "einsatzleitung"]),
  sonstiges: Object.freeze(["verwaltung", "chefin", "einsatzleitung"]),
});

/** Les Abteilungen qui reçoivent cette demande (le fil d'abord), [] si l'art est inconnue. */
export function einreichenEmpfaenger(art) {
  const a = String(art || "").trim();
  if (Object.prototype.hasOwnProperty.call(EINREICHEN_EMPFAENGER, a)) return [...EINREICHEN_EMPFAENGER[a]];
  const z = einreichenAbteilung(a);
  return z ? [z] : [];
}

/** Les profils (drole) des destinataires NOMMÉS par la décision du 09.11 — pour les cloches.
 *  Une art sans entrée dans EINREICHEN_EMPFAENGER n'ajoute personne : ses cloches restent
 *  celles de Q-144 (le Rechte-Schirm), sans changement. */
export function einreichenEmpfaengerRollen(art) {
  const out = new Set();
  const a = String(art || "").trim();
  if (!Object.prototype.hasOwnProperty.call(EINREICHEN_EMPFAENGER, a)) return [];
  for (const id of EINREICHEN_EMPFAENGER[a]) {
    const ab = CHAT_ABTEILUNGEN.find((x) => x.id === id);
    if (ab) for (const r of ab.rollen) out.add(r);
  }
  return [...out].sort();
}

const abteilungName = (id) => (id === TEAM_DISPOSITION ? "Disposition" : ((CHAT_ABTEILUNGEN.find((x) => x.id === id) || {}).label || ""));

/** L'Abteilung qui reçoit une demande « Einreichen », ou null (art inconnue). */
export function einreichenAbteilung(art) {
  const a = String(art || "").trim();
  return Object.prototype.hasOwnProperty.call(EINREICHEN_ZIEL, a) ? EINREICHEN_ZIEL[a] : null;
}

/** Libellé des destinataires (noms des chats, CHAT_ABTEILUNGEN) : « Verwaltung », « Verwaltung & Lohnbuchhaltung »,
 *  « Verwaltung, Geschäftsführung & Einsatzleitung » (décision de le propriétaire 09.11.2026). */
export function einreichenAbteilungLabel(art) {
  const namen = einreichenEmpfaenger(art).map(abteilungName).filter(Boolean);
  if (namen.length <= 1) return namen[0] || "";
  return namen.slice(0, -1).join(", ") + " & " + namen[namen.length - 1];
}
