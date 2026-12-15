// ============================================================
//  PLANSPIEL 1215 · H1 HÔTE — les lectures EXISTANTES, chargées une fois à l'ouverture de l'onglet.
//  Rien de neuf côté serveur : les mêmes fonctions que les écrans d'aujourd'hui, avec leurs gardes (bureau, clés).
//  Chaque lecture peut échouer seule : elle vaut alors null (« nicht gelesen »), jamais une valeur inventée.
//   · soll        : sollLesen()                     (zwillingRegler/stundenKetteLaden.js · zwilling_soll_lesen)
//   · regler      : reglerPorten().lesen()          (zwillingRegler/etape7/stand.js · zwilling_regler_lesen)
//   · selbst      : selbstPorten().lesen()          (zwillingRegler/selbst/selbst.js · zwilling_selbststaendigkeit_lesen)
//   · meinZwilling: meinZwillingProfilLesen / meinZwillingLesen (la même lecture que « Mein Zwilling »)
//  Les lecteurs purs (lesen/*.js, lots O1–O4) reçoivent cet objet tel quel.
// ============================================================
import { sollLesen } from "../../zwillingRegler/stundenKetteLaden.js";
import { reglerPorten } from "../../zwillingRegler/etape7/stand.js";
import { selbstPorten } from "../../zwillingRegler/selbst/selbst.js";
import { tagesberichtRepository, istFehler } from "../../tagesbericht/repository.js";
import { schlangeSchirmeAn } from "../../zwillingRegler/q2/useSchlange.js";
import { meinZwillingProfilLesen } from "../../zwillingRegler/q2/meinZwillingProfil.js";
import { PLANSPIEL_LEITUNG } from "./schalter.js";

const sicher = (f) => Promise.resolve().then(f).then((r) => (r && !r.fehler && !istFehler(r) ? r : null), () => null);

export const LESER = Object.freeze({
  soll: () => sollLesen(),
  regler: () => reglerPorten().lesen(),
  selbst: () => selbstPorten().lesen(),
  meinZwilling: () => (schlangeSchirmeAn() ? meinZwillingProfilLesen(tagesberichtRepository) : tagesberichtRepository.meinZwillingLesen()),
});

/** Toutes les lectures en parallèle → { soll, regler, selbst, meinZwilling } (null = pas lu). */
export async function quellenLesen(leser = LESER) {
  const namen = Object.keys(leser);
  const werte = await Promise.all(namen.map((n) => sicher(leser[n])));
  return Object.fromEntries(namen.map((n, i) => [n, werte[i]]));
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
    netzLeitung: PLANSPIEL_LEITUNG.includes(profil),
  };
}

/** Les pas ouverts de la personne (« Du bist dran ») ; null = pas lu. */
export function schritteAus(meinZwilling) {
  const r = meinZwilling;
  if (!r || r.schritte_gelesen === false || !Array.isArray(r.schritte)) return null;
  return r.schritte.map((z) => ({ name: z.name || "", nr: z.nr || null, anzahl: z.anzahl || null, titel: z.titel || "", frist: z.frist || null }));
}
