// ============================================================
//  30.11.2026 · VAGUE 3, LOT F4 ② (C50) — LA CHECKLIST D'ONBOARDING.
//
//  Constat (train53 @264be35ca3) : l'entrée d'un Mitarbeiter traverse six
//  étapes tenues par trois profils — fiche (Verwaltung), compte et premier
//  accès (Master/Chefin, puis le MA), droits, qualifications, conditions
//  (Lohn) — et aucun écran ne dit où en est une personne. FicheLueckenHinweis
//  ne nomme que trois champs de la fiche ; la colonne « Konto » ne dit que
//  l'état du compte.
//
//  CE FICHIER : la règle PURE, étape par étape, d'après ce que l'écran des
//  Stammdaten a DÉJÀ lu (la fiche, la liste des comptes, la Zuordnung des
//  Funktionen). Une étape vaut `true` (faite), `false` (à faire) ou `null`
//  (non lue : on ne devine pas). Rien n'est écrit, aucun droit n'est donné
//  ni ôté, aucun montant n'est lu : les « conditions » se jugent sur la
//  Vertragsart et la présence de la DATEV-PNr. (la même lecture que
//  ficheLuecken), jamais sur un taux.
//
//  INTERRUPTEUR : read_from["verwaltung:onboarding_checkliste_1130"] = "an".
//  AUS (défaut, absente, toute autre valeur, carte illisible) : l'écran d'hier.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { clean } from "../../lib/format.js";
import { bestaetigteFunktionen } from "../../lib/funktionsliste.js";
import { datevPnr } from "../../lib/datevPersonalnr.js";
import { vertragVon } from "../../lib/vertrag.js";
import { ficheAktiv } from "./ficheLuecken.js";

export const ONBOARDING_SCHALTER = "verwaltung:onboarding_checkliste_1130";
/** Seule la valeur "an" allume ; toute erreur de lecture = AUS. */
export function onboardingChecklisteAn() { try { return schalterAn(ONBOARDING_SCHALTER) === true; } catch { return false; } }

/** La fenêtre de l'onboarding : Eintritt dans les N derniers jours, ou à venir. */
export const ONBOARDING_FENSTER_TAGE = 90;

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Les six étapes, dans l'ordre du circuit, avec l'endroit où l'on agit. */
export const ONBOARDING_SCHRITTE = Object.freeze([
  { id: "fiche", label: "Fiche", wo: "Stammdaten › Mitarbeiter: Name, Eintritt, E-Mail" },
  { id: "konto", label: "Konto", wo: "Stammdaten › Spalte « Konto »: Einladen" },
  { id: "profil", label: "Profil", wo: "Erste Anmeldung des Mitarbeiters (Einladung annehmen, Passwort setzen)" },
  { id: "rechte", label: "Rechte", wo: "Konto mit der Rolle Mitarbeiter, nicht gesperrt" },
  { id: "qualis", label: "Qualifikationen", wo: "Stammdaten › Mitarbeiter nach Funktion einordnen" },
  { id: "konditionen", label: "Konditionen", wo: "Vertragsart (Stammdaten) und DATEV-PNr. (Lohn › Stundenlöhne)" },
]);

const minusTage = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
};

/** La fiche est-elle dans la fenêtre de l'onboarding à la date `heute` ? */
export function imOnboarding(ma, heute) {
  if (!ma || !ISO.test(String(heute || "")) || !ficheAktiv(ma, heute)) return false;
  const ein = String(ma.eintritt || "");
  return ISO.test(ein) && ein >= minusTage(heute, ONBOARDING_FENSTER_TAGE);
}

/** Les six étapes d'UNE fiche. `kontoStand(ma)` : l'état d'accès de l'écran
 *  ({ st, acc }) ou null quand l'écran ne lit pas les comptes ; `maFunktionen` :
 *  la Zuordnung de la Verwaltung, ou null quand elle n'est pas encore lue. */
export function onboardingStand(ma, { kontoStand = null, maFunktionen = null, funktionenGelesen = true } = {}) {
  const m = ma || {};
  const k = typeof kontoStand === "function" ? (() => { try { return kontoStand(m) || null; } catch { return null; } })() : null;
  const st = k ? clean(k.st) : "";
  const acc = k && k.acc && typeof k.acc === "object" ? k.acc : null;
  const kontoBekannt = !!k && st !== "unbekannt";
  const wert = {
    fiche: !!clean(m.name) && ISO.test(String(m.eintritt || "")) && !!clean(m.email),
    konto: !kontoBekannt ? null : ["aktiv", "erneut", "gesperrt"].includes(st),
    profil: !kontoBekannt ? null : st === "aktiv",
    rechte: !kontoBekannt ? null : !!acc && acc.aktiv !== false && clean(acc.role).toLowerCase() === "mitarbeiter",
    qualis: !funktionenGelesen ? null : bestaetigteFunktionen(m, maFunktionen).codes.length > 0,
    konditionen: !!vertragVon(m) && !!datevPnr(m),
  };
  const schritte = ONBOARDING_SCHRITTE.map((s) => ({ ...s, erledigt: wert[s.id] }));
  const offen = schritte.filter((s) => s.erledigt === false);
  return { schritte, offen: offen.length, naechster: offen[0] || null, fertig: schritte.every((s) => s.erledigt === true) };
}

/** Les fiches en onboarding avec au moins une étape à faire (ou non lue). */
export function onboardingListe(sd, { heute = "", kontoStand = null, maFunktionen = null, funktionenGelesen = true } = {}) {
  const liste = [];
  for (const m of (sd && sd.mitarbeiter) || []) {
    if (!imOnboarding(m, heute)) continue;
    const s = onboardingStand(m, { kontoStand, maFunktionen, funktionenGelesen });
    if (s.fertig) continue;
    liste.push({ id: m.id || "", name: clean(m.name) || "—", eintritt: String(m.eintritt || ""), ...s });
  }
  return liste.sort((a, b) => (a.eintritt < b.eintritt ? 1 : a.eintritt > b.eintritt ? -1 : 0));
}
