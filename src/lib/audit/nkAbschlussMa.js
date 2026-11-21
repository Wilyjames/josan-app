// ============================================================
//  M8.material · nuit 21.11.2026 (n°154, constat 10a4, suite-D) — LE MITARBEITER QUI SIGNALE UN ÉCART
//  APPREND QUE LE DOSSIER EST CLOS.
//
//  `schliessen` (nichtkonformitaeten.js) ne sonnait que le bureau ; le signaleur ne recevait rien, et la
//  fiche ne gardait que son NOM (`erfasstVon`), pas son maId — une cloche « ma:<id> » était impossible.
//
//  Sous la clé NEUVE `audit:nk_abschluss_ma` ("an" seul allume ; absente de la carte de prod 0951Z) :
//   · `nkErfasstMaId(herkunft)` : à la saisie d'une « Meldung », le maId de la SESSION (`erfasstMaId`) ;
//   · `nkAbschlussMaNach(lauf)` : après une clôture écrite, une cloche NEUTRE `nk-abschluss-ma:<NK>` au
//     signaleur — aucun détail du dossier (ni titre, ni cause, ni mesure, ni nom) : le Mitarbeiter n'a pas
//     le registre, la cloche lui dit seulement que sa Meldung est traitée. En TÂCHE DE FOND (règle du
//     train n°1) : la clôture n'attend jamais la cloche, un refus va à la console.
//  Clé éteinte (ou carte illisible) : `{}` et le lauf lui-même — la fiche et les cloches d'hier, octet
//  pour octet. Fiches anciennes (sans maId) : rien. Aucun droit serveur changé.
//  Fiche : docs/schalter/audit-nk-abschluss-ma.md. Banc : src/__tests__/m8-nuit-1121/nk-abschluss-ma-glocke.test.js.
//  Fichier à part : nichtkonformitaeten.js est cité par numéro de ligne.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { verlaufAkteur } from "../verlauf.js";
import { clean } from "../format.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

export const NK_ABSCHLUSS_MA_SCHALTER = "audit:nk_abschluss_ma";

export function nkAbschlussMaAn() {
  try { return schalterAn(NK_ABSCHLUSS_MA_SCHALTER) === true; } catch { return false; }
}

/** Le champ à poser sur une fiche neuve : `{ erfasstMaId }` pour une Meldung saisie par une session qui porte un maId. */
export function nkErfasstMaId(herkunft) {
  if (!nkAbschlussMaAn() || clean(herkunft) !== "meldung") return {};
  const maId = clean((verlaufAkteur() || {}).maId);
  return maId ? { erfasstMaId: maId } : {};
}

/** La cloche neutre du signaleur (sans aucun détail du dossier). */
export function nkAbschlussMaMeldung(n) {
  const maId = clean(n && n.erfasstMaId);
  if (!maId || !clean(n && n.id)) return null;
  return { id: `nk-abschluss-ma:${clean(n.id)}`, an: `ma:${maId}`, typ: "nichtkonformitaet", prioritaet: "normal",
    titel: "Deine Meldung ist abgeschlossen",
    text: "Danke für deine Meldung — sie wurde bearbeitet und abgeschlossen." };
}

/** Après la clôture : sonne le signaleur en tâche de fond. Clé éteinte : rend `lauf` tel quel. */
export function nkAbschlussMaNach(lauf) {
  if (!nkAbschlussMaAn()) return lauf;
  return Promise.resolve(lauf).then((r) => {
    const m = r && !r.refus && r.art === "geschlossen" ? nkAbschlussMaMeldung(r.nichtkonformitaet) : null;
    if (m) void Promise.resolve().then(() => notificationsRepository.sende(m))
      .catch((e) => { console.warn("[nichtkonformitaet] Glocke an den Melder", e); });
    return r;
  });
}
