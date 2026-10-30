// ============================================================
//  24.09.2026 — LES BULLETINS DU SALARIÉ, LUS PAR LA PORTE ÉTROITE.
//
//  POURQUOI CE FICHIER EXISTE. L'écran « MEINE LOHNABRECHNUNGEN » lisait le
//  magasin `state:lohn`, qui porte les bulletins de TOUTE la maison. Depuis
//  la fermeture de la paie (12.09), le serveur refuse cette lecture à un
//  compte `mitarbeiter` : la liste arrivait vide et l'écran affirmait
//  « Noch keine Lohnabrechnungen abgelegt » alors que le bulletin était là.
//  Mesuré le 24.09 (campagne BE, ancre `mitarbeiter-lohnabrechnung`), et vrai
//  pour TOUS les salariés, pas seulement pour la campagne.
//
//  CE QU'ON NE FAIT PAS : rouvrir le magasin. Un document unique qui porte la
//  paie de tout le monde ne s'ouvre pas « juste un peu ».
//
//  CE QU'ON FAIT : la fonction serveur `meine_lohnabrechnungen()` (migration
//  20260924100000) rend au compte appelant SES lignes et rien d'autre. Elle
//  ne prend aucun paramètre : on ne peut pas lui demander la paie d'un autre.
//
//  ET LE REPLI, QUI EST LE POINT IMPORTANT. Tant que la migration n'est pas
//  posée — ou en démonstration, ou sans serveur — cette fonction rend `null`,
//  ce qui veut dire « je ne sais pas ». L'appelant garde alors exactement le
//  comportement d'hier (filtrer le magasin qu'il a déjà en main). Rien ne
//  casse avant la migration, rien n'attend après : le jour où elle est posée,
//  la liste apparaît toute seule.
//
//  `null` = je ne sais pas · `[]` = je sais, et il n'y en a aucun.
// ============================================================
import { DEMO, istGlobalDemo, istTeamModus, kontoAktuell } from "../../lib/storage.js";

/** Une ligne du serveur, remise dans la forme que l'écran lit déjà
 *  (`{ id, monat, fname, fileId, ts }` — la même que le magasin). */
const ausReihe = (r) => ({
  id: String((r && r.id) || ""),
  monat: String((r && r.monat) || ""),
  fname: String((r && r.fname) || ""),
  fileId: String((r && r.datei_id) || ""),
  ts: String((r && r.ts) || ""),
});

/** Les bulletins du compte connecté, ou `null` si la porte étroite n'est pas
 *  disponible (pas de serveur, démonstration, migration pas encore posée). */
async function lohnabrechnungenLesen() {   // K3 · 04-12 : la lecture nue ; `meineLohnabrechnungen` (fin du fichier) la garde 5 min
  // En démonstration, la vérité est locale : le magasin en main fait foi, et
  // une fonction serveur irait lire le monde RÉEL — exactement ce qu'une
  // démonstration ne doit jamais montrer.
  if (DEMO || istGlobalDemo() || !istTeamModus()) return null;
  try {
    const { supabase } = await import("../../supabase.js");
    if (!supabase) return null;
    const { data, error } = await supabase.rpc("meine_lohnabrechnungen");
    // `42883` (fonction inconnue) et tout autre refus : on ne sait pas.
    if (error || !Array.isArray(data)) return null;
    return data.map(ausReihe).filter((x) => x.id || x.fileId);
  } catch {
    return null;
  }
}

/** Ce que l'écran affiche, quelle que soit la porte qui a répondu.
 *  `vomServer` : le rendu de `meineLohnabrechnungen()` (ou `null`).
 *  `ausMagazin` : la liste complète que la session a déjà, filtrée par l'appelant. */
export const abrechnungenAnzeigen = (vomServer, ausMagazin) =>
  [...(Array.isArray(vomServer) ? vomServer : (ausMagazin || []))]
    .sort((a, b) => String((b && b.monat) || "").localeCompare(String((a && a.monat) || "")));

// ============================================================
//  30.10.2026 · K3 · Audit 04-12 — CHAQUE PASSAGE PAR LE PROFIL RELISAIT LES
//  BULLETINS. La réponse est gardée 5 minutes, PAR COMPTE (`kontoAktuell`) :
//  un téléphone qui change de main ne montre jamais les bulletins d'avant.
//  Seule une réponse sue (`[]` ou liste) se garde ; `null` (« je ne sais pas »)
//  se redemande au prochain passage.
// ============================================================
export const LOHN_MERKEN_MS = 5 * 60 * 1000;
const gemerkt = new Map();
export function lohnabrechnungenVergessen() { gemerkt.clear(); }
export async function meineLohnabrechnungen({ jetzt = Date.now() } = {}) {
  let konto = null;
  try { konto = kontoAktuell(); } catch { konto = null; }
  const da = konto ? gemerkt.get(konto) : null;
  if (da && jetzt < da.bis) return da.wert;
  const wert = await lohnabrechnungenLesen();
  if (konto && Array.isArray(wert)) gemerkt.set(konto, { wert, bis: jetzt + LOHN_MERKEN_MS });
  return wert;
}
