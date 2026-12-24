// ============================================================
//  Nuit 21.11.2026 · M8.personal — LE CARTON « DOKUMENT ANGEFORDERT » RESTE JUSQU'À LA PIÈCE.
//
//  P006-F4 (11.11) : le carton du profil s'éteint dès que l'homme a LU sa cloche
//  — à l'époque rien d'autre ne le retirait. « Alle als gelesen markieren » ferme
//  donc la réclamation d'une pièce qui n'est toujours pas au dossier.
//  Sous `verwaltung:anforderung_erledigt_1121` la pièce enregistrée RETIRE la
//  cloche (verwaltung/anforderungGlocke.js) : le carton peut alors vivre aussi
//  longtemps que la cloche existe, lue ou non.
//
//  INTERRUPTEUR `ma:anforderung_karte_bis_dokument_1121`, AUS (règle de M6 :
//  un lot qui change ce que le travailleur voit se ferme derrière une clé neuve).
//   · AUS (défaut) : aujourd'hui — le carton ne montre que les cloches NON lues ;
//   · « an » ET `verwaltung:anforderung_erledigt_1121` « an » : le carton montre
//     toute réclamation dont la cloche existe encore.
//  La clé SEULE ne fait rien : sans le retrait par la pièce, le carton ne
//  s'éteindrait plus jamais (le défaut d'avant P006-F4).
//  Le nom de la seconde clé est répété ici (pas importé) : ce lot ne dépend
//  d'aucun fichier de l'autre branche.
//  Fiche : docs/schalter/ma-anforderung-karte-bis-dokument-1121.md
//  Banc : src/__tests__/nuit-1121-personal/anforderung-karte-bleibt.test.js
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { offeneStuecke, sammelText } from "../verwaltung/anforderungSammeln.js";

export const KARTE_BIS_DOKUMENT = "ma:anforderung_karte_bis_dokument_1121";
const ANFORDERUNG_ERLEDIGT = "verwaltung:anforderung_erledigt_1121";

/** Le seul lecteur des deux clés ; toute erreur de lecture = AUS. */
export function karteBisDokumentAn() {
  try { return schalterAn(KARTE_BIS_DOKUMENT) === true && schalterAn(ANFORDERUNG_ERLEDIGT) === true; } catch { return false; }
}

/** Les réclamations que le profil montre en carton. Pur (`an` forçable au banc). */
export function angeforderteKarten(glocken, { an = karteBisDokumentAn() } = {}) {
  return (Array.isArray(glocken) ? glocken : []).filter((n) => n && n.typ === "dokument_angefordert" && (an || !n.gelesen_am));
}

/** JUMEAU-2 (24.12.2026) : une demande de plusieurs pièces (verwaltung/anforderungSammeln.js) → la carte dit ce qui MANQUE ENCORE ; tout est là : pas de carte. Une demande simple passe telle quelle. */
export function listeAlsKarte(n, verw) {
  if (!n || !Array.isArray(n.stuecke) || !n.stuecke.length) return n;
  const docs = verw && Array.isArray(verw.maDokumente) ? verw.maDokumente : [], typen = verw && Array.isArray(verw.dokumentTypen) ? verw.dokumentTypen : [], offen = offeneStuecke(n, docs);
  return !offen.length ? null : offen.length === n.stuecke.length ? n : { ...n, stuecke: offen, text: sammelText(offen, (id) => typen.find((x) => x && x.id === id && !x.deletedAt) || null) };
}
