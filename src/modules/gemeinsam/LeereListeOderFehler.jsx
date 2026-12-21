// ============================================================
//  17.11.2026 · T44 I4 (M6.DIAG) — UNE LISTE EN ÉCHEC NE REND JAMAIS L'ÉTAT VIDE.
//  Comme LeerOderFehlerSchalter (T28), mais sous SA clé :
//  `read_from["fehler:leere_liste_erneut_laden"] = "an"`, STANDARD AUS.
//  Pourquoi pas ui:fehlerzustand : elle est ALLUMÉE en prod ; brancher un
//  nouvel écran dessus changerait cet écran au déploiement, sans clé à lui.
//  AUS : `children` tels quels (le gel). AN : lecture tombée (`fehler`, ou le
//  registre pour `quelle`) → LeseFehlerHinweis (« Konnte nicht geladen
//  werden … », « Erneut laden »), jamais l'état vide.
//  Relevé : docs/t44/I4-RELEVE.md. Banc : src/__tests__/t44-i4/i4-leere-liste-oder-fehler.test.jsx
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { LeseFehlerHinweis } from "../../components/LeseFehler.jsx";
import { useLeseFehler } from "../../lib/leseFehlerHook.js";

export const LEERE_LISTE_SCHALTER = "fehler:leere_liste_erneut_laden";

/** Le seul lecteur de l'interrupteur (standard AUS). */
export function leereListeAn() { // eslint-disable-line react-refresh/only-export-components -- les helpers restent ici, bancs lisant la source
  try { return schalterAn(LEERE_LISTE_SCHALTER) === true; } catch { return false; }
}

export function LeereListeOderFehler({ quelle = null, fehler = false, onErneut = null, text = null, className = "empty", children = null }) {
  const gefallen = useLeseFehler(quelle);
  if (!leereListeAn() || (!gefallen && !fehler)) return children;
  return <LeseFehlerHinweis quelle={quelle} fehler={!!fehler} onErneut={onErneut} text={text} className={className} />;
}
