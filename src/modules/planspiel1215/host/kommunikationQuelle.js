// ============================================================
//  PS-C3 1220 (clé fix:planspiel_innen_kommunikation_lesen_1220) — LES SOURCES `nachrichten` ET `faeden` DE L'INTÉRIEUR « KOMMUNIKATION ».
//  Rapport PLANSPIEL-PROD-1220 § 4 point 8 : l'intérieur était vide, faute de lecture. Ici, LA MÊME lecture que l'écran Dispo-Team
//  (sGet de `state:dispomsgs`, comme legacy/App.jsx « lade »), puis RÉDUITE AUX EN-TÊTES :
//   · gardés : la clé du fil, art, ts, dringend, aufgabe.erledigt (booléen dérivé de aufgabe.status) ;
//   · JAMAIS passés : text, titel, von, fromName, an, cc, email, anhang, dateiName, reaktionen, antworten, zitat, verweis, audio.
//     (La clé du fil est calculée ici, en mémoire, avec les adresses des participants ; le lecteur la remplace par une empreinte,
//      un fil direct n'est jamais nommé.)
//  DROITS DE L'APP : (1) le droit « nachrichten » de la matrice (roles.js darfSchreiben, sans trace de refus) — un profil sans ce droit,
//  hors session ou sans profil (un Mitarbeiter) : « nicht gelesen » ; (2) seulement les fils où la personne connectée est
//  PARTICIPANTE (comme l'écran, qui ne montre que « moi ↔ un collègue ») : un fil d'autrui n'est jamais lu, pour aucun profil ;
//  (3) une Erinnerung encore « geplant » n'est visible que pour son auteur (sichtbarFuer, comme l'écran) ; (4) une Nachricht
//  zurückgezogen n'est pas comptée.
//  Identité inconnue, lecture en échec ou valeur qui n'est pas une liste → null → le lecteur dit « nicht gelesen » (jamais 0 inventé).
//  Une liste vide lue = 0 réel. LECTURE SEULE : aucune écriture, aucun « gelesen », aucune file d'envoi, aucune rpc.
// ============================================================
import { NACHRICHTEN_KEY, kennungen, em, sichtbarFuer } from "../../dispoteam/logic.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Les adresses d'un côté du message, normalisées (e-mail d'abord, sinon le compte). */
const sender = (m) => em(m.from) || em(m.fromId);
const empfaenger = (m) => {
  const mails = [...liste(m.to), ...liste(m.cc)].map(em).filter(Boolean);
  return mails.length ? mails : liste(m.toIds).map(em).filter(Boolean);
};
const alleKennungen = (m) => [em(m.from), em(m.fromId), ...liste(m.to).map(em), ...liste(m.cc).map(em), ...liste(m.toIds).map(em)].filter(Boolean);

/**
 * Réduit la liste brute aux en-têtes des fils de `ich` ({ id, email }).
 * → { nachrichten: [{ id, faden, art, ts, dringend, aufgabe }], faeden: [{ id, art }] } ou null si rien n'est lisible.
 */
export function kopfzeilen(roh, ich, jetzt = Date.now()) {
  if (!Array.isArray(roh)) return null;
  const me = kennungen(ich);
  if (!me.length) return null;
  const nachrichten = [], fadenArt = new Map();
  for (const m of roh) {
    if (!istObj(m) || m.zurueckgezogen === true) continue;
    if (!alleKennungen(m).some((k) => me.includes(k))) continue;          // un fil d'autrui n'est jamais lu
    if (!sichtbarFuer(m, ich, jetzt)) continue;                            // Erinnerung encore « geplant » : son auteur seulement
    const teil = new Set([sender(m), ...empfaenger(m)].filter(Boolean));
    if (!teil.size) continue;
    const faden = [...teil].sort().join("|");
    nachrichten.push({
      id: null, faden, art: typeof m.art === "string" ? m.art : "nachricht", ts: typeof m.ts === "string" ? m.ts : null,
      dringend: m.dringend === true, aufgabe: istObj(m.aufgabe) ? { erledigt: m.aufgabe.status === "erledigt" } : null,
    });
    fadenArt.set(faden, teil.size === 2 ? "direkt" : "gruppe");
  }
  return { nachrichten, faeden: [...fadenArt].map(([id, art]) => ({ id, art })) };
}

/** L'identité de la session : { id, email } (le compte et l'adresse de la session), sinon null. Lecture seule. */
export async function sitzungsIch() {
  try {
    const { kontoAktuell } = await import("../../../lib/storage.js");
    const { supabase } = await import("../../../supabase.js");
    const { data } = await supabase.auth.getSession();
    const u = data && data.session && data.session.user;
    const id = kontoAktuell() || (u && u.id) || "", email = (u && u.email) || "";
    return id || email ? { id, email } : null;
  } catch { return null; }
}

/** Le droit « nachrichten » de la matrice pour le profil de la session (aucune trace de refus, aucune écriture). */
export async function darfLesen() {
  try {
    const { darfSchreiben, schreibRechteAktuell, istProfil } = await import("../../../lib/roles.js");
    const { verlaufAkteur } = await import("../../../lib/verlauf.js");
    const a = verlaufAkteur();
    const drole = a && a.drole ? String(a.drole).trim() : "";
    return !!drole && istProfil(drole) && darfSchreiben("nachrichten", drole, schreibRechteAktuell()) === true;
  } catch { return false; }
}

/** La lecture brute de l'écran (state:dispomsgs), la même que legacy/App.jsx. */
export async function rohLesen() {
  const { sGet } = await import("../../../lib/storage.js");
  return sGet(NACHRICHTEN_KEY, null);
}

/**
 * Le plan de lecture de l'intérieur Kommunikation : nom attendu par le lecteur → () => la source. Les deux sources partent d'UNE
 * lecture (partagée tant qu'elle court). Les aides sont injectables pour le banc.
 */
export function kommunikationPlan({ roh = rohLesen, ich = sitzungsIch, darf = darfLesen, jetzt = () => Date.now() } = {}) {
  let laufend = null;
  const eins = () => {
    if (!laufend) {
      laufend = (async () => {
        if (!(await darf())) return null;
        const wer = await ich();
        if (!wer) return null;
        return kopfzeilen(await roh(), wer, jetzt());
      })().finally(() => { laufend = null; });
    }
    return laufend;
  };
  return Object.freeze({
    nachrichten: () => eins().then((k) => (k ? k.nachrichten : null)),
    faeden: () => eins().then((k) => (k ? k.faeden : null)),
  });
}

export const KOMMUNIKATION_PLAN = kommunikationPlan();

/** La source `name` ("nachrichten" | "faeden") du plan réel (appelée par innenQuellenJe.js#JE_KOMMUNIKATION). */
export const quelleLesen = (name) => (name === "nachrichten" || name === "faeden" ? KOMMUNIKATION_PLAN[name]() : Promise.resolve(null));
