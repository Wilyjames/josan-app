// ============================================================
//  L1 v2 · 30.11.2026 (C25-VERF) — LA RÉPONSE À « {name} fragen » A UN CANAL.
//
//  Constat (INVENTAIRE NUIT-1130, C25) : le Planungsassistent pose au
//  Mitarbeiter la cloche `verfuegbarkeit_anfrage` (faktenraum.js, frageGeste,
//  id `assistent:verfuegbarkeit:<maId>:<datum>`). Il répond dans « Profil »
//  (MEINE VERFÜGBARKEIT, `cycVerf` d'App.jsx) — et RIEN ne revenait à la
//  Disposition, et la demande restait dans sa cloche.
//
//  Sous read_from["assistent:verfuegbarkeit_antwort_glocke_1130"] = "an" :
//  quand le Mitarbeiter touche un jour, la demande de CE jour se retire (sa
//  propre copie : `glocke_zurueckziehen` le permet à un compte Mitarbeiter) ;
//  si une demande ouverte a vraiment été retirée, la cloche « Verfügbarkeit
//  beantwortet » part à dispo:einsatzleiter (adresse permise par E1,
//  absender.js). Sans demande ouverte : rien ne part (aucun bruit à chaque clic).
//  La cloche ne porte PAS la valeur choisie : le Mitarbeiter peut encore la
//  changer d'un clic, la Disposition la lit à sa source (state:verf).
//  AUS : rien (le geste d'hier). Aucune donnée de paie.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

export const VERF_ANTWORT_SCHALTER = "assistent:verfuegbarkeit_antwort_glocke_1130";
export function verfAntwortAn() { try { return schalterAn(VERF_ANTWORT_SCHALTER) === true; } catch { return false; } }

export const verfAnfrageId = (maId, datum) => `assistent:verfuegbarkeit:${maId}:${datum}`;
export const verfAntwortId = (maId, datum) => `assistent:verfuegbarkeit-antwort:${maId}:${datum}`;

const txt = (v) => (v == null ? "" : String(v).trim());
const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : txt(iso); };

/** La cloche de réponse, pour la Disposition. */
export function verfAntwortMeldung({ maId, name = "", datum }) {
  const wer = txt(name) || "Ein Mitarbeiter";
  return {
    id: verfAntwortId(maId, datum),
    an: "dispo:einsatzleiter", typ: "verfuegbarkeit_beantwortet", prioritaet: "info",
    titel: "Verfügbarkeit beantwortet",
    text: `${wer} hat die Verfügbarkeit für den ${tagDe(datum)} eingetragen.`,
    stuecke: { datum: txt(datum), maId: txt(maId) },
    ziel: { view: "plan" },
  };
}

/**
 * Le Mitarbeiter a touché le jour `datum` de SA disponibilité.
 * → { lauf: "aus" | "ohne_kennung" | "ohne_anfrage" | "gesendet" }
 */
export async function verfuegbarkeitBeantwortet({ maId, name = "", datum, repo = notificationsRepository } = {}) {
  if (!verfAntwortAn()) return { lauf: "aus" };
  if (!txt(maId) || !txt(datum)) return { lauf: "ohne_kennung" };
  const r = await repo.zurueckziehen(verfAnfrageId(txt(maId), txt(datum)));
  if (!(r && Number(r.entfernt) > 0)) return { lauf: "ohne_anfrage" };
  const n = await repo.sende(verfAntwortMeldung({ maId: txt(maId), name, datum: txt(datum) }));
  return { lauf: "gesendet", id: (n && n.id) || verfAntwortId(txt(maId), txt(datum)) };
}
