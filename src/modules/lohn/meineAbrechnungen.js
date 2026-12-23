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
import { DEMO, istGlobalDemo, istTeamModus } from "../../lib/storage.js"; import { geteiltLesen, geteiltVergessen, LESE_FRISCH_MS } from "../../data/leseGeteilt.js"; import { perfSchalterAn, PERF_PROFIL_MERKEN_SCHALTER, PERF_PROFIL_MERKEN_MS } from "../../lib/imLeerlauf.js";   // H7 (train 42)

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
export async function meineLohnabrechnungen() {
  // En démonstration, la vérité est locale : le magasin en main fait foi, et
  // une fonction serveur irait lire le monde RÉEL — exactement ce qu'une
  // démonstration ne doit jamais montrer.
  if (DEMO || istGlobalDemo() || !istTeamModus()) return null;
  try {
    const { supabase } = await import("../../supabase.js");
    if (!supabase) return null;
    // H7 (train 42) · 04-12 : LOT M garde déjà cette lecture 30 s ; le registre du
    // train 42 demande 5 min. Il n'y a donc qu'une DURÉE à changer, pas un cache à
    // écrire. AUS (défaut) = LESE_FRISCH_MS, la durée de la maison, au bit près.
    const frischMs = perfSchalterAn(PERF_PROFIL_MERKEN_SCHALTER) ? PERF_PROFIL_MERKEN_MS : LESE_FRISCH_MS;
    const schluessel = ["lohn", "meine-abrechnungen"];
    const { data, error } = await geteiltLesen(schluessel, () => supabase.rpc("meine_lohnabrechnungen").then((r) => { if (r && r.error) throw r.error; return { data: r ? r.data : null, error: null }; }), { frischMs });   // LOT M (11.11) : le retour sur le Profil ne relit pas (30 s ; oubli : cloche, compte) ; un refus n'est jamais gardé (il tombe dans le catch → null, comme avant)
    // `42883` (fonction inconnue) et tout autre refus : on ne sait pas.
    // H7 : et une ignorance ne se garde pas. C'était un défaut du jour — un `data`
    // non-tableau restait 30 s dans la mémoire partagée comme si c'était une
    // réponse ; à 5 min ce serait dix fois pire. On l'oublie tout de suite.
    if (error || !Array.isArray(data)) { geteiltVergessen(schluessel); return null; }
    return data.map(ausReihe).filter((x) => x.id || x.fileId);
  } catch {
    return null;
  }
}

/** P7-LOHN (23.12.2026) — la question a-t-elle reçu une réponse ? `gefragt` : la porte étroite a fini.
 *  `null` après elle, avec un serveur, et rien dans le magasin (fermé au compte `mitarbeiter`, il rend toujours vide) :
 *  on NE SAIT PAS. L'écran le dit, au lieu d'affirmer « Noch keine Lohnabrechnungen abgelegt ». */
export const ABRECHNUNGEN_UNGELESEN_TEXT = "Deine Lohnabrechnungen konnten gerade nicht gelesen werden. Bitte später erneut öffnen.";
export const abrechnungenUngelesen = ({ gefragt, vomServer, anzahl }) =>
  !!gefragt && !Array.isArray(vomServer) && !anzahl && !DEMO && !istGlobalDemo() && istTeamModus();

/** Ce que l'écran affiche, quelle que soit la porte qui a répondu.
 *  `vomServer` : le rendu de `meineLohnabrechnungen()` (ou `null`).
 *  `ausMagazin` : la liste complète que la session a déjà, filtrée par l'appelant. */
export const abrechnungenAnzeigen = (vomServer, ausMagazin) =>
  [...(Array.isArray(vomServer) ? vomServer : (ausMagazin || []))]
    .sort((a, b) => String((b && b.monat) || "").localeCompare(String((a && a.monat) || "")));
