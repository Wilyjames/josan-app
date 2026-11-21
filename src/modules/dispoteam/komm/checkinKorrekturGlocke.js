// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — UN CHECK-IN CORRIGÉ À QUATRE YEUX SE DIT AU MITARBEITER.
//  OUI de M3 (bus 607w, point 5). Constat : bus qihx.
//
//  Disposition › Team › Postfach › Aktionen : un Prüfer propose une autre heure pour un check-in, un AUTRE
//  Prüfer la « übernimmt » (team_checkin_pruefung_entscheiden, 20261108270600). L'heure effective du
//  Mitarbeiter change — et rien ne le lui disait.
//
//  Sous la clé : à la décision NEUVE « übernommen », une cloche part vers ma:<lui>, EN TÂCHE DE FOND
//  (règle du train n°1 : le geste n'attend jamais la porte des cloches et n'en reçoit aucune erreur).
//  La cloche dit QUE la correction a eu lieu, pour quel champ et quel jour, et renvoie à « Heute ».
//  AUCUNE heure (ni l'ancienne ni la nouvelle), aucun montant, aucun motif, aucun nom de Prüfer :
//  le texte est celui que M3 a vu (bus sf2x). Rien à « verworfen », rien à la proposition.
//
//  Ce fichier n'écrit AUCUN temps : le serveur seul décide de la correction. PostfachAktionen.jsx est cité
//  par numéro de ligne : deux lignes y sont REMPLACÉES (l'import et « Übernehmen »), il garde ses 101 lignes.
//  Fiche : docs/schalter/zeit-checkin-korrektur-glocke-1121.md
//  Bancs : src/__tests__/m8-nuit-1121/checkin-korrektur-glocke{,-tabellen-pglite}.test.js
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { kommWelt } from "../../../lib/demo/kommWelt.js";
import { notificationsRepository } from "../../notifications/repository.js";

export const CHECKIN_KORREKTUR_GLOCKE_SCHALTER = "zeit:checkin_korrektur_glocke_1121";
/** Le seul lecteur de la clé ; seule la valeur "an" allume, toute erreur de lecture = AUS. */
export function checkinKorrekturGlockeAn() { try { return schalterAn(CHECKIN_KORREKTUR_GLOCKE_SCHALTER) === true; } catch { return false; } }

const FELD = { unterwegs: "Unterwegs", vor_ort: "Vor Ort", feierabend: "Feierabend" };
const HINWEIS = "Fragen? Melde dich bei deiner Einsatzleitung.";
/** Le jour de BERLIN d'un instant ISO, « TT.MM.JJJJ » ; illisible → "". */
function tagBerlin(iso) {
  const d = new Date(iso || "");
  if (Number.isNaN(d.getTime())) return "";
  try { return d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }); } catch { return ""; }
}

/** La cloche d'une correction übernommen, ou null (personne ou correction inconnue). Pur. `p` : la PRUEFUNG_ZEILE de l'écran. */
export function checkinKorrekturMeldung(maId, p) {
  const ma = String(maId || "").trim(), id = String((p && p.korrektur) || "").trim();
  if (!ma || !id) return null;
  const feld = FELD[p.feld], tag = tagBerlin(p.neu);
  return { an: "ma:" + ma, typ: "checkin_korrigiert", prioritaet: "wichtig", id: "checkin-korrektur:" + id,
    titel: "Dein Check-in wurde korrigiert",
    text: feld && tag ? `${feld} am ${tag} — die Disposition hat die Uhrzeit berichtigt. ${HINWEIS}`
      : `Die Disposition hat eine Uhrzeit deines Check-ins berichtigt. ${HINWEIS}`,
    ziel: { tab: "heute" } };
}

/** Fait sonner sans attendre. Ne lève jamais, ne rend rien. Clé éteinte, monde « komm », décision déjà prise : rien. */
export function checkinKorrekturGlocke(maId, p, antwort, repo = notificationsRepository) {
  if (!checkinKorrekturGlockeAn() || kommWelt()) return;
  if (!antwort || antwort.ergebnis !== "uebernommen" || antwort.neu === false) return;
  const m = checkinKorrekturMeldung(maId, p);
  if (!m || !repo) return;
  void Promise.resolve().then(() => repo.sende(m))
    .catch((e) => { console.warn("[komm] Glocke der Check-in-Korrektur", e); });
}

/** « Übernehmen » de l'écran : la décision du serveur, telle quelle (mêmes arguments, même retour, mêmes
 *  erreurs), puis — sous la clé — la cloche en tâche de fond. */
export async function korrekturUebernehmen(aktionen, maId, p, o) {
  const antwort = await aktionen.entscheiden(p.korrektur, "uebernommen", null, o);
  checkinKorrekturGlocke(maId, p, antwort);
  return antwort;
}
