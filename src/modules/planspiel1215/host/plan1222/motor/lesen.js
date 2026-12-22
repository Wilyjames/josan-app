// ============================================================
//  PLANSPIEL 1222 · MOTOR — les LECTURES, par les portes EXISTANTES de l'app (aucune fonction serveur neuve, aucune
//  écriture). Chacune peut tomber seule : null (« nicht gelesen »). `schon` = ce que la ville a déjà lu (PL_APP._q) : repris
//  tel quel. Profil : le moteur et les niveaux ne sont demandés que pour la Leitung ; les accidents que pour la GF.
//  La file vient du magasin de l'app (zwillingZustand) : elle est suivie en direct par motorHoeren.
// ============================================================
import { leitungRepository, steuerungRepository } from "../../../../tagesbericht/netzVorschlaege.js";
import { reglerPorten } from "../../../../zwillingRegler/etape7/stand.js";
import { AUFTRAG_PORTEN } from "../../../../../lib/vernetzung/ausfuehren.js";
import { ausfuehrerAn } from "../../../../../lib/vernetzung/leser.js";
import { zustandStand, zustandAn, zustandAbonnieren } from "../../../../zwillingZustand/zustand.js";
import { zustandLesen } from "../../../../zwillingZustand/laden.js";
import { verlaufListeGezielt } from "../../../../../lib/verlauf.js";
import { verlaufModus } from "../../../../../lib/verlaufTabelle.js";
import { verlaufGanzAus } from "../../../../../lib/verlaufGanzAus.js";
import { UNFALL_AKTION, unfallBaustelle } from "../../../../zwillingRegler/verhalten/alarmZwilling.js";
import { readFromKarte } from "../../../../../lib/schalterKarte.js";
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { DROLE_LABEL, ansichtenVon } from "../../../../../lib/roles.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";
import FICHE from "../../../lesen/fiche.gen.json";
import { ALARM_PROFIL } from "./alarm.js";
import { BEFUND_DOMAENEN } from "./befunde.js";
import { motorModell } from "./modell.js";
import { stundeAbonnieren } from "../stunde/anschluss.js";
import { zwillingZimmer } from "./zimmer.js";
import { schichtenAusWochen } from "../../../../v2/personal/lesen/wocheLesen.js";

/** Les accidents du Verlauf : seulement l'id, l'heure et la Baustelle. Vide n'est une preuve que si la table a été lue en
 *  entier (`sicher`) ; sinon null : le canal d'alarme ne dit jamais « ruhig » sans le savoir. */
export function unfaelleAus(liste, { sicher: ganz = true } = {}) {
  if (!Array.isArray(liste) || ((liste.unvollstaendig === true || !ganz) && !liste.length)) return null;
  const m = new Map();
  for (const e of liste) { if (!e || e.aktion !== UNFALL_AKTION) continue; const id = String((e.ref && e.ref.arbeitsunfallId) || e.id || e.ts); if (!m.has(id)) m.set(id, { id, ts: e.ts, baustelle: unfallBaustelle(e) || null }); }
  return [...m.values()];
}
export const MOTOR_LESER = Object.freeze({
  leitung: () => leitungRepository.lesen(),
  netzVerlauf: () => steuerungRepository.verlauf(28),
  autonomie: () => reglerPorten().autonomieLesen(),
  auftraege: () => (ausfuehrerAn() ? AUFTRAG_PORTEN.lesen({}) : null),
  stand: async () => (zustandAn() ? zustandStand() || zustandLesen() : null),
  unfaelle: async () => (verlaufGanzAus() ? null : unfaelleAus(await verlaufListeGezielt({ aktionen: [UNFALL_AKTION] }), { sicher: verlaufModus() === "tables" })),   // Verlauf éteint : pas lu, jamais « ruhig »
  karte: () => readFromKarte(),
});
const sicher = (f) => Promise.resolve().then(f).then((r) => (r == null || r.fehler ? null : r), () => null);

