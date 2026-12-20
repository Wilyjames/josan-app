// ============================================================
//  V2-MZ · LOT C · B (concept 10.4, E1-385 / E1-386) — « Mein Zwilling » : le verbe métier ouvre le MODULE qui fait le
//  travail, en GARDANT le cas d'origine.
//  « Le bouton principal utilise un verbe métier précis » ; « une navigation vers le module doit conserver le cas d'origine ».
//  Clé concept:v2_warum_1218 (AUS : `ModulKnopf` (ModulKnopf.jsx) rend null — le cas ouvert d'hier, à l'octet). AN, dans le cas ouvert :
//   · un bouton « Im Modul öffnen: <Modul> » pour les verbes qui ont un module (table VERB_MODUL ; jamais la paie) ;
//   · avant de partir, l'adresse de Mein Zwilling reçoit le cas (?v2fall=, history.replaceState) : le Retour du navigateur
//     rouvre CE cas, focus sur le bouton (warum/kachelWeg.js garde le point de départ en mémoire de l'onglet) ;
//   · le module s'ouvre par l'adresse de la maison, à la semaine du cas, avec le même ?v2fall= (le Wochenplan V2 ouvre la
//     ligne du cas : warum/adresse.js) ; la coque relit l'adresse et juge les droits.
//  Rien n'est écrit (ni base ni stockage), rien n'est envoyé. `fenster` : injectable (bancs).
// ============================================================
import { tt } from "../../../../i18n.js";
import { warumAn } from "../warum/schalter.js";
import { FALL_PARAM } from "../warum/adresse.js";
import { ortStattKennung } from "../ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { kachelWeg } from "../warum/kachelWeg.js"; import { v2Audit104An } from "../../audit104/schalter.js";

/** Le verbe (mz/modell.js REGELN) → le module qui fait le travail (vue de la coque, libellé du menu). */
export const VERB_MODUL = Object.freeze({
  "Posten besetzen": { view: "plan", name: "Wochenplan" },
  "Besetzung bestätigen": { view: "unbest", name: "Bestätigungen" }, "Bestätigung nachfassen": { view: "unbest", name: "Bestätigungen" },   // audit 10.4 E-5 : la réponse à relancer
  "Vertretung prüfen": { view: "plan", name: "Wochenplan" },
  "Einsatz entscheiden": { view: "plan", name: "Wochenplan" },
  "Kundenzusage klären": { view: "projekte", name: "Projekte & Nachträge" },
  "Datenquelle prüfen": { view: "datencenter", name: "Datencenter" },
  "Fahrzeug bestätigen": { view: "fzzuord", name: "Auto ↔ Mitarbeiter" },
  "Bett prüfen": { view: "unterkunft", name: "Unterkunft" },
  "Material bereitstellen": { view: "material", name: "Material" },
  "Nachweise prüfen": { view: "dokumente", name: "Dokumente & Befähigungen" },
  "Fahrgemeinschaft prüfen": { view: "fahrgemeinschaft", name: "Fahrgemeinschaft" },
});
const PAIE = /^(lohn|loehne|lohnmonat|lohnauto)$/;

const fensterStd = () => (typeof window !== "undefined" ? window : null);

/** Le module d'une tâche, ou null (verbe sans module, paie, cas sans lien). */
export function modulZiel(a) {
  const z = a && VERB_MODUL[a.verb];
  if (!z || PAIE.test(z.view) || !a.fallLink) return null;
  return z;
}

/** Le titre du bouton : unique par tâche (le focus y revient au retour). */
export const modulTitel = (a, z) => `${tt("Im Modul öffnen")}: ${tt(z.name)} · ${ortStattKennung(a, a.kurz || a.verdiktId)}`;

/** Pose le cas dans l'adresse de départ (le Retour le rouvre), puis ouvre le module. → true si le chemin a été pris. */
export function modulWeg(a, fenster = fensterStd()) {
  const z = modulZiel(a);
  const f = fenster;
  if (!warumAn() || !z || !f || !f.location || !f.history || typeof f.history.replaceState !== "function") return false;
  try {
    const q = new URLSearchParams(String(f.location.search || "").replace(/^\?/, ""));
    q.set(FALL_PARAM, a.fallLink); if (v2Audit104An() && a.datum) q.set("v2tag", a.datum); else q.delete("v2tag");   // audit 10.4 E-7 : le jour du cas, pour la nuit / les unités
    f.history.replaceState(f.history.state, "", `${f.location.pathname}?${q.toString()}`);
  } catch { return false; }
  return kachelWeg({ view: z.view }, { montag: a.datum || null }, f);
}
