// ============================================================
//  ZWILLING · « LE FIL EST COUPÉ » (lot T1-greffe, M40-T1G 04.12, décisions M10 n° 1, 2, 100) — la clé CLIENT
//  `zwilling:schritt_ende_1204` (read_from), en plus de `tagesbericht:netz`. Fichier NEUF. Seule la valeur exacte « an » allume ;
//  toute erreur = AUS.
//  Le serveur (clé `netz:schritt_ende_1204`, A5 20261204200400 + greffe 20261204201990) ferme les étapes démarrées par le Netz sur
//  leur condition de fin (catalogue de 21 conditions ou réglage), sur un « melden » reçu, ou sur le geste « Erledigt » du porteur
//  (netz_schritt_erledigt) ; après la dernière étape, aucun relais (décision 2) ; la fin du dernier pas émet `ende:<ablauf>`.
//  « Meine Ablauf-Schritte » montre, sous les deux clés, le bloc « Vom Netz gestartete Schritte » (NetzSchrittErledigt.jsx :
//  mes étapes ouvertes nées du moteur, netz_schritt_ende_meine, et le bouton « Erledigt »).
//  Sous la clé AN, le verlauf lu pour le jumeau (steuerungRepository.verlauf, netzVorschlaege.js) porte `schritt_ende_1204` =
//  la réponse de netz_schritt_ende_lesen (les conditions de fin effectives par étape) ; null si elle n'a pas pu être lue
//  (l'écran dit « nicht gelesen », le jumeau rejoue comme hier). Les deux jumeaux lisent la marque (schrittEndeVon) et rejouent
//  le geste « Erledigt » comme un geste humain. La carte « Einstellung testen » (NetzRegelTest.jsx) montre la ligne
//  « Endbedingung » de l'étape choisie (endbedingungZeile).
//  AUS : aucun appel, le verlauf n'est pas touché (la même promesse qu'hier), aucune ligne à l'écran.
//  Fiche : docs/schalter/netz-schritt-ende-greffe-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { tagesberichtNetzAn } from "./schalter.js";

export const SCHRITT_ENDE_SCHALTER = "zwilling:schritt_ende_1204";

/** Vrai seulement si `tagesbericht:netz` ET `zwilling:schritt_ende_1204` disent « an » ; toute erreur = AUS. */
export function zwillingSchrittEndeAn() {
  try { return tagesberichtNetzAn() && schalterAn(SCHRITT_ENDE_SCHALTER) === true; } catch { return false; }
}

let bancClient = null;
/** Bancs (scènes navigateur) : un client Supabase simulé ; null = celui de la maison. */
export function _bancSchrittEndeClientSetzen(c) { bancClient = c || null; }

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** Le verlauf avec les conditions de fin (une COPIE). `lesen` : () => Promise<réponse de netz_schritt_ende_lesen>.
 *  Une réponse d'erreur du verlauf ({ fehler }) ou autre chose qu'un objet : rendue telle quelle. Lecture manquée : null. */
export async function mitSchrittEnde(verlauf, lesen) {
  if (!istObj(verlauf) || verlauf.fehler !== undefined) return verlauf;
  let e;
  try { e = await lesen(); } catch { e = null; }
  return { ...verlauf, schritt_ende_1204: istObj(e) && e.fehler === undefined && istObj(e.schritt_ende) ? e : null };
}

/** La ligne « Endbedingung » d'une étape → { art, text } ; null : rien à montrer (clé AUS, pas d'étape, verlauf pas lu). */
export function endbedingungZeile(verlauf, ablaufId, nr, { an = zwillingSchrittEndeAn() } = {}) {
  if (!an || !istObj(verlauf) || !ablaufId || nr === null || nr === undefined || nr === "") return null;
  const se = verlauf.schritt_ende_1204;
  if (!istObj(se) || !istObj(se.schritt_ende)) return { art: "nicht-gelesen", text: "Endbedingung: nicht gelesen." };
  const e = se.schritt_ende[`${ablaufId}#${nr}`];
  if (!istObj(e) || typeof e.quelle !== "string") {
    return { art: "keine", text: "Endbedingung: keine — der Schritt endet über das Dossier, über „Erledigt“ oder wenn das Signal weg ist." };
  }
  const [art, ...rest] = e.quelle.split(":");
  const typ = rest.join(":");
  const woher = e.herkunft === "katalog" ? "aus dem Katalog, für vom Netz gestartete Abläufe" : "eingestellt";
  const weg = e.wenn === "weg";
  if (art === "glocke") return { art: "glocke", text: `Endbedingung: Glocke „${typ}“${weg ? " ist weg" : ""} (${woher}).` };
  if (art === "bedingung") {
    const [kette, ...code] = typ.split(".");
    return { art: "bedingung", text: `Endbedingung: „${code.join(".")}“ in der Kette „${kette}“ (${woher}) — nur lesbar, wenn die Kette über das Netz gestartet wurde.` };
  }
  return { art: "andere", text: `Endbedingung: ${e.quelle}${weg ? " ist weg" : ""} (${woher}).` };
}

/** Le geste « Erledigt » sur une étape suivie (netz_schritt_erledigt, 20261204201990) : le porteur de l'étape ou la Leitung ; le
 *  serveur est la garde (55000 clé AUS / moteur éteint / mode test ; 42501 ; 22023). `client` : un client Supabase (bancs) ou
 *  celui de la maison. → la réponse du serveur, ou { fehler, code }. AUS : rien n'est appelé. */
export async function schrittErledigt(vorgangId, { client = null } = {}) {
  if (!zwillingSchrittEndeAn()) return { fehler: "Erledigt ist ausgeschaltet.", code: "55000" };
  try {
    const supabase = client || bancClient || (await import("../../supabase.js")).supabase;
    const { data, error } = await supabase.rpc("netz_schritt_erledigt", { p_vorgang: vorgangId });
    if (error) return { fehler: error.message || "Nicht gespeichert — bitte erneut versuchen.", code: error.code || null };
    return data;
  } catch { return { fehler: "Nicht gespeichert — bitte erneut versuchen.", code: null }; }
}

/** Mes étapes ouvertes nées du moteur (netz_schritt_ende_meine, 20261204201990) → { schritte: [{ vorgang, ablauf, name, nr, anzahl,
 *  titel, frist }] } ou { fehler, code } (55000 clé serveur AUS ; 42501). AUS : rien n'est appelé. */
export async function meineNetzSchritte({ client = null } = {}) {
  if (!zwillingSchrittEndeAn()) return { fehler: "Erledigt ist ausgeschaltet.", code: "55000" };
  try {
    const supabase = client || bancClient || (await import("../../supabase.js")).supabase;
    const { data, error } = await supabase.rpc("netz_schritt_ende_meine");
    if (error) return { fehler: error.message || "Nicht gelesen.", code: error.code || null };
    return istObj(data) && Array.isArray(data.schritte) ? data : { fehler: "Nicht gelesen.", code: null };
  } catch { return { fehler: "Nicht gelesen.", code: null }; }
}
