// ============================================================
//  27.10.2026 — L'IA DU JOSAN-ASSISTENT : LE CONTRAT ENTRE L'APPAREIL ET LE
//  SERVEUR (supabase/functions/assistent-ki). Pur.
//
//  Le modèle a UN métier : reformuler une phrase que le moteur local n'a pas
//  comprise en une phrase de la maison — une de celles que le Faktenraum ou
//  le livre des ordres savent lire. Il ne répond pas, il ne calcule pas, il
//  n'écrit rien : la phrase revient, le moteur la relit avec les droits de
//  l'utilisateur, et un ordre attend toujours son « oui ».
//
//  Ce qui part : la phrase pseudonymisée (lib/ki/pseudonym.js), la langue,
//  la date du jour (pour « demain »), les phrases-modèles ci-dessous — qui ne
//  portent que des jetons. Ce qui revient : `{ art, satz }`, vérifié ici.
// ============================================================
import { jetonsVon } from "./pseudonym.js";

export const KI_MAX_FRAGE = 400;
export const KI_MAX_SATZ = 240;

/** Les phrases que le moteur local sait lire, une par famille et par ordre.
 *  Elles portent des jetons, jamais un nom de la maison. */
export const KI_BEISPIELE = Object.freeze([
  "Wer arbeitet am 28.10.2026?",
  "Wer ist morgen frei?",
  "Wer ist heute krank?",
  "Wer kann am 2.10. die SA in ⟦B1⟧ machen?",
  "Wer kann am 2.10. von 22 bis 6 Uhr in ⟦B1⟧?",
  "Bereite den LN der KW 40 für ⟦K1⟧ vor",
  "Was fehlt mir noch?",
  "Welche Abweichungen sind offen?",
  "Welche Maßnahme ist überfällig?",
  "Was ist bei ⟦B1⟧ offen?",
  "Erinnere ⟦P1⟧ an seine Bestätigung.",
  "Erinnere alle, die noch nicht bestätigt haben.",
  "Erinnere alle, deren Nachweis bald abläuft.",
  "Plane ⟦P1⟧ am 6.10. in ⟦B1⟧ als SA.",
  "Schick dem Team in ⟦B1⟧ eine Nachricht.",
  "Sag mir, wenn der LN von ⟦B1⟧ da ist.",
  "Sag der Dispo, dass ich krank bin.",
  "Zeig mir die offenen Abweichungen.",
]);

/** 24.12.2026 (kom-a3) — le second métier du serveur : un message allemand dans la langue d'une personne. Mêmes jetons, mêmes limites. */
export const KI_MAX_TEXT = 600;
export const KI_ZIELE = Object.freeze({ fr: "Französisch", en: "Englisch", tr: "Türkisch", pl: "Polnisch", ro: "Rumänisch" });
export const uebersetzungAnfrage = (text, ziel) => ({ aufgabe: "uebersetzen", text: String(text == null ? "" : text).trim(), ziel });
const zahlen = (t) => (t.replace(/⟦[A-Z]\d{1,3}⟧/g, " ").match(/\d+/g) || []).map(Number).filter((z) => z > 0).sort((a, b) => a - b).join(",");
/** Chaque jeton et chaque nombre (une heure, une date) doit revenir, ni plus ni moins ; sinon `null` et rien ne part. */
export function uebersetzungLesen(antwort, quelle = "") {
  if (!antwort || antwort.art !== "uebersetzung") return null; const text = String(antwort.text == null ? "" : antwort.text).trim();
  return text && text.length <= 2 * KI_MAX_TEXT && !/\[…\]/.test(text) && jetonsVon(text).sort().join() === jetonsVon(quelle).sort().join() && zahlen(text) === zahlen(quelle) ? text : null;
}

const ARTEN = new Set(["umschreibung", "auswahl", "fehlt", "unklar"]);

/** La demande, prête à partir. */
export function kiAnfrage({ frage, sprache = "de", heute = null, beispiele = null, woerter = null } = {}) {
  const f = String(frage == null ? "" : frage).trim().slice(0, KI_MAX_FRAGE);
  return {
    frage: f,
    sprache: String(sprache || "de").slice(0, 5),
    heute: heute ? String(heute).slice(0, 10) : null,
    beispiele: Array.isArray(beispiele) && beispiele.length ? beispiele : [...KI_BEISPIELE],   // S5 24.12 : les phrases du profil les plus proches (beispiele1224.js) ; sans elles, les modèles fixes
    ...(Array.isArray(woerter) && woerter.length ? { woerter } : {}),
  };
}

/**
 *  La réponse du serveur, lue et JUGÉE. Rend `null` quand elle ne tient pas
 *  le contrat : forme inconnue, phrase vide ou trop longue, ou un jeton que
 *  la question ne portait pas (le modèle n'invente pas de personne).
 */
export function kiAntwortLesen(antwort, frageMitJetons = "") {
  if (!antwort || typeof antwort !== "object" || !ARTEN.has(antwort.art)) return null;
  if (antwort.art === "unklar") return { art: "unklar" };
  const erlaubt = new Set(jetonsVon(frageMitJetons));
  const gilt = (x) => { const t = String(x == null ? "" : x).trim(); return t && t.length <= KI_MAX_SATZ && jetonsVon(t).every((j) => erlaubt.has(j)) ? t : ""; };
  if (antwort.art === "auswahl") {   // deux lectures possibles : Wily demande laquelle
    const saetze = [...new Set((Array.isArray(antwort.saetze) ? antwort.saetze : []).map(gilt).filter(Boolean))].slice(0, 3);
    return saetze.length > 1 ? { art: "auswahl", saetze } : saetze.length ? { art: "umschreibung", satz: saetze[0] } : null;
  }
  if (antwort.art === "fehlt") { const sinn = gilt(antwort.sinn); return sinn ? { art: "fehlt", sinn } : null; }   // compris, mais Wily ne sait pas encore le faire
  const satz = gilt(antwort.satz), sicher = Number(antwort.sicher);
  return satz ? { art: "umschreibung", satz, ...(antwort.sicher != null && Number.isFinite(sicher) ? { sicher } : {}) } : null;
}
