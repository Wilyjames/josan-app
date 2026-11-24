// ============================================================
//  24.11.2026 · n°1065e (M8) — UNE ABSAGE RETIRÉE PAR LE MITARBEITER RETIRE SA CLOCHE.
//  Décision du propriétaire (22.11 20:04Z, par délégation, DECISIONS-PROPRIETAIRE:14) : « cloche
//  "zurückgezogen" pour une ABSAGE : OUI, lot ».
//
//  LE DÉFAUT. « ✋ Kann nicht — Einsatzleitung informieren » (planGesten.kannNicht, MaPlan) écrit une ligne
//  « ✋ ABSAGE · … » dans state:msgs et sonne l'Einsatzleitung (maMeldung « absage » : une cloche
//  `ma-meldung:<msgId>:dispo:<rolle>` par profil qui écrit le plan). Le Mitarbeiter peut supprimer CE message
//  dans les 30 minutes (Team › fil Disposition, maTeamB1/DispoFaden.jsx, 🗑) : la ligne quitte le fil, mais la
//  cloche « ✋ Absage einer Schicht » restait chez l'Einsatzleitung, qui replanifiait pour une Absage reprise.
//  (Le NOTFALL garde sa cloche même supprimé : alerte de sécurité, voulu — M3 22.11 16:31Z. Rien ici n'y touche.)
//
//  LE CORRECTIF. Après la suppression écrite (verdict de setMsgs ≠ false), le MÊME retrait que les autres
//  émetteurs : notificationsRepository.zurueckziehenAlle → RPC glocke_zurueckziehen (zurueckgezogen_am posé,
//  chez tous les destinataires ; une session Mitarbeiter ne retire que ce qu'elle a émise). Les ids viennent de la
//  MÊME fabrique que l'envoi (maMeldungNotifs) : la règle n'est pas recopiée. Best-effort, comme l'émission.
//  Pas de résurrection : le retrait oublie la file d'envoi (warteschlangeVergessen) et le serveur ne rallume pas
//  une cloche retirée réémise à l'identique (glocke:keine_auferstehung_1064).
//
//  INTERRUPTEUR read_from["glocke:absage_zurueckziehen_1124"] = "an" ; absent / toute autre valeur : AUS, l'app
//  d'aujourd'hui à l'octet (aucun appel, la cloche reste). Fiche : docs/schalter/glocke-absage-zurueckziehen-1124.md.
//  Bancs : src/__tests__/m8-1124/absage-glocke-zurueck.test.jsx, absage-glocke-zurueck-pglite.test.js.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean } from "../../lib/format.js";
import { maMeldungEmpfaenger, maMeldungNotifs } from "./maMeldung.js";

export const ABSAGE_ZURUECK_SCHALTER = "glocke:absage_zurueckziehen_1124";
export const absageZurueckAn = () => { try { return schalterAn(ABSAGE_ZURUECK_SCHALTER) === true; } catch { return false; } };

/** Le message que le geste « Absagen » écrit (même règle que dispoteam/komm/maFaeden.js istAutomatisch). */
export const istAbsageNachricht = (m) => !!m && m.from === "ma" && !!clean(m.id) && /^✋\s*ABSAGE\b/.test(String(m.text || "").trim());

/** Les ids des cloches posées à l'envoi de cette Absage ; [] pour tout autre message. `rollen` : les profils
 *  destinataires (par défaut ceux d'aujourd'hui, maMeldungEmpfaenger — ceux de l'envoi, 30 minutes plus tôt). */
export function absageGlockenIds(m, rollen) {
  if (!istAbsageNachricht(m)) return [];
  let r = rollen;
  if (r === undefined) { try { r = maMeldungEmpfaenger(); } catch { return []; } }
  return maMeldungNotifs("absage", { msgId: m.id, text: "·", rollen: r }).map((n) => n.id);
}

/** Retire les cloches de l'Absage `m` supprimée. AUS → rien (aucun appel). `urteil` : le verdict de l'écriture de
 *  state:msgs (false ou une exception : la suppression n'est pas écrite, la cloche reste). `repo` : la porte des
 *  cloches (par défaut notificationsRepository, chargé seulement ici). Ne lève jamais. */
export async function absageGlockeZurueck(m, { an = absageZurueckAn(), urteil, repo, rollen } = {}) {
  if (!an) return { entfernt: 0, ids: [] };
  const ids = absageGlockenIds(m, rollen);
  if (!ids.length) return { entfernt: 0, ids };
  try { if ((await urteil) === false) return { entfernt: 0, ids: [] }; } catch { return { entfernt: 0, ids: [] }; }
  try {
    const porte = repo || (await import("./repository.js")).notificationsRepository;
    const r = await porte.zurueckziehenAlle(ids);
    return { entfernt: (r && Number(r.entfernt)) || 0, ids };
  } catch (e) { console.warn("[ma] Glocke der zurückgezogenen Absage", e); return { entfernt: 0, ids }; }
}
