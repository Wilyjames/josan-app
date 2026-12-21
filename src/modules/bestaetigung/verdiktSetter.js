// ============================================================
//  LAUF 4 · ma-erreichbarkeit · tour 2 (relecture A, bloquant 1) — UN SETTER
//  QUI REND SON VERDICT.
//
//  App.jsx : `const setWaState=(v)=>{…spiegelSchreiben("state:wa",n);}` ne
//  rendait RIEN. `rueckmeldung(undefined)` vaut « écrit » : planAnAlleSenden
//  disait « gesendet » sur un refus, ne marquait rien, et l'état local gardait
//  une heure d'envoi que le magasin n'avait pas (le compteur tombait à 0, le
//  clic suivant ne reprenait personne).
//  Ce fabricant est la forme de `setAntraege` (EXT-09) : affichage optimiste,
//  verdict rendu, et sur un refus l'état d'AVANT revient — sauf si un geste
//  suivant a déjà posé sa propre valeur.
// ============================================================
import { frischerWert } from "../../lib/bugs947/frischerWert.js";

export function verdiktSetter({ frisch, feld, setzen, schreiben, key, aufloesen = null }) {
  return (v) => {
    const vorGeste = frisch && frisch.current ? frisch.current[feld] : undefined;
    //  `aufloesen` : la résolution de la valeur (frischerWert, garde d2-sakra) que l'appelant nomme.
    const n = aufloesen ? aufloesen(v) : frischerWert(frisch, feld, v);
    setzen(n);
    return Promise.resolve(schreiben(key, n)).then((r) => {
      if (r === false && vorGeste !== undefined && frisch.current && frisch.current[feld] === n) {
        frisch.current[feld] = vorGeste;
        setzen(vorGeste);
      }
      return r;
    });
  };
}
