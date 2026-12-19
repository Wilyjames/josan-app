// ============================================================
//  PLANSPIEL 1215 · H1 HÔTE — les lectures EXISTANTES, chargées une fois à l'ouverture de l'onglet.
//  Rien de neuf côté serveur : les mêmes fonctions que les écrans d'aujourd'hui, avec leurs gardes (bureau, clés).
//  Chaque lecture peut échouer seule : elle vaut alors null (« nicht gelesen »), jamais une valeur inventée.
//   · soll        : sollLesen()                     (zwillingRegler/stundenKetteLaden.js · zwilling_soll_lesen)
//   · regler      : reglerPorten().lesen()          (zwillingRegler/etape7/stand.js · zwilling_regler_lesen)
//   · selbst      : selbstPorten().lesen()          (zwillingRegler/selbst/selbst.js · zwilling_selbststaendigkeit_lesen)
//   · autonomie   : reglerPorten().autonomieLesen() (zwillingRegler/etape7/stand.js · zwilling_autonomie_lesen) — Leitung
//                   seulement (GF, Administrator) : jamais appelé sinon (REPRISE 16.12., Stufe d'une ligne du catalogue)
//   · meinZwilling: meinZwillingProfilLesen / meinZwillingLesen (la même lecture que « Mein Zwilling »)
//   · dossiers    : ablaufGesten.liste()            (tagesbericht/ablaufRepository.js · state:ketten + koordination) — O1
//   · modelle     : ablaufRepository.lesen()        (tagesbericht_ablaeufe_lesen, Leitung seulement : jamais appelé sinon) — O1
//   · schalter    : schalterAn(clé) des clés que les lecteurs nomment (O1 : ABLAEUFE_SCHLUESSEL) — lecture locale
//   · profilNamen : DROLE_LABEL (lib/roles.js) — lecture locale
//  Les lecteurs purs (lesen/*.js, lots O1–O4) reçoivent cet objet tel quel.
// ============================================================
import { sollLesen } from "../../zwillingRegler/stundenKetteLaden.js";
import { reglerPorten } from "../../zwillingRegler/etape7/stand.js";
import { selbstPorten } from "../../zwillingRegler/selbst/selbst.js";
import { tagesberichtRepository, istFehler } from "../../tagesbericht/repository.js";
import { schlangeSchirmeAn } from "../../zwillingRegler/q2/useSchlange.js";
import { meinZwillingProfilLesen } from "../../zwillingRegler/q2/meinZwillingProfil.js";
import { PLANSPIEL_LEITUNG } from "./schalter.js"; import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";   /* fix:rollen_recht_1219 (AUS : PLANSPIEL_LEITUNG.includes) */
import { ablaufGesten, ablaufRepository } from "../../tagesbericht/ablaufRepository.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { ABLAEUFE_SCHLUESSEL } from "../lesen/ablaeufe.js";
import { LESER_PLUS, readFromKarte } from "./quellenLeser.js";

const sicher = (f) => Promise.resolve().then(f).then((r) => (r && !r.fehler && !istFehler(r) ? r : null), () => null);

export const LESER = Object.freeze({
  soll: () => sollLesen(),
  regler: () => reglerPorten().lesen(),
  selbst: () => selbstPorten().lesen(),
  autonomie: ({ profil } = {}) => (rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) ? reglerPorten().autonomieLesen() : null),
  meinZwilling: () => (schlangeSchirmeAn() ? meinZwillingProfilLesen(tagesberichtRepository) : tagesberichtRepository.meinZwillingLesen()),
  dossiers: () => ablaufGesten.liste(),
  modelle: ({ profil } = {}) => (rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) ? ablaufRepository.lesen() : null),
  ...LESER_PLUS,   // O2–O4 : Leitstand, Eskalation, Drähte, Netz-Verlauf, Katalog-Verteilung, Ereignis-Starts
});
/** Les clés que les lecteurs demandent (lecture locale de la carte des clés, rien d'autre). */
export const LESER_SCHALTER = Object.freeze([...ABLAEUFE_SCHLUESSEL]);

/** Toutes les lectures en parallèle → { soll, regler, selbst, meinZwilling, dossiers, modelle, schalter, profilNamen } (null = pas lu). */
export async function quellenLesen({ profil = null, heute = "", leser = LESER, schalter = LESER_SCHALTER, an = schalterAn, karte = readFromKarte } = {}) {
  const namen = Object.keys(leser);
  const werte = await Promise.all(namen.map((n) => sicher(() => leser[n]({ profil, heute }))));
  const aus = Object.fromEntries(namen.map((n, i) => [n, werte[i]]));
  try { aus.schalter = Object.fromEntries(schalter.map((k) => [k, an(k) === true])); } catch { aus.schalter = null; }
  aus.profilNamen = DROLE_LABEL;
  try { aus.karte = karte(); } catch { aus.karte = null; }
  return aus;
}

/**
 * Les droits que le serveur a donnés dans ses réponses (le droit serveur gagne toujours) — pour les gestes H2.
 * netzLeitung : la vue Netz-Steuerung n'est montée que pour la Leitung (AblaufVerwaltung leitung) ; le serveur
 * rejuge (netz_motor_leitung). Ici : Geschäftsführung et Administrator seulement.
 */
export function rechteAus(quellen = {}, profil = null) {
  const q = quellen || {};
  return {
    sollRegeln: !!(q.soll && q.soll.darf_regeln === true),
    reglerRegeln: !!(q.regler && q.regler.darf_regeln === true),
    selbstDarf: !!(q.selbst && q.selbst.darf === true),
    autonomieDarf: !!(q.autonomie && q.autonomie.darf_autonomie === true),   // zwilling_autonomie_lesen : Geschäftsführung seule
    netzLeitung: rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG),
  };
}

/** Les pas ouverts de la personne (« Du bist dran ») ; null = pas lu. */
export function schritteAus(meinZwilling) {
  const r = meinZwilling;
  if (!r || r.schritte_gelesen === false || !Array.isArray(r.schritte)) return null;
  return r.schritte.map((z) => ({ name: z.name || "", nr: z.nr || null, anzahl: z.anzahl || null, titel: z.titel || "", frist: z.frist || null }));
}
