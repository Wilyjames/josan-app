// ============================================================
//  « Frag Wily » in Team, Büro · CE QUI CHANGE D'UN MÉTIER À L'AUTRE : quatre questions, trois vues du Zwilling, et l'endroit de la ville dont parle une réponse.
//  Les questions sont celles que Wily propose lui-même à ce profil (« Was kannst du? », hilfe1224.js), déjà passées par ses droits. Rien n'est répondu ici.
// ============================================================
import { hilfeAntwort } from "../../../lib/assistent/wissen/hilfe1224.js";
import { domaenenFuer } from "../../../lib/assistent/wissen/stellen.js";
import { meinZwillingAn } from "../../tagesbericht/schalter.js";
import { MOTOREN } from "../../planspielFassung/josan/motorNamen1225.js";
import { stadtZeigen } from "../../planspielFassung/josan/oeffnen.js";
import { HAUS_LISTE } from "../../planspielFassung/direkt/form/hausListe.js";

const BILD = [[/schein|dokument|qualifikation|führerschein/i, "doc"], [/nachweis|\bLN\b|bericht|beleg|audit|\bQM\b/i, "check"], [/fahrzeug|auto|tüv/i, "auto"], [/kraftstoff|tank/i, "fuel"], [/treffpunkt/i, "pin"], [/bett|unterkunft/i, "bett"],
  [/material|nachbestellt/i, "box"], [/projekt|nachträge|anforderung/i, "baustelle"], [/stunden|zeiten|monat/i, "clock"], [/schicht/i, "plan"], [/antr|urlaub/i, "inbox"], [/mitarbeiter/i, "users"]];
/** Les quatre questions de l'accueil : [{ id, icon, satz }]. */
export function fragenFuer(kontext) {
  const l = hilfeAntwort("", kontext && kontext.drole, domaenenFuer(kontext || {})).vorschlaege.slice(0, 4);
  return l.map((v, i) => ({ id: `f${i + 1}`, icon: (BILD.find(([r]) => r.test(v.text)) || [0, "liste"])[1], satz: v.ersetzen }));
}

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
