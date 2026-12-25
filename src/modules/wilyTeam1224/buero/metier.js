// « FRAG WILY » IM TEAM DES BÜROS · LES LIENS VERS LE ZWILLING, par métier (clé team:wily_buero_1225, CSS-BUERO, 25.12.2026) : trois moteurs qui servent à ce profil, et l'endroit
//  dont parle une réponse. Aucun nombre, aucune affirmation : seulement où la porte mène. Les quatre questions de l'accueil : fragen.js ; la maison d'une question : ziel.js.
import { meinZwillingAn } from "../../tagesbericht/schalter.js";
import { MOTOREN } from "../../planspielFassung/josan/motorNamen1225.js";
import { stadtZeigen } from "../../planspielFassung/josan/oeffnen.js";
import { HAUS_LISTE } from "../../planspielFassung/direkt/form/hausListe.js";

const ZIEL = 0, MACHBAR = 1, WIRKUNG = 2, EMPFEHLUNG = 3, ABSICHERUNG = 4, FRISTEN = 5, MEHRKOSTEN = 6, ERFAHRUNG = 7, AUTOPILOT = 8;   // les numéros de la ville (motorNamen1225.js)
/** Les vues du Zwilling qui servent à ce métier, la plus utile d'abord. Lohn : pas « Wirkung », la ville y garde la page du Lohn (touché le 25.12). */
export const MOTOR_JE_PROFIL = Object.freeze({
  master: [AUTOPILOT, WIRKUNG, FRISTEN], chefin: [ZIEL, MEHRKOSTEN, AUTOPILOT], teamleiter: [FRISTEN, WIRKUNG, ABSICHERUNG], einsatzleiter: [EMPFEHLUNG, MACHBAR, ABSICHERUNG],
  unterkunft: [MACHBAR, MEHRKOSTEN, FRISTEN], fahrgemeinschaft: [MACHBAR, ABSICHERUNG, MEHRKOSTEN], statistiker: [MEHRKOSTEN, ERFAHRUNG, ZIEL], projektmanager: [MEHRKOSTEN, ZIEL, FRISTEN],
  lohn: [FRISTEN, AUTOPILOT, ERFAHRUNG], kraftstoff: [MEHRKOSTEN, FRISTEN, WIRKUNG], fuhrpark: [FRISTEN, ABSICHERUNG, MACHBAR], verwaltung: [FRISTEN, MACHBAR, WIRKUNG],
  material: [MACHBAR, FRISTEN, ABSICHERUNG], lnb: [FRISTEN, WIRKUNG, AUTOPILOT], qm: [FRISTEN, ERFAHRUNG, WIRKUNG],
});
const motor = (nr) => ({ id: `motor-${nr}`, wort: MOTOREN[nr].name, ziel: { motor: nr } });

/** Les liens de l'accueil. L'écran « Mein Zwilling » éteint : aucun ; un profil sans la ville : seulement « Mein Zwilling ». Jamais une porte fermée. */
export function linksFuer(drole, { mein = meinZwillingAn(), stadt = stadtZeigen(drole) } = {}) {
  if (!drole || !mein) return [];
  return [{ id: "mein", wort: "Mein Zwilling", ziel: null }, ...(stadt ? [{ id: "stadt", wort: "Stadt öffnen", ziel: {} }, ...(MOTOR_JE_PROFIL[drole] || []).map(motor)] : [])];
}

export const HAUS = [["unterkunft", /unterkunft|\bbett|zimmer|hotel/i], ["fahrgemeinschaft", /fahrgemeinschaft|mitfahr|treffpunkt/i], ["kraftstoff", /kraftstoff|\btank/i], ["fuhrpark", /fahrzeug|\bauto\b|\btüv\b|führerschein|fuhrpark/i], ["material", /material|\blager\b|nachbestell/i],
  ["berichte", /leistungsnachweis|\bLN\b|tagesbericht|prüfscore/i], ["projekte", /projekt|nachtr[aä]g/i], ["qm", /\bQM\b|audit|abweichung/i], ["antraege", /antr[aä]g/i], ["verwaltung", /\bscheine?\b|dokument|qualifikation/i], ["mitarbeiter", /krank|abwesen|urlaub|mitarbeiter/i],
  ["wochenplan", /schicht|wochenplan|\bplan\b|unbesetzt|besetz/i]];
const MOTOR = [[FRISTEN, /\bfrist|überfällig|läuft .*ab\b|laufen .*ab\b|abgelaufen|bald/i], [ABSICHERUNG, /ausfällt|ausfall|absicherung|fällt .*aus\b/i], [EMPFEHLUNG, /unbesetzt|wer kann|einspring|ersatz|beste[rn]? plan/i], [MEHRKOSTEN, /mehrkosten/i], [WIRKUNG, /auswirkung|was folgt/i], [AUTOPILOT, /autopilot/i]];

/** Une réponse de Wily → les endroits du Zwilling qui la concernent (deux au plus). Elle attend encore, elle est un ordre, ou elle a déjà son bouton vers le Zwilling : aucun. */
export function endroitsFuer(x, drole, { mein = meinZwillingAn(), stadt = stadtZeigen(drole) } = {}) {
  if (!stadt || !mein || !x || x.denkt || x.befehl || x.briefing || !x.f || x.f.art !== "antwort" || (x.f.gesten || []).some((g) => g && g.art === "zwilling")) return [];
  const t = String(x.text || ""), h = HAUS.find(([, r]) => r.test(t)), m = MOTOR.find(([, r]) => r.test(t));
  return [...(h ? [{ id: `haus-${h[0]}`, wort: HAUS_LISTE[h[0]].n, ziel: { haus: h[0] } }] : []), ...(m ? [motor(m[0])] : [])];
}
