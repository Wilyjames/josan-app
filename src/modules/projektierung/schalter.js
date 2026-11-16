// ============================================================
//  PROJEKTIERUNG · L'INTERRUPTEUR DU MODULE — clé `projektierung:modul`
//
//  Décision d'intégration du 16.11.2026 : l'entrée de menu et l'écran passent
//  derrière une clé neuve, livrée ÉTEINTE. Éteinte, l'app est celle d'avant
//  pour tous les profils.
//
//  Trois garde-fous de la maison ont dicté la forme :
//    · la matrice `DISPO_ALLOW` et `ansichtenVon` (lib/roles.js) ne bougent
//      pas : la vue n'entre dans la matrice que le jour où le module est
//      adopté pour de bon ;
//    · le menu statique `NAVG` ne porte pas l'entrée : un point de menu
//      qu'aucun profil de la matrice n'atteint serait un écran orphelin ;
//    · `legacy/App.jsx` ne gagne pas une ligne (loi du LAUF 4 : remplacer,
//      jamais insérer) — la coque appelle les trois fonctions ci-dessous sur
//      des lignes qui existaient déjà.
//
//  Où la clé se lit : dans la carte `read_from` (app_config), comme toutes
//  les autres bascules de la maison, par le lecteur de `data/backendFlag.js`.
//  Décision d'intégration : un allumage passe ainsi par le même contrôle que
//  les autres (journal, empreinte, retour par retrait de la clé), et aucune
//  ligne d'app_config à part n'est à créer. Allumée = la carte porte la clé
//  à "an". La clé `projektierung:modul` est ABSENTE de la carte : c'est son
//  absence qui veut dire éteint. Ce lot ne la pose sur aucun monde.
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { DEMO } from "../../lib/storage.js";
import { DISPO_PLAN_SCHREIBT } from "../../lib/roles.js";

export const SCHALTER_KEY = "projektierung:modul";

export const PROJEKTIERUNG_ANSICHT = "projektierung";
/** Le groupe et l'entrée de menu du module. Les deux libellés passent par tt(). */
export const MENUE_GRUPPE = "SICHERUNGSPLANUNG";
export const MENUE_EINTRAG = "Projektierung ATWS";

const hoerer = new Set();
const menueJeProfil = {};
let geladen = false;
let an = false;

export const projektierungModulAn = () => an;

/**
 * Le menu d'un profil, module compris quand la clé est allumée : la vue
 * s'ajoute pour les profils qui écrivent le Wochenplan, et pour eux seuls.
 * Éteinte, la fonction rend le tableau REÇU, le même, sans le toucher.
 */
export function projektierungMenue(menu, drole) {
  if (!an || !Array.isArray(menu) || !DISPO_PLAN_SCHREIBT.includes(drole) || menu.includes(PROJEKTIERUNG_ANSICHT)) return menu;
  // Le même tableau d'un rendu à l'autre : le menu ne se repeint pas pour rien.
  const alt = menueJeProfil[drole];
  if (!alt || alt.quelle !== menu) menueJeProfil[drole] = { quelle: menu, mit: [...menu, PROJEKTIERUNG_ANSICHT] };
  return menueJeProfil[drole].mit;
}

/** Le menu peint, avec le groupe du module quand la vue est permise. */
export function projektierungNav(nav, allow, icon) {
  if (!Array.isArray(allow) || !allow.includes(PROJEKTIERUNG_ANSICHT)) return nav;
  return [...nav, [MENUE_GRUPPE, [[PROJEKTIERUNG_ANSICHT, MENUE_EINTRAG, icon]]]];
}

/** La valeur de la clé veut-elle dire « allumé » ? Seulement `"an"`, la valeur
 *  d'allumage des interrupteurs d'écran de la carte (`"tables"` est réservé
 *  aux clés de lecture `kvs:*`). Tout le reste, et l'absence : éteint. */
export const schalterWert = (value) => value === "an";

/** L'état du module dans une carte `read_from` lue. */
export const schalterAusKarte = (karte) => schalterWert(karte != null && typeof karte === "object" ? karte[SCHALTER_KEY] : undefined);

export function schalterSetzen(wert) {
  const neu = wert === true;
  if (neu === an) return;
  an = neu;
  hoerer.forEach((f) => f());
}

export function schalterAbonnieren(f) {
  hoerer.add(f);
  return () => hoerer.delete(f);
}

/** Lit la carte `read_from`, une fois, par son lecteur. Sans base (démo,
 *  banc), ou en cas d'erreur, le module reste éteint. */
export async function schalterLaden() {
  if (geladen || DEMO || typeof window === "undefined" || !window.storage) return;
  geladen = true;
  try {
    const { leseReadFrom } = await import("../../data/backendFlag.js");
    schalterSetzen(schalterAusKarte(await leseReadFrom()));
  } catch { /* carte indisponible : éteint */ }
}

/** À appeler dans la coque : charge la clé et repeint le menu quand elle change. */
export function useProjektierungSchalter() {
  const wert = useSyncExternalStore(schalterAbonnieren, projektierungModulAn, projektierungModulAn);
  useEffect(() => { schalterLaden(); }, []);
  return wert;
}
