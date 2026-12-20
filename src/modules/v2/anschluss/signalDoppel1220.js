// ============================================================
//  V2 · ANSCHLUSS · signalDoppel1220.js (compte 3, lot K-CONCEPT-LOTS n°1, 20.12.2026) — CONCEPT 13.3 (l. 958) :
//  « Éviter un deuxième producteur de fait qui créerait une alerte concurrente. »
//  Le doublon : le serveur (R10, zwilling_fakten, objekt_ref « <semaine>:<bloc>:<jour> ») et le verdict V2
//  (objektRef « schicht|<semaine>|<bloc>|<jour> ») parlent de LA MÊME Schicht sous deux références : dossiersBilden ouvre
//  alors deux dossiers, et « Meine Signale » montre deux lignes pour un seul fait.
//  Clé fix:v2_signal_doppel_1220 (AUS par défaut). AN : le fait du serveur prend la référence V2 de la Schicht, SEULEMENT si
//  un événement V2 existe déjà pour CET identifiant exact (jamais par texte, jamais par nom : concept 5.4). Un seul dossier,
//  deux causes, une seule ligne. AUS : le même tableau (même objet), l'appel d'hier à l'octet.
//  PUR : aucune horloge, aucune lecture réseau, aucune écriture. Aucun motif, aucun nom, aucune paie.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_SIGNAL_DOPPEL_SCHALTER = "fix:v2_signal_doppel_1220";

/** Vrai seulement si la clé dit « an » (carte passée, sinon la carte read_from déjà lue). Toute erreur = AUS. */
export function v2SignalDoppelAn(karte) {
  try {
    if (karte && typeof karte === "object") return karte[V2_SIGNAL_DOPPEL_SCHALTER] === "an";
    return schalterAn(V2_SIGNAL_DOPPEL_SCHALTER) === true;
  } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const SERVER_SCHICHT = /^(.+):(\d+):(\d+)$/;

/**
 * Les événements, le fait serveur d'une Schicht rattaché à la référence V2 de cette Schicht.
 * @param ereignisse  événements bruts (ereignisseAusEchten + ereignisseAusFakten)
 * @returns un NOUVEAU tableau si au moins un fait est rattaché, sinon le tableau reçu (même objet)
 */
export function schichtFaktenAngleichen(ereignisse) {
  if (!Array.isArray(ereignisse)) return ereignisse;
  const v2 = new Set();
  for (const e of ereignisse) {
    if (e && e.kanal !== "server" && txt(e.objektArt) === "schicht" && txt(e.objektRef).startsWith("schicht|")) v2.add(txt(e.objektRef).slice(8));
  }
  if (!v2.size) return ereignisse;
  let geaendert = false;
  const out = ereignisse.map((e) => {
    if (!e || e.kanal !== "server" || txt(e.objektArt) !== "schicht") return e;
    const m = SERVER_SCHICHT.exec(txt(e.objektRef));
    if (!m) return e;
    const eng = `${m[1]}|${m[2]}|${m[3]}`;
    if (!v2.has(eng)) return e;
    geaendert = true;
    const ids = Array.isArray(e.engagementIds) ? e.engagementIds : [];
    return { ...e, objektRef: `schicht|${eng}`, engagementIds: [...new Set([...ids, eng])] };
  });
  return geaendert ? out : ereignisse;
}
