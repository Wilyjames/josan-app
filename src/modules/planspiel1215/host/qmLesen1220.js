// ============================================================
//  PS-C5 · 20.12.2026 — LES LECTURES DE L'INTÉRIEUR « QM » : auditmappen, schulungen, unfaelle
//  (clé fix:planspiel_innen_qm_lesen_1220, AUS par défaut ; fiche docs/schalter/fix-planspiel-innen-qm-lesen-1220.md).
//  Rapport PLANSPIEL-PROD-1220 §2.3 et §4 point 12 : ces sources n'avaient aucune lecture dans l'hôte et restaient « nicht gelesen ».
//  · auditmappen = auditMappeRepository.liste() (dépôt de lecture, nurLesen) — extrait : id, « in Vorbereitung », période. Ni titre,
//      ni constats, ni Gleissicherung, ni les Mappen retirées.
//  · schulungen  = l'extrait de state:verwaltung (host/verwaltungLesen1220.js, JAMAIS la Personalakte) — id, personne, date, échéance ;
//      ni thème, ni coût. Seulement avec l'écran « schulungen ».
//  · unfaelle    = arbeitsunfallRepository.verbandbuch() (RPC verbandbuch_lesen, STABLE, droit serveur lesen.verbandbuch ; sans ce
//      droit elle refuse et la source reste « nicht gelesen ») — extrait : id, jour, Baustelle, « offen » ou « abgeschlossen ».
//      JAMAIS : la personne (ma_id, ma_name), le déroulement, la partie du corps, le témoin, la photo, l'arbeitsunfaehig, l'e-mail.
//      Aucun motif médical, aucun motif d'absence, aucun nom.
//  · einweisungen : PAS lue ici (voir la fiche) — elle ne se dérive que d'un fichier de la paie ; elle reste « nicht gelesen ».
//  LECTURE SEULE : aucune écriture, aucun rpc d'écriture, aucune file d'envoi, aucune minuterie. Aucune paie, aucun Projekte.
//  Lecture en échec, refusée ou illisible → null → « nicht gelesen » (jamais 0). Liste vide réelle → liste vide : « 0 … » réel.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { darfInnen } from "../lesen/innen/_innen.js";
import { verwaltungLesen1220 } from "./verwaltungLesen1220.js";

export const QM_LESEN_SCHALTER = "fix:planspiel_innen_qm_lesen_1220";   // littérale : scripts/messung-schalter-manifest.mjs la lit

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const text = (v) => (typeof v === "string" ? v : v == null ? "" : String(v));
const tagFmt = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
/** Le jour (AAAA-MM-JJ) d'un instant, à Berlin ; null si illisible. */
const berlinTag = (v) => { const d = new Date(v); return v && !Number.isNaN(d.getTime()) ? tagFmt.format(d) : null; };

export function qmLesenAn(an = schalterAn) {
  try { return an(QM_LESEN_SCHALTER) === true; } catch { return false; }
}

/** auditMappeRepository.liste() → [{ id, status, von, bis }] ; une Mappe retirée ne sort pas ; null si ce n'est pas une liste. */
export function auditmappenAuszug(liste) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((m) => istObj(m) && text(m.id) && !m.zurueckgezogen).map((m) => {
    const z = istObj(m.auswahl) && istObj(m.auswahl.zeitraum) ? m.auswahl.zeitraum : {};
    return { id: text(m.id), status: "in Vorbereitung", von: text(z.von).slice(0, 10) || null, bis: text(z.bis).slice(0, 10) || null };
  });
}

/** arbeitsunfallRepository.verbandbuch() → [{ id, datum, baustelle, status }] ; null si ce n'est pas une liste. LISTE BLANCHE. */
export function unfaelleAuszug(liste) {
  if (!Array.isArray(liste)) return null;
  return liste.filter((u) => istObj(u) && text(u.id) && !u.archiviert_am).map((u) => ({
    id: text(u.id), datum: berlinTag(u.unfall_am), baustelle: text(u.baustelle),
    status: u.bearbeitet_am ? "abgeschlossen" : "offen",
  }));
}

/**
 * Les lectures ajoutées au domaine « qm » : nom attendu par le lecteur → ({ rechte }) => la source (ou null).
 * `lesen` : { mappen, verbandbuch, verwaltung } pour les bancs ; par défaut, les dépôts de lecture de l'app.
 */
export function jeQmBauen({ lesen = {} } = {}) {
  const mappen = lesen.mappen || (async () => { const { auditMappeRepository } = await import("../../../data/repositories/auditMappe.js"); return auditMappeRepository.liste(); });
  const verbandbuch = lesen.verbandbuch || (async () => { const { arbeitsunfallRepository } = await import("../../arbeitsunfall/repository.js"); return arbeitsunfallRepository.verbandbuch(); });
  const verwaltung = lesen.verwaltung || (() => verwaltungLesen1220());
  const sicher = (f) => Promise.resolve().then(f).then((r) => (r == null ? null : r), () => null);
  return Object.freeze({
    qm: {
      auditmappen: ({ rechte } = {}) => (darfInnen(rechte, ["auditmappe"]) ? sicher(mappen).then(auditmappenAuszug) : null),
      schulungen: ({ rechte } = {}) => (darfInnen(rechte, ["schulungen"]) ? sicher(verwaltung).then((a) => (a && Array.isArray(a.schulungen) ? a.schulungen : null)) : null),
      unfaelle: () => sicher(verbandbuch).then(unfaelleAuszug),
    },
  });
}
export const JE_QM_1220 = jeQmBauen();
