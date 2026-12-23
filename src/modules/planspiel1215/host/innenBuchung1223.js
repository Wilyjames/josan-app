// ============================================================
//  C2-ANSCHLUSS-MITTEL · 23.12.2026 — OÙ EN EST UN TANKBELEG DANS LA COMPTABILITÉ (table kraftstoff_lexoffice_belege), pour la maison Kraftstoff.
//  Relevé ANSCHLUSS-1223 : 33 Belege suivis par l'app, 0 dit par la page. LECTURE SEULE, une demande par passage ; ni montant, ni numéro.
// ============================================================
import { txt, istObj } from "../lesen/innen/_innen.js";
import { sichtWort } from "./serverSicht1223.js";

/** Le passage des Tankbelege à la comptabilité : les droits de la table (policy kraftstoff_lexoffice_belege_lesen, 20261201005100). Un profil refusé y lit
 *  ZÉRO ligne, pas une erreur : on ne demande donc pas, et la carte dit « nicht freigegeben ». */
export const BUCHUNG_RECHTE = Object.freeze(["kraftstoff.bearbeiten", "lohn.select"]);
const BUCHUNG_SPALTEN = "beleg_id,teil_id,status,gesendet_am,zurueckgezogen_am,post_versucht,lexoffice_voucher_id,adoptiert_am", BUCHUNG_MAX = 1000;
/** PUR : les lignes, sans montant, sans numéro. */
export const buchungAuszug = (r) => r.filter(istObj).filter((z) => z.beleg_id).map((z) => ({ beleg: txt(z.beleg_id), status: txt(z.status), gesendetAm: z.gesendet_am || null, zurueckgezogen: !!z.zurueckgezogen_am, versucht: !!(z.post_versucht || z.lexoffice_voucher_id), vorgefunden: !!z.adoptiert_am }));
/** « Alles lesen », table fermée à cette personne : l'état seul, par sa fonction (20261223156000). Refusée ou pas encore en place : « nicht freigegeben ». */
async function standLesen(stand) {
  const { data, error } = await (stand ? stand() : (await import("../../../supabase.js")).supabase.rpc("planspiel_buchung_stand_1223"));
  if (error) return error.code === "42501" || error.code === "PGRST202" || error.code === "42883" ? { zu: true } : null;
  return !Array.isArray(data) ? null : { zeilen: data.filter(istObj).filter((z) => z.beleg_id).map((z) => ({ beleg: txt(z.beleg_id), status: txt(z.status), gesendetAm: z.gesendet_am || null, zurueckgezogen: z.zurueckgezogen === true, versucht: z.versucht === true, vorgefunden: z.vorgefunden === true })), ganz: data.length < BUCHUNG_MAX };
}
/** { zu: true } sans le droit ; { zeilen, ganz } ; null : la lecture est tombée. `ganz` : la liste n'a pas été coupée. */
export async function buchungLesen({ profil = null, basis = null, recht = null, holen = null, stand = null } = {}) {
  try {
    // le serveur a déjà répondu pour cette personne : fermé, on ne demande rien ; ouvert, on demande, quel que soit le profil
    const wort = sichtWort(basis, "kraftstoff_lexoffice_belege"); if (wort === "zu") return basis.allesLesen === true ? standLesen(stand) : { zu: true };
    const hat = recht || (await import("../../../lib/rechte.js")).hatRecht;
    if (!wort && !BUCHUNG_RECHTE.some((r) => hat(r, profil) === true)) return { zu: true };
    const { data, error } = await (holen ? holen() : (await import("../../../supabase.js")).supabase.from("kraftstoff_lexoffice_belege").select(BUCHUNG_SPALTEN).order("eingereiht_am", { ascending: false }).limit(BUCHUNG_MAX));
    return error || !Array.isArray(data) ? null : { zeilen: buchungAuszug(data), ganz: data.length < BUCHUNG_MAX };
  } catch { return null; }
}
