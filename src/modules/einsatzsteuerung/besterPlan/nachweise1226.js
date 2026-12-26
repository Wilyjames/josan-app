// ZWILLING-SMART-2 (26.12.2026 ; Schlüssel planung:plan_ungeprueft_1226) · DIE NACHWEISE FÜR JEDEN RECHNER DES ZWILLINGS : ein Plan, eine Zahl für alle Profile.
//  Der Server schickt jedem Büro-Profil mit Wochenplan die Dokumente OHNE die medizinischen. Fehlte dem Profil aber das Ja / Nein über die medizinischen (Fuhrpark),
//  hielt die App ALLE zurück (v2Zufuhr.js, dossierSichtbar) : 157,5 Std. offen, wo die Einsatzleitung 225 las. Und in den Workern fehlte der medizinische Richter ganz :
//  die Einsatzleitung rechnete ohne ihn, ohne es zu sagen.
//   · Dokumente, die der Server diesem Profil ohnehin gibt, zählen ;
//   · darf es das Ja / Nein fragen, fragt es (medizinVorfragen), und die Antworten reisen im Stand mit : `stand.nachweise.urteile` (nachweiseWorker1226.js liest sie) ;
//   · darf es nicht, oder fehlt eine Antwort : die medizinischen Typen bleiben draußen, `stand.nachweise.ungeprueft` nennt sie (simkern/lesen.js), und die Karte sagt es.
//  Kein Recht mehr, kein Grund, kein Dokument mehr als vorher. Schlüssel aus : derselbe Stand, nichts gelesen.
import { voraussetzungsFunktionen } from "../../v2/anschluss/juges/dokumente.js";
import { planUngeprueftAn } from "./schalter.js";
import { MEDIZIN_QUELLE, montagHeute } from "./sicht.js";

const zaehlt = (t) => !!t && (!!t.pflicht || voraussetzungsFunktionen(t).length > 0), L = (x) => (Array.isArray(x) ? x : []);
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** Alle Tage der Wochen im Stand und der gerechneten Woche (`montag`), mit einem Tag Rand. */
export function tageVon(stand, montag) {
  const M = [...L(stand && stand.weeks).map((w) => String((w && w.monday) || "").slice(0, 10)), montag].filter((m) => /^\d{4}-\d{2}-\d{2}$/.test(m));
  return [...new Set(M.flatMap((m) => Array.from({ length: 10 }, (_, i) => plus(m, i - 1))))].sort();
}

/** @returns der Stand, mit den Dokumenten und `nachweise` { urteile, ungeprueft } ; wer alles sieht oder nichts gelesen hat : derselbe Stand. Wirft nicht. `immer` : der Rufer hat seinen eigenen Schlüssel (zielPlan1224/nachweiseVorab1226.js) ; `nurTage` : nur diese Tage werden gefragt. */
export async function nachweiseFuerPlan(stand, { jetzt = Date.now(), montag = montagHeute(jetzt), medizin = null, lesen = null, immer = false, nurTage = null } = {}) {
  if ((!immer && !planUngeprueftAn()) || !stand || (stand.nachweise && stand.nachweise.ungeprueft.length)) return stand;
  try {
    const M = medizin || await import("../../verwaltung/medizinUrteil.js");
    if (!M.medizinVerdeckt()) return stand;   // Verwaltung, Chefin : das ganze Dossier, wie immer
    const typen = Array.isArray(stand.dokumentTypen) ? stand.dokumentTypen : null; let docs = Array.isArray(stand.maDokumente) ? stand.maDokumente : null;
    if (!docs) { const vw = await (lesen || (await import("../../../lib/storage.js")).sGet)("state:verwaltung", null); docs = vw && Array.isArray(vw.maDokumente) ? vw.maDokumente : null; }
    if (!docs || !typen) return stand;   // nicht gelesen : der Rechner nennt die Quelle selbst
    const mit = (urteile, ungeprueft, T = typen) => ({ ...stand, maDokumente: docs, dokumentTypen: T, nachweise: { urteile, ungeprueft } });
    if (!typen.some((t) => M.serverTyp(t) && zaehlt(t))) return mit(null, []);
    const F = M.medizinFenster(), tage = (nurTage || tageVon(stand, montag)).filter((t) => t >= F.von), leute = L(stand.sd && stand.sd.mitarbeiter).filter((m) => m && m.id != null);
    // ein Tag hinter dem Fenster des Servers bekommt nie eine Antwort : dann gilt die ganze Rechnung ohne das Medizinische, und sagt es
    const da = !M.medizinGesperrt() && !tage.some((t) => t > F.bis) && await M.medizinVorfragen(leute.flatMap((m) => tage.map((datum) => ({ maId: String(m.id), datum }))));
    return da ? mit(M.medizinAntworten(), []) : mit(null, [MEDIZIN_QUELLE], typen.filter((t) => !M.serverTyp(t)));
  } catch (e) { console.warn("[zwilling] Nachweise nicht gelesen", e); return stand; }
}
