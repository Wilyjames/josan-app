// ============================================================
//  V2 · ANSICHT · tausch/tauschEcht.js (compte 2, I161d ; déplacé I161e depuis ausfuehrung/lesen/ : un moteur n'importe ni anschluss/appStand ni propagation/, architektur-16-1-2 règles 3 et 5) — LE LECTEUR RÉEL des échanges acceptés pour R57
//  (concept §18.4 : « Échange accepté, encore absent du plan … Statut « accepté · à inscrire » … La clôture attend l'écriture
//  confirmée »). Moteur : wirkung.js `tauschStand` (inchangé). Clé `concept:v2_tausch_echt_1219`, livrée AUS ; agit seulement
//  avec `concept:v2_echte_daten_1217` AN. AUS (l'une des deux) : `tauschEchtLesen` rend `{ aus: true }` sans rien lire. Aucun
//  fichier de l'app n'importe ce fichier : app identique à l'octet. Fiche docs/schalter/concept-v2-tausch-echt-1219.md.
//  Source : les demandes `state:sonstige_antraege` que l'app a DÉJÀ chargées et déposées dans appStand (`antraege`,
//  anschluss/appStand.js, même clé echte_daten). Rien n'est lu en base ici. Le statut est celui qu'écrit l'app
//  (antraege/logic.js:82 ANTRAG_STATUS, cité sans importer ce fichier, dont le graphe tire la paie) :
//   · « genehmigt » = l'échange est accepté ; « umgesetzt » = « le Tausch est inscrit dans le plan » (logic.js:109),
//     écrit par repository.tauschUmsetzen → « Im Plan eingetragen », clôture ;
//   · abgelehnt / abgezogen / entfallen / beantragt / kollege / pruefung / rueckfrage : pas un échange accepté, non listé.
//  Aucune version de plan n'est enregistrée à l'acceptation : « Planänderung seit der Zustimmung: nicht gemessen », jamais
//  un faux « unverändert ». Affiché : le jour de la Schicht et le statut. JAMAIS un nom, un motif (`grund`), une Baustelle.
//  Profils : DETAIL.personal (einsatzleiter, teamleiter, chefin) ; Mitarbeiter et tout autre profil : rien n'est lu.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { appStand } from "../../anschluss/appStand.js";
import { DETAIL } from "../../propagation/sichtbarkeit.js";
import { tauschStand } from "../../ausfuehrung/wirkung.js";

export const V2_TAUSCH_ECHT = "concept:v2_tausch_echt_1219";
const ECHTE_DATEN = "concept:v2_echte_daten_1217";
const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const tauschEchtAn = () => an(V2_TAUSCH_ECHT) && an(ECHTE_DATEN);
const txt = (v) => (v == null ? "" : String(v)).trim();
export const darfTausch = (profil) => DETAIL.personal.includes(txt(profil));

export const NICHT_GELESEN = "Tausch: nicht gelesen";
export const KEIN_RECHT = "Keine Berechtigung für Tausch-Anträge: hier wird nichts angezeigt.";
export const PLAN_VERSION = "Planänderung seit der Zustimmung: nicht gemessen";
const AKZEPTIERT = new Set(["genehmigt", "umgesetzt"]);
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Le jour de la Schicht : schichtRef.datum (AAAA-MM-JJ), sinon « Woche ab <weekTag> » ; jamais un libellé libre. */
export function tagText(ref) {
  const d = txt(ref && ref.datum).slice(0, 10);
  if (ISO.test(d)) return `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
  const w = txt(ref && ref.weekTag).slice(0, 10);
  return ISO.test(w) ? `Woche ab ${w.slice(8, 10)}.${w.slice(5, 7)}.${w.slice(0, 4)}` : "Schicht ohne Datum";
}

/** PUR : les demandes déposées → les échanges acceptés et leur statut (tauschStand). `null` si la liste n'est pas lue. */
export function tauschZeilen(antraege) {
  if (!Array.isArray(antraege)) return null;
  return antraege
    .filter((a) => a && a.typ === "tausch" && !a.geloescht && AKZEPTIERT.has(txt(a.status)))
    .map((a) => {
      const s = tauschStand({ akzeptiert: true, imPlan: txt(a.status) === "umgesetzt" });
      return { tag: tagText(a.schichtRef), sortier: txt(a.schichtRef && (a.schichtRef.datum || a.schichtRef.weekTag)), stand: s.stand, abschluss: s.abschluss,
        text: s.abschluss ? s.text : `${s.text} · ${PLAN_VERSION}` };
    })
    .sort((x, y) => (x.sortier < y.sortier ? -1 : x.sortier > y.sortier ? 1 : 0))
    .map(({ sortier, ...z }) => z);
}

/** → { aus: true } | { aus: false, recht: false, text } | { aus: false, recht: true, gelesen: false, text }
 *    | { aus: false, recht: true, gelesen: true, zeilen, text } */
export function tauschEchtLesen({ profil = "", stand = undefined } = {}) {
  if (!tauschEchtAn()) return { aus: true };
  if (!darfTausch(profil)) return { aus: false, recht: false, text: KEIN_RECHT };
  let s = stand;
  if (s === undefined) { try { s = appStand(); } catch { s = null; } }
  const zeilen = tauschZeilen(s && s.antraege);
  if (!zeilen) return { aus: false, recht: true, gelesen: false, text: NICHT_GELESEN };
  const offen = zeilen.filter((z) => !z.abschluss).length;
  return { aus: false, recht: true, gelesen: true, zeilen,
    text: `${zeilen.length} akzeptierte${zeilen.length === 1 ? "r" : ""} Tausch${zeilen.length === 1 ? "" : "e"} · ${offen} noch einzutragen · ${zeilen.length - offen} im Plan eingetragen` };
}
