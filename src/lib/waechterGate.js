// ============================================================
//  W1-k · 30.10.2026 — LE PORTIER DES VEILLEURS (Audit Business 08-B2,
//  10-M5, 10-K1, 05-K1 ; Inhaber #20 6522711419).
//
//  LE CONSTAT. `UnterkunftWaechter` et `KraftstoffWaechter` étaient montés
//  dans la coque Dispo sans condition (`aktiv = true`) : chacun des quinze
//  profils (Lohn, Material, QM …) lisait au boot dix clés, dont
//  `state:fuelreq` entier, et chaque onglet ouvert recalculait la même
//  Prüfung puis écrivait candidats et cloches. La file du menu lisait le
//  Leitstand pour tous, et le battement de présence du Wochenplan tournait
//  toutes les 30 s pour les simples lecteurs, onglet caché compris.
//
//  LA RÈGLE. Un veilleur ne tourne que chez qui a le droit d'écrire ce qu'il
//  écrit ; aucune liste fixe ici : le droit vient de la table
//  (`role_permissions`), sinon du standard du domaine (`SCHREIB_BEREICHE`).
// ============================================================
import { useEffect, useState } from "react";
import { darfSchreiben, schreibRollen } from "./roles.js";
import { rechtOderStandard } from "./rechteSpeicher.js";
import { brauchtQuelle } from "./entscheidungen.js";
import { schalterAn } from "./schalterKarte.js";

const d = (drole) => String(drole == null ? "" : drole);

/** Unterkunft : la Prüfung inscrit des candidats et des cloches du domaine
 *  `unterkunft` — elle tourne chez qui a `schreiben.unterkunft`. */
export function unterkunftWaechterAktiv(drole, schreibRechte = null) {
  return !!d(drole) && darfSchreiben("unterkunft", d(drole), schreibRechte);
}

/** Kraftstoff : les relances de Tankbeleg sont un acte du domaine — la même
 *  porte que l'abzeichen du menu et que la RLS (`kraftstoff.bearbeiten`). Le
 *  repli d'un navigateur sans table est le standard du domaine, pas une liste. */
export function kraftstoffWaechterAktiv(drole) {
  return !!d(drole) && rechtOderStandard("kraftstoff.bearbeiten", d(drole), schreibRollen("kraftstoff"));
}

// ------------------------------------------------------------
//  M8 · NUIT 21.11.2026 — LA SENTINELLE DE L'AU N'ÉCRIT PAS PENDANT UNE LECTURE.
//  Constat (M3 w3y5 / 1w33) : `AbwesenheitWaechter` était monté dans la coque
//  Dispo SANS porte (App.jsx, barre principale, toutes vues) : toute session de
//  bureau qui chargeait Anträge et Mitarbeiter devenait l'émettrice des relances
//  `au_fehlt` dues — une session admin qui LISAIT la Verwaltung a ainsi écrit
//  des cloches (12, puis 5) vers des profils réels.
//  Le droit seul ne suffit pas : master tient `schreiben.abwesenheit`. La porte
//  est donc le COMPTE (droit d'écrire le domaine) ET le MOMENT (l'écran
//  « abwesenheiten » rendu, là où l'on traite les absences).
//  Clé NEUVE, ÉTEINTE : read_from["abwesenheit:waechter_nicht_beim_lesen_1121"]
//  — seul "an" allume. AUS : `true`, la sentinelle d'hier, partout.
//  Fiche : docs/schalter/abwesenheit-waechter-nicht-beim-lesen-1121.md
export const AU_FEHLT_LESEN_SCHALTER = "abwesenheit:waechter_nicht_beim_lesen_1121";
export const AU_FEHLT_ANSICHT = "abwesenheiten";
export function auFehltNichtBeimLesenAn() {
  try { return schalterAn(AU_FEHLT_LESEN_SCHALTER) === true; } catch { return false; }
}
/** AUS : vrai (hier). AN : seulement chez qui écrit `abwesenheit`, et
 *  seulement quand l'écran rendu est celui des absences. */
export function abwesenheitWaechterAktiv(drole, schreibRechte = null, ansicht = null) {
  if (!auFehltNichtBeimLesenAn()) return true;
  return !!d(drole) && ansicht === AU_FEHLT_ANSICHT && darfSchreiben("abwesenheit", d(drole), schreibRechte);
}

/** Les sources de la file du menu nourries par le Leitstand. */
export const KRAFTSTOFF_MENUE_QUELLEN = Object.freeze(["kraftstoffOffen", "belegeFehlen"]);

/** La file du menu ne lit le Leitstand que pour un profil dont la file garde
 *  ces entrées (`entscheidungenFuer` jette les autres) : rien ne change à
 *  l'écran, la lecture en moins est celle d'un chiffre qui serait jeté. */
export function kraftstoffMenueLesen(drole) {
  return brauchtQuelle(d(drole), KRAFTSTOFF_MENUE_QUELLEN);
}

/** Le battement de présence du Wochenplan : seulement pour qui peut planer,
 *  et seulement quand l'onglet est visible. */
export function praesenzTaktAktiv({ darfPlanen, sichtbar }) {
  return !!darfPlanen && sichtbar !== false;
}

const jetztSichtbar = () => typeof document === "undefined" || document.visibilityState !== "hidden";

/** `true` tant que l'onglet est visible ; suit `visibilitychange`. */
export function useSeiteSichtbar() {
  const [sichtbar, setSichtbar] = useState(jetztSichtbar);
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const f = () => setSichtbar(jetztSichtbar());
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);
  return sichtbar;
}
