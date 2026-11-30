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

const txt = (v) => (v == null ? "" : String(v).trim());
export const VERF_ANTWORT_SCHALTER = "assistent:verfuegbarkeit_antwort_glocke_1130";
export function verfAntwortAn() { try { return schalterAn(VERF_ANTWORT_SCHALTER) === true; } catch { return false; } }

//  F1 (M3 vague 3, 30.11.2026, C25) — L'INSTANT DE LA DEMANDE DANS L'ID. Sous glocke:keine_auferstehung_1064
//  (AN en prod), une cloche retirée n'est plus réécrite à l'identique : avec l'id fixe
//  `assistent:verfuegbarkeit:<maId>:<datum>`, une SECONDE demande du même jour (la première retirée par la
//  réponse) n'arrivait jamais, et la seconde réponse non plus. La demande porte maintenant l'instant où elle est
//  posée (`:<ms>`, faktenraum.js frageGeste) ; la réponse retire TOUTES les demandes ouvertes du jour (préfixe,
//  l'id d'avant compris) et porte l'instant de la plus récente.
export const verfAnfrageId = (maId, datum, marke = "") => `assistent:verfuegbarkeit:${maId}:${datum}` + (txt(marke) ? ":" + txt(marke) : "");
export const verfAntwortId = (maId, datum, marke = "") => `assistent:verfuegbarkeit-antwort:${maId}:${datum}` + (txt(marke) ? ":" + txt(marke) : "");
export const VERF_ANFRAGE_TYP = "verfuegbarkeit_anfrage";
/** L'instant porté par l'id d'une demande du jour (« » pour l'id d'avant, sans instant). */
const markeAus = (id, basis) => (String(id || "").startsWith(basis + ":") ? String(id).slice(basis.length + 1) : "");

const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : txt(iso); };

/** La cloche de réponse, pour la Disposition. */
export function verfAntwortMeldung({ maId, name = "", datum, marke = "" }) {
  const wer = txt(name) || "Ein Mitarbeiter";
  return {
    id: verfAntwortId(maId, datum, marke),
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
  const basis = verfAnfrageId(txt(maId), txt(datum));
  // F1 (C25) : toutes les demandes ouvertes du jour, quel que soit leur instant (le Mitarbeiter relit SES cloches)
  let ids = [], entfernt = 0;
  try {
    const r = await repo.raeumeAuf({ praefix: basis, typen: [VERF_ANFRAGE_TYP], sollIds: [] });
    ids = ((r && r.ids) || []).filter((id) => id === basis || String(id).startsWith(basis + ":"));
    entfernt = Number(r && r.entfernt) || 0;
  } catch { ids = []; entfernt = 0; }   // relecture refusée : l'id d'avant, comme hier
  if (!entfernt) {
    const r = await repo.zurueckziehen(basis);
    entfernt = Number(r && r.entfernt) || 0;
    ids = entfernt ? [basis] : [];
  }
  if (!entfernt) return { lauf: "ohne_anfrage" };
  const marke = ids.map((id) => markeAus(id, basis)).filter((m) => m !== "")
    .sort((x, y) => (Number(x) - Number(y)) || (x < y ? -1 : x > y ? 1 : 0)).pop() || "";
  const n = await repo.sende(verfAntwortMeldung({ maId: txt(maId), name, datum: txt(datum), marke }));
  return { lauf: "gesendet", id: (n && n.id) || verfAntwortId(txt(maId), txt(datum), marke) };
}