export async function motorLesen({ profil = "", schon = null, leser = MOTOR_LESER, leitung = rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) } = {}) {
  const s = schon && typeof schon === "object" ? schon : {};
  const [L, V, S, A, stand, unfaelle, karte] = await Promise.all([
    leitung ? sicher(leser.leitung) : null,
    leitung ? s.netzVerlauf || sicher(leser.netzVerlauf) : null,
    leitung ? s.autonomie || sicher(leser.autonomie) : null,
    sicher(leser.auftraege), sicher(leser.stand),
    profil === ALARM_PROFIL ? sicher(leser.unfaelle) : null,
    s.karte || sicher(leser.karte),
  ]);
  return { leitung: L, netzVerlauf: V, autonomie: S, auftraege: Array.isArray(A) ? A : null, stand, unfaelle, karte, modelle: Array.isArray(s.modelle) ? s.modelle : null, profilNamen: DROLE_LABEL, autopilotStufen: leitung ? s.autopilotStufen || null : null, ansichten: ansichtenVon(profil), elemente: FICHE.elemente, dossiers: s.dossiers && !s.dossiers.fehler && Array.isArray(s.dossiers.ketten) ? s.dossiers.ketten : null };
}
/** Ce que les écrans montrent : les intérieurs que la ville sait déjà lire, l'un après l'autre (aucune requête neuve). Un refus = null. */
export async function schirmeLesen(app) {
  const L = app && app.innen && typeof app.innen.lesen === "function" ? app.innen.lesen : null, innen = {};
  if (!L) return { innen: null, schichten: null };
  for (const domaene of BEFUND_DOMAENEN) { try { const r = await L({ domaene, ziel: null }); innen[domaene] = (r && r.modell) || null; } catch { innen[domaene] = null; } }
  const w = app._q && app._q.leitstand && app._q.leitstand.weeks;
  try { return { innen, schichten: Array.isArray(w) ? schichtenAusWochen(w) : null }; } catch { return { innen, schichten: null }; }
}
/** La phrase des moteurs qui calculent sur demande (werte.js), chargée seulement quand la tour est ouverte. */
export const motorWerteLesen = (app, o) => import("./werte.js").then((m) => m.werteLesen(app, o));
/** Les objectifs des maillons avec leur recommandation (morceau regler/) : ce que la ville a déjà lu est repris, le Soll seul est lu s'il manque. */
export async function zieleLesen(app, { profil = "" } = {}) {
  const R = await import("../regler/index.js"), s = (app && app._q) || {}, q = await R.reglerLesen({ profil, heute: (app && app._heute) || "", quellen: { soll: s.soll, leitstand: s.leitstand }, nur: ["soll", "leitstand"].filter((n) => s[n] == null) });
  return R.reglerKatalog({ quellen: q, profil }).regler.filter((r) => r.id.startsWith("soll.glied."));
}
/** L'état des heures a changé → f(). Rend l'arrêt. */
export const stundeHoeren = (app, f) => stundeAbonnieren(app, f);
/** Les pièces du Zwilling (zimmer.js) d'un coup : ce que la ville a déjà lu est repris, le reste vient des mêmes portes. Une chute = null. */
export async function zwillingZimmerLesen({ app = null, profil = "", jetzt = Date.now() } = {}) {
  const leitung = rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG);
  try { const [q, S] = await Promise.all([motorLesen({ profil, schon: app && app._q }), schirmeLesen(app)]); return zwillingZimmer(motorModell({ ...q, ...S }, { jetzt, profil }), { leitung }); } catch { return null; }
}
/** La file a changé (un fait réel est arrivé) → f(stand). Rend l'arrêt. */
export function motorHoeren(f, { abonnieren = zustandAbonnieren, stand = zustandStand } = {}) { return abonnieren(() => { const s = stand(); if (s) f(s); }); }
