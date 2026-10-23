// ============================================================
//  BUGS-947 · L01 — QUI ECRIT UNE HEURE REELLE.
//  (volet appelant de S206-5, route par L09 et tranche par la fenetre.)
//
//  CE QUI ETAIT FAUX. Les deux portes du Zeitbefund prennent un `kanal`
//  (`anwesenAuftrag`, `istAuftrag`, modules/zeitbefund/einbindung.js) et
//  le posent dans la PROVENANCE de la case (`quellen.ist.kanal`,
//  `quellen.praesenz.kanal`). Leur defaut est `"einsatzleiter"`.
//
//  Mesure : **aucun appelant de `App.jsx` ne passait ce `kanal`.** Toute
//  heure reelle etait donc enregistree comme venant de l'EINSATZLEITUNG —
//  celle qu'un Mitarbeiter saisit sur son propre ecran comme celle que le
//  Lohn-Manager pose dans son decompte. La provenance existait, et elle
//  nommait la mauvaise plume.
//
//  CE QUE CELA COUTE. La provenance n'est pas un ornement : c'est elle que
//  la reprise « nach Plan » interroge pour savoir si elle a le droit
//  d'effacer une case (`kastenNachPlanZuruecknehmen`), et c'est elle que
//  les ecrans montrent pour dire a qui demander. Une plume fausse rend les
//  deux faux.
//
//  LA REGLE EST DERIVEE, PAS INVENTEE. Elle croise deux vocabulaires qui
//  existent deja : `KANAELE` (modules/zeitbefund/logic.js) et la session de
//  `App.jsx` (`{role:"ma"|"dispo", drole}`).
//
//    · une session de Mitarbeiter (`role:"ma"`) ecrit par le canal
//      `"sakra"` — c'est le nom que la maison donne a l'homme du terrain ;
//    · une session de Disposition dont le `drole` EST un canal connu
//      (`lohn`, `lnb`, `einsatzleiter`) ecrit par ce canal-la ;
//    · tout le reste garde `"einsatzleiter"`, c'est-a-dire exactement le
//      defaut d'aujourd'hui : la ou on ne sait pas, on ne change rien.
//
//  `nach_plan` et `import` ne sont JAMAIS rendus ici : ce sont les canaux
//  des ecritures en masse, et aucune session humaine ne doit pouvoir s'en
//  reclamer — sinon une saisie a la main se deguiserait en remplissage
//  automatique, et la reprise l'effacerait. C'est le defaut S206-5 vu par
//  l'autre bout.
// ============================================================
import { KANAELE } from "../../modules/zeitbefund/logic.js";

/** Les canaux qu'une session humaine peut legitimement revendiquer. */
export const MENSCHLICHE_KANAELE = KANAELE.filter((k) => k !== "nach_plan" && k !== "import");

export const KANAL_STANDARD = "einsatzleiter";
export const KANAL_MITARBEITER = "sakra";

/** Le canal par lequel CETTE session ecrit une heure reelle ou une presence.
 *  Rend toujours un membre de `KANAELE` ; `"einsatzleiter"` quand on ne sait
 *  pas, ce qui est le comportement d'avant. */
export function zeitKanal(session) {
  const s = session && typeof session === "object" ? session : null;
  if (!s) return KANAL_STANDARD;
  if (s.role === "ma") {
    return MENSCHLICHE_KANAELE.includes(KANAL_MITARBEITER) ? KANAL_MITARBEITER : KANAL_STANDARD;
  }
  const d = typeof s.drole === "string" ? s.drole.trim().toLowerCase() : "";
  if (d && d !== KANAL_MITARBEITER && MENSCHLICHE_KANAELE.includes(d)) return d;
  return KANAL_STANDARD;
}
