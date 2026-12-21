// ============================================================
//  14.11.2026 · TRAIN 41 · P3 P77 — KOMPASS : PAS DE FAUX « LN OHNE
//  ZUORDNUNG » POUR UNE SEMAINE NON LUE.
//  Reprise de fix/cockpit-k10-kompass-name @1ff24099c1 (Cockpit-Test K10.3s,
//  K3-PRÜFER-L) sur la tête du jour. La moitié « nom » de cette source est
//  déjà en prod (`dossierName`, postfach.js) ; reste la règle de la semaine.
//
//  Mesuré à l'écran (Staging, LN-Management › Leistungsnachweise) : le Kompass
//  annonçait des « Leistungsnachweis ohne Zuordnung » pendant que l'onglet
//  Postfach, à côté, en comptait zéro. La file du menu ne lit que la SEMAINE
//  OUVERTE : un dépôt classique d'une autre semaine n'y trouvait pas son
//  Kasten, donc pas ses jours, et passait pour « non rangé ».
//
//  Règle : un dépôt classique dont la semaine n'a PAS été lue n'est pas
//  « ohne Zuordnung » — il n'est pas mesuré ici (« null = nicht gemessen,
//  jamais zéro »). Sa semaine lue, il se juge comme avant : un Kasten disparu
//  du plan reste signalé. La semaine lue se lit des SEMAINES (`weeks`), les
//  Kästen ne servent qu'à défaut.
//
//  INTERRUPTEUR AUS par défaut : `read_from["ln:kompass_nur_gelesen"] = "an"`.
//  À AUS, la file d'hier à l'identique (la marque `planWocheGelesen` est posée
//  mais personne ne la lit).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LN_KOMPASS_NUR_GELESEN_SCHALTER = "ln:kompass_nur_gelesen";
let ERZWUNGEN;   // undefined = la carte read_from ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnKompassNurGelesenSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
/** AN : la règle de la semaine lue. Absent, autre valeur, carte illisible : AUS. */
export function lnKompassNurGelesenAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_KOMPASS_NUR_GELESEN_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => String(v == null ? "" : v).trim();

/** Pose sur le dossier classique sa semaine et si le plan lu la contient :
 *  `true`/`false`, ou `null` quand aucun plan n'a été lu. */
export function klassischPlanWoche(dossier, e, kaesten, weeks = null) {
  const woche = txt(e && e.weekTag) || null;
  const gelesen = !woche ? null
    : Array.isArray(weeks) ? weeks.some((w) => w && txt(w.tag) === woche)
      : Array.isArray(kaesten) ? kaesten.some((k) => k && txt(k.weekTag) === woche)
        : null;
  // AUS : seule la marque est posée — la semaine (`weekTag`) nommerait le dépôt autrement (dossierName).
  if (!lnKompassNurGelesenAn()) return { ...dossier, planWocheGelesen: gelesen };
  return { ...dossier, weekTag: (dossier && dossier.weekTag) || woche, planWocheGelesen: gelesen };
}

/** Le filtre de la file « ohne Zuordnung » : sous AN, un dépôt d'une semaine
 *  non lue n'y entre pas ; sous AUS, rien ne change. */
export function ohneZuordnungGemessen(d) {
  return !lnKompassNurGelesenAn() || !d || d.planWocheGelesen !== false;
}
