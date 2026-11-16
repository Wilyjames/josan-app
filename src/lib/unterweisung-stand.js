// ============================================================
//  L'ÉTAT D'UNE UNTERWEISUNG AU REGARD DE SON ÉCHÉANCE.
//
//  13.09.2026. Ce calcul vit SEUL, sans le client Supabase, pour la même
//  raison que ses sœurs de cette maison : un banc doit pouvoir lire une règle
//  sans monter un DOM ni un serveur. La première version l'avait laissé dans
//  le module qui interroge la table, et le banc mourait sur
//  « window is not defined » avant d'avoir joué une seule assertion.
// ============================================================

/** Rend `{ stand, tage }` pour une échéance ISO (« 2027-09-13 »).
 *  · `gueltig`     — plus de trente jours devant soi ;
 *  · `laeuft_ab`   — trente jours ou moins, LE JOUR MÊME COMPRIS : on est
 *                    instruit jusqu'au soir de l'échéance, pas jusqu'à la
 *                    veille ;
 *  · `abgelaufen`  — la date est passée ;
 *  · `ohne_ablauf` — aucune échéance, ou une date illisible. Ce n'est PAS
 *                    « expirée » : confondre les deux condamnerait une
 *                    Unterweisung permanente.
 */
export function unterweisungStand(ablaufAm, heute = new Date()) {
  if (!ablaufAm) return { stand: "ohne_ablauf", tage: null };
  const tagText = String(ablaufAm).trim().slice(0, 10), fin = new Date(tagText + "T00:00:00");   // audit 11.11 (mod-lib K8) : un horodatage complet garde son JOUR ; le 30 février n'est pas le 2 mars
  if (isNaN(fin.getTime()) || fin.getDate() !== +tagText.slice(8, 10)) return { stand: "ohne_ablauf", tage: null };
  const jour = 86400000;
  const tage = Math.round((fin - new Date(heute.getFullYear(), heute.getMonth(), heute.getDate())) / jour);
  if (tage < 0) return { stand: "abgelaufen", tage };
  if (tage <= 30) return { stand: "laeuft_ab", tage };
  return { stand: "gueltig", tage };
}
