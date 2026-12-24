// 23.12.2026 · A4 — UN PLAN QUI N'EST PAS LU N'EST PAS UN PLAN VIDE, ET UNE PERSONNE ABSENTE D'UNE LISTE NON LUE N'EST PAS PARTIE.
// Trouvé en faisant tomber une lecture à la fois : l'écran Fahrgemeinschaft s'ouvre, les semaines du plan ne sont pas lues, et le
// contrôle du jour passait chaque trajet confirmé sur « Problem » et l'écrivait aux passagers ; les veilleurs du Material et de
// l'Unterkunft jugeaient de même. Ici, une seule question pour tous : ce que je juge est-il lu ?
// Un veilleur attend encore 5 s après la dernière lecture revenue : les semaines entrent dans l'écran l'une après l'autre.
import { useEffect, useState } from "react";
import { leseFehlerFuer } from "./leseFehler.js";
import { nichtAllesGeladen, planTagUngelesen, planUngelesenAbonnieren, planWochenFehlen } from "./planUngelesen.js";
import { usePlanUngelesen } from "./planUngelesenHook.js";

export const NACH_LESUNG_MS = 5000;
/** Les Stammdaten (personnes, adresses de départ) ne sont pas lues, et l'écran n'a personne. */
export const stammFehlt = (mitarbeiter) => !(mitarbeiter || []).length && stammUngelesen();
/** Le plan de ce jour (AAAA-MM-JJ) n'est pas lu. Une semaine lue et vide rend faux. */
export const tagUngelesen = (weeks, tag) => !!tag && planTagUngelesen(weeks, new Date(`${tag}T12:00:00`));

/** « lu » pour un veilleur : tout de suite si rien n'est tombé, sinon 5 s après que la dernière lecture est revenue. */
function useRuhig(fehlt) {
  const [warte, setWarte] = useState(fehlt);
  useEffect(() => {
    if (fehlt) { setWarte(true); return undefined; }   // eslint-disable-line react-hooks/set-state-in-effect -- la chute doit être retenue jusqu'après le retour
    const z = setTimeout(() => setWarte(false), NACH_LESUNG_MS);
    return () => clearTimeout(z);
  }, [fehlt]);
  return !fehlt && !warte;
}
/** Pour un veilleur : { plan, stamm } — vrai = il peut juger. `tag` : seul le plan de ce jour compte. */
export function useQuellenGelesen({ weeks = [], mitarbeiter = null, tag = "" } = {}) {
  const [, neu] = useState(0);
  useEffect(() => planUngelesenAbonnieren(() => neu((n) => n + 1)), []);
  const plan = useRuhig(tag ? tagUngelesen(weeks, tag) : planWochenFehlen(weeks || []));
  const stamm = useRuhig(stammFehlt(mitarbeiter));
  return { plan, stamm };
}
/** Pour ce qui ferme, fige ou photographie au serveur : rien n'est tombé (ou tout est revenu depuis 5 s). */
export function useAllesGelesen() {
  const [, neu] = useState(0);
  useEffect(() => planUngelesenAbonnieren(() => neu((n) => n + 1)), []);
  return useRuhig(nichtAllesGeladen());
}

export const CONF_KEYS = Object.freeze(["state:conf", "state:conf2"]);
/** Pour un écran : peut-il juger ? `conf` : sans les Bestätigungen une Schicht ne compte pas. Sans plan (`weeks` absent) : oui, comme avant. */
export function useUrteilMoeglich(weeks, mitarbeiter) {
  usePlanUngelesen();
  return { plan: !Array.isArray(weeks) || !planWochenFehlen(weeks), conf: !leseFehlerFuer(CONF_KEYS), stamm: !stammFehlt(mitarbeiter) };
}
/** Une personne introuvable : « nicht mehr vorhanden » seulement si la liste est lue. Avec `mitarbeiter` : une liste vide n'est pas
 *  non plus une preuve, une fiche qui nomme quelqu'un dit que la maison a du personnel. */
export const stammUngelesen = (mitarbeiter = null) => !!leseFehlerFuer(["app:stammdaten"]) || (Array.isArray(mitarbeiter) && !mitarbeiter.length);
