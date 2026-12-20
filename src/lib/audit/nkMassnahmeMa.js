// ============================================================
//  L7 v2 · 30.11.2026 (C38, décision de la propriétaire, vague 2) — LE MITARBEITER NOMMÉ RESPONSABLE
//  D'UNE MESURE L'APPREND.
//
//  Le responsable d'une Maßnahme se choisit dans l'annuaire des Mitarbeiter (NkRegister.jsx, par son
//  NOM). La cloche « Maßnahme eingetragen » ne partait qu'au cercle du bureau (NK_MELDEN_AN) : celui
//  qui devait agir n'était pas prévenu. Décision : une SIMPLE cloche d'information à `ma:<id>` ; la
//  déclaration de la correction reste au QM (korrekturMelden, inchangé — le Mitarbeiter n'a pas le registre).
//
//  Sous la clé NEUVE `qm:massnahme_ma_glocke_1130` ("an" seul allume) :
//   · `nkVerantwortlichArg(mitarbeiter, name)` : `{ verantwortlichId }` quand UN SEUL Mitarbeiter porte ce
//     nom (deux homonymes : personne n'est sonné plutôt que le mauvais) ;
//   · `nkMassnahmeMaNach(verantwortlichId, lauf)` : après une mesure écrite, la cloche
//     `nk-massnahme-ma:<NK>:<mesure>` en TÂCHE DE FOND (la mesure n'attend jamais la cloche).
//  La cloche ne porte ni le titre du dossier, ni sa cause, ni aucun nom : la mesure et sa Frist.
//  Clé éteinte (ou carte illisible) : `{}` et le lauf lui-même — octet pour octet.
//  Fichier à part : nichtkonformitaeten.js est cité par numéro de ligne.
//  Fiche : docs/schalter/qm-massnahme-ma-glocke-1130.md. Banc : src/__tests__/l7-1130/l7-v2-nk-massnahme-ma.test.js.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean } from "../format.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

export const NK_MASSNAHME_MA_SCHALTER = "qm:massnahme_ma_glocke_1130";
export function nkMassnahmeMaAn() { try { return schalterAn(NK_MASSNAHME_MA_SCHALTER) === true; } catch { return false; } }

/** L'argument à joindre au geste « Maßnahme festhalten » : `{ verantwortlichId }` ou `{}`. */
export function nkVerantwortlichArg(mitarbeiter, name, an = nkMassnahmeMaAn()) {
  const n = clean(name);
  if (!an || !n) return {};
  const treffer = (Array.isArray(mitarbeiter) ? mitarbeiter : []).filter((m) => m && clean(m.id) && clean(m.name) === n);
  return treffer.length === 1 ? { verantwortlichId: clean(treffer[0].id) } : {};
}

const tagDe = (f) => String(f || "").replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, "$3.$2.$1");

/** La cloche d'information du responsable, ou null. */
export function nkMassnahmeMaMeldung(nk, m, maId) {
  const ma = clean(maId);
  if (!ma || !clean(nk && nk.id) || !clean(m && m.id)) return null;
  return { id: `nk-massnahme-ma:${clean(nk.id)}:${clean(m.id)}`, an: `ma:${ma}`, typ: "nichtkonformitaet", prioritaet: "info",
    titel: "Dir wurde eine Maßnahme übertragen",
    text: `${clean(m.text)}${clean(m.frist) ? " · Frist " + tagDe(m.frist) : ""} · Die Erledigung meldet das Qualitätsmanagement.` };
}

/** Après la mesure écrite : sonne le responsable en tâche de fond. Clé éteinte ou sans id : rend `lauf` tel quel. */
export function nkMassnahmeMaNach(verantwortlichId, lauf) {
  if (!nkMassnahmeMaAn() || !clean(verantwortlichId)) return lauf;
  return Promise.resolve(lauf).then((r) => {
    const m = r && !r.refus && r.art === "massnahme" && r.massnahme
      ? nkMassnahmeMaMeldung(r.nichtkonformitaet, r.massnahme, verantwortlichId) : null;
    if (m) void Promise.resolve().then(() => notificationsRepository.sende(m))
      .catch((e) => { console.warn("[nichtkonformitaet] Glocke an den Verantwortlichen", e); });
    return r;
  });
}
